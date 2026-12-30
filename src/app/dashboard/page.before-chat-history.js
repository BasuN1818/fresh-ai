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
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let id = localStorage.getItem("freshai_visitor_id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("freshai_visitor_id", id);
    }

    setVisitorId(id);

    fetch(`/api/chat?visitorId=${encodeURIComponent(id)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load chat history.");
        setMessages(data.messages || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function sendMessage(e) {
    e.preventDefault();
    const question = input.trim();

    if ((!question && !selectedFile) || loading) return;

    let activeVisitorId = visitorId;

    if (!activeVisitorId) {
      activeVisitorId = localStorage.getItem("freshai_visitor_id");

      if (!activeVisitorId) {
        activeVisitorId = crypto.randomUUID();
        localStorage.setItem("freshai_visitor_id", activeVisitorId);
      }

      setVisitorId(activeVisitorId);
    }

    const fileToSend = selectedFile;
    const displayMessage = question + (fileToSend ? `\\n[Attached file: ${fileToSend.name}]` : "");

    setError("");
    setInput("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", content: displayMessage },
    ]);

    try {
      const formData = new FormData();
      formData.append("message", question);
      formData.append("visitorId", activeVisitorId);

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
      <>
        <div className="grid grid-cols-3 gap-3 px-4 py-3 md:px-8">
          <button
            onClick={() => setActiveSection("resume")}
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center transition hover:border-cyan-400"
          >
            <span className="text-2xl">📄</span>
            <h3 className="mt-1 text-sm font-semibold text-cyan-400">Resume</h3>
          </button>

          <button
            onClick={() => setActiveSection("jobs")}
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center transition hover:border-cyan-400"
          >
            <span className="text-2xl">💼</span>
            <h3 className="mt-1 text-sm font-semibold text-cyan-400">Find Jobs</h3>
          </button>

          <button
            onClick={() => setActiveSection("interview")}
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 text-center transition hover:border-cyan-400"
          >
            <span className="text-2xl">🎯</span>
            <h3 className="mt-1 text-sm font-semibold text-cyan-400">Interview</h3>
          </button>
        </div>

        <section className="flex min-h-0 flex-1 flex-col px-4 pb-4 md:px-8">
          <div className="mb-2 shrink-0">
            <h3 className="text-2xl font-bold">Chat with Fresh AI</h3>
            <p className="mt-1 text-sm text-slate-400">
              Ask anything about resumes, jobs, skills, and interviews.
            </p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6">
            {messages.length === 0 && (
              <div className="py-12 text-center">
                <h4 className="text-lg font-semibold text-cyan-400">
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
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-5 py-4 text-base leading-7 ${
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
              <div className="text-sm text-cyan-400">
                Fresh AI is thinking...
              </div>
            )}
          </div>

          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

          {selectedFile && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2">
              <p className="min-w-0 truncate text-sm text-cyan-300">
                📎 {selectedFile.name}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="ml-3 text-sm text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          )}

          <form onSubmit={sendMessage} className="mt-4 flex shrink-0 items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              title="Attach a document or image"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-xl text-cyan-300 hover:border-cyan-400 disabled:opacity-50"
            >
              📎
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Fresh AI or describe your attachment..."
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />

            <button
              type="submit"
              disabled={loading || (!input.trim() && !selectedFile)}
              className="shrink-0 rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
          <p className="mt-2 shrink-0 text-xs text-slate-500">
            PDF, DOCX, TXT, JPG, PNG and WEBP · Maximum 10 MB
          </p>
        </section>
      </>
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
      {/* Fixed sidebar */}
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
            <p className="text-sm font-semibold text-slate-200">Made for Freshers</p>
            <p className="mt-1 text-xs text-slate-500">Your journey starts here.</p>
          </div>
        </div>
      </aside>

      {/* Right-side content area */}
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
            <div className="min-h-0 flex-1 overflow-y-auto"><ResumePanel /></div>
          )}
          {activeSection === "jobs" && (
            <div className="min-h-0 flex-1 overflow-y-auto"><JobsPanel /></div>
          )}
          {activeSection === "interview" && (
            <div className="min-h-0 flex-1 overflow-y-auto"><InterviewPanel /></div>
          )}
        </div>
      </main>
    </div>
  );
}
