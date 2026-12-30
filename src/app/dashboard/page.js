"use client";

import { useEffect, useRef, useState } from "react";
import ResumePanel from "./components/ResumePanel";
import JobsPanel from "./components/JobsPanel";
import InterviewPanel from "./components/InterviewPanel";

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "resume", label: "Resume Builder", icon: "▤" },
  { id: "jobs", label: "Find Jobs", icon: "⌕" },
  { id: "interview", label: "Interview Preparation", icon: "◉" },
];

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState("");
  const [renamingChatId, setRenamingChatId] = useState("");
  const [renameValue, setRenameValue] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Load the user's conversations when the dashboard opens.
  useEffect(() => {
    async function initializeChats() {
      try {
        let id = localStorage.getItem("freshai_visitor_id");

        if (!id) {
          id = crypto.randomUUID();
          localStorage.setItem("freshai_visitor_id", id);
        }

        setVisitorId(id);

        const res = await fetch(
          `/api/chat?visitorId=${encodeURIComponent(id)}&action=chats`
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Could not load conversations.");
        }

        const chatList = data.chats || [];
        setChats(chatList);

        if (chatList.length > 0) {
          const newestChat = chatList[0];
          setActiveChatId(newestChat.id);

          const messageRes = await fetch(
            `/api/chat?visitorId=${encodeURIComponent(id)}&chatId=${encodeURIComponent(newestChat.id)}`
          );

          const messageData = await messageRes.json();

          if (!messageRes.ok) {
            throw new Error(messageData.error || "Could not load messages.");
          }

          setMessages(messageData.messages || []);
        }
      } catch (err) {
        setError(err.message);
      }
    }

    initializeChats();
  }, []);

  // Open an existing conversation.
  async function loadChat(chatId) {
    if (!visitorId || !chatId || loading) return;

    setError("");
    setActiveChatId(chatId);
    setMessages([]);
    setRenamingChatId("");

    try {
      const res = await fetch(
        `/api/chat?visitorId=${encodeURIComponent(visitorId)}&chatId=${encodeURIComponent(chatId)}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not open conversation.");
      }

      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }

  // Create a fresh conversation.
  async function createNewChat() {
    if (!visitorId || loading) return;

    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create-chat",
          visitorId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not create a new chat.");
      }

      setChats((previous) => [
        {
          id: data.chatId,
          title: data.title || "New Chat",
          updatedAt: Date.now(),
        },
        ...previous,
      ]);

      setActiveChatId(data.chatId);
      setMessages([]);
      setInput("");
      setSelectedFile(null);
      setRenamingChatId("");
      setActiveSection("dashboard");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // Rename a conversation.
  async function renameChat(chatId) {
    const title = renameValue.trim();

    if (!title || !visitorId) return;

    try {
      const res = await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          chatId,
          title,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not rename conversation.");
      }

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId ? { ...chat, title } : chat
        )
      );

      setRenamingChatId("");
      setRenameValue("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete a conversation and open another one.
  async function deleteChat(chatId) {
    if (!visitorId || loading) return;

    if (!window.confirm("Are you sure you want to delete this conversation?")) {
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          chatId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not delete conversation.");
      }

      const remaining = chats.filter((chat) => chat.id !== chatId);
      setChats(remaining);

      if (activeChatId === chatId) {
        setMessages([]);
        setActiveChatId("");

        // Ask the API for the remaining conversations.
        const listRes = await fetch(
          `/api/chat?visitorId=${encodeURIComponent(visitorId)}&action=chats`
        );

        const listData = await listRes.json();

        if (!listRes.ok) {
          throw new Error(listData.error || "Could not refresh conversations.");
        }

        const updatedChats = listData.chats || [];
        setChats(updatedChats);

        if (updatedChats.length > 0) {
          await loadChat(updatedChats[0].id);
        }
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // Send a message or an attachment.
  async function sendMessage(e) {
    e.preventDefault();

    const question = input.trim();

    if ((!question && !selectedFile) || loading) return;

    if (!visitorId || !activeChatId) {
      setError("Please wait for your conversation to load, or create a new chat.");
      return;
    }

    const fileToSend = selectedFile;
    const displayMessage =
      question +
      (fileToSend ? `\n[Attached file: ${fileToSend.name}]` : "");

    const currentChatId = activeChatId;

    setError("");
    setInput("");
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", content: displayMessage },
    ]);

    try {
      const formData = new FormData();

      formData.append("message", question);
      formData.append("visitorId", visitorId);
      formData.append("chatId", currentChatId);

      if (fileToSend) {
        formData.append("file", fileToSend);
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.answer },
      ]);

      setChats((previous) =>
        [
          {
            id: currentChatId,
            title:
              data.title ||
              previous.find((chat) => chat.id === currentChatId)?.title ||
              "New Chat",
            updatedAt: Date.now(),
          },
          ...previous.filter((chat) => chat.id !== currentChatId),
        ]
      );
    } catch (err) {
      setError(err.message);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Sorry, I couldn't answer right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function renderDashboard() {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 md:flex-row md:p-5">

        {/* Recent conversations panel */}
        <aside className="flex max-h-52 shrink-0 flex-col rounded-2xl border border-slate-800 bg-[#0b1220] p-3 md:max-h-none md:w-64">
          <button
            onClick={createNewChat}
            disabled={!visitorId || loading}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <span className="text-xl">＋</span>
            New Chat
          </button>

          <h3 className="mb-3 px-2 text-xs font-bold uppercase tracking-widest text-slate-500">
            Recent Chats
          </h3>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
            {chats.length === 0 && (
              <p className="px-2 py-4 text-sm text-slate-500">
                No conversations yet.
              </p>
            )}

            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`rounded-xl border p-2 ${
                  activeChatId === chat.id
                    ? "border-cyan-400/40 bg-cyan-400/10"
                    : "border-transparent hover:bg-slate-800"
                }`}
              >
                {renamingChatId === chat.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      renameChat(chat.id);
                    }}
                    className="space-y-2"
                  >
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white outline-none focus:border-cyan-400"
                      maxLength={80}
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="text-xs font-semibold text-cyan-400"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingChatId("")}
                        className="text-xs text-slate-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <button
                      onClick={() => loadChat(chat.id)}
                      disabled={loading}
                      className="block w-full truncate text-left text-sm font-medium text-slate-200 disabled:opacity-50"
                      title={chat.title}
                    >
                      <span className="mr-2 text-cyan-400">◈</span>
                      {chat.title || "New Chat"}
                    </button>

                    <div className="mt-2 flex items-center gap-3 pl-5">
                      <button
                        onClick={() => {
                          setRenamingChatId(chat.id);
                          setRenameValue(chat.title || "");
                        }}
                        disabled={loading}
                        className="text-xs text-slate-500 hover:text-cyan-400"
                      >
                        Rename
                      </button>

                      <button
                        onClick={() => deleteChat(chat.id)}
                        disabled={loading}
                        className="text-xs text-slate-500 hover:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Main chatbot panel */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

          {/* Career tools */}
          <div className="mb-3 grid shrink-0 grid-cols-3 gap-2">
            <button
              onClick={() => setActiveSection("resume")}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-center transition hover:border-cyan-400"
            >
              <span className="text-xl">📄</span>
              <h3 className="mt-1 text-xs font-semibold text-cyan-400">
                Resume
              </h3>
            </button>

            <button
              onClick={() => setActiveSection("jobs")}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-center transition hover:border-cyan-400"
            >
              <span className="text-xl">💼</span>
              <h3 className="mt-1 text-xs font-semibold text-cyan-400">
                Find Jobs
              </h3>
            </button>

            <button
              onClick={() => setActiveSection("interview")}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-center transition hover:border-cyan-400"
            >
              <span className="text-xl">🎯</span>
              <h3 className="mt-1 text-xs font-semibold text-cyan-400">
                Interview
              </h3>
            </button>
          </div>

          <section className="flex min-h-0 flex-1 flex-col">
            <div className="mb-2 shrink-0">
              <h3 className="text-xl font-bold">Chat with Fresh AI</h3>
              <p className="mt-1 text-xs text-slate-400">
                Ask about resumes, jobs, skills, and interviews.
              </p>
            </div>

            {/* Messages */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-4 md:p-6">
              {messages.length === 0 && (
                <div className="chat-welcome animate-fade-up py-12 text-center">
                  <div className="chat-welcome-icon mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl text-4xl">✦</div>
                  <h4 className="text-2xl font-bold text-cyan-300">
                    Hello! I'm Fresh AI.
                  </h4>
                  <p className="mt-2 text-sm text-slate-400">
                    How can I help you start your career today?
                  </p>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`chat-message animate-fade-up flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 md:px-5 md:py-4 md:text-base ${
                      message.role === "user"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 text-white"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="chat-typing animate-fade-up flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-xl text-cyan-300">✦</div>
                  <div className="rounded-2xl border border-cyan-400/20 bg-slate-800/90 px-4 py-3">
                    <p className="mb-2 text-xs font-semibold text-cyan-300">Fresh AI is thinking</p>
                    <div className="flex items-center gap-1.5">
                      <span className="typing-dot h-2 w-2 rounded-full bg-cyan-300"></span>
                      <span className="typing-dot h-2 w-2 rounded-full bg-cyan-300"></span>
                      <span className="typing-dot h-2 w-2 rounded-full bg-cyan-300"></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p className="mt-2 shrink-0 text-sm text-red-400">{error}</p>
            )}

            {selectedFile && (
              <div className="mt-2 flex shrink-0 items-center justify-between rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2">
                <p className="min-w-0 truncate text-sm text-cyan-300">
                  📎 {selectedFile.name}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="ml-3 text-sm text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Fixed message composer */}
            <form
              onSubmit={sendMessage}
              className="chat-composer mt-3 flex shrink-0 items-center gap-2"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) =>
                  setSelectedFile(e.target.files?.[0] || null)
                }
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                title="Attach a document or image"
                className="chat-attach flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-xl text-cyan-300 hover:border-cyan-400 disabled:opacity-50"
              >
                📎
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Fresh AI or describe your attachment..."
                className="chat-input min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400 md:px-4"
              />

              <button
                type="submit"
                disabled={loading || (!input.trim() && !selectedFile)}
                className="chat-send shrink-0 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "..." : "Send"}
              </button>
            </form>

            <p className="mt-2 shrink-0 text-xs text-slate-500">
              PDF, DOCX, TXT, JPG, PNG and WEBP · Maximum 10 MB
            </p>
          </section>
        </div>
      </div>
    );
  }

  const sectionTitles = {
    dashboard: "Welcome to Fresh AI 👋",
    resume: "Resume Builder",
    jobs: "Find Jobs",
    interview: "Interview Preparation",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Fixed main sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 flex-col border-r border-slate-800/80 bg-[#0b1220] px-5 py-6 md:flex">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-slate-950 shadow-lg shadow-cyan-500/20">
            F
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">Fresh AI</h1>
            <p className="text-xs text-slate-400">Your Career Assistant</p>
          </div>
        </div>

        <div className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </div>

        <nav className="flex flex-col gap-2">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                activeSection === item.id
                  ? "border border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-300 hover:bg-slate-800 hover:text-cyan-300"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mb-3 mt-9 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Career Support
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-lg">✦</span>
            <span className="text-sm font-semibold">AI Career Assistant</span>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            Get guidance, improve your skills and prepare for your first job.
          </p>
        </div>

        <div className="mt-auto border-t border-slate-800 pt-5">
          <div className="rounded-xl bg-slate-900 px-4 py-3">
            <p className="text-sm font-semibold text-slate-200">
              Made for Freshers
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your journey starts here.
            </p>
          </div>
        </div>
      </aside>

      {/* Right-side content */}
      <main className="flex h-screen min-w-0 flex-col overflow-hidden md:ml-72">
        <header className="shrink-0 border-b border-slate-800 bg-slate-900/95 px-5 py-5 backdrop-blur md:px-8">
          <h2 className="text-2xl font-bold">
            {sectionTitles[activeSection]}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {activeSection === "dashboard"
              ? "Your personal AI career assistant."
              : "Explore your career tools without leaving your dashboard."}
          </p>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {activeSection === "dashboard" && renderDashboard()}

          {activeSection === "resume" && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ResumePanel />
            </div>
          )}

          {activeSection === "jobs" && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <JobsPanel />
            </div>
          )}

          {activeSection === "interview" && (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <InterviewPanel />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
