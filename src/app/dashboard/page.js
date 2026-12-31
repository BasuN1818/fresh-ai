"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  MessageSquarePlus,
  Mic,
  Paperclip,
  Send,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import TiltCard from "@/components/ui/TiltCard";
import { safeFetchJson } from "@/lib/safeFetchJson";

const suggestedPrompts = [
  "Review my fresher resume and suggest ATS improvements",
  "Recommend jobs for me based on my profile",
  "How can I create a professional resume on FreshAI?",
  "How can I crack a software developer interview?",
];

function renderMessageWithLinks(text, isUser) {
  if (!text) return null;
  const parts = String(text).split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      const [, label, href] = match;
      const isInternal = href.startsWith("/");
      const linkClass = isUser
        ? "underline font-semibold text-[#000000]"
        : "underline font-semibold text-[#FFFFFF] hover:text-[#E4E4E7]";
      if (isInternal) {
        return (
          <Link key={i} href={href} className={linkClass}>
            {label}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {label}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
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
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "chat") {
        queueMicrotask(() => setActiveTab("chat"));
      }
    }
  }, []);

  useEffect(() => {
    async function initializeChats() {
      try {
        let id = localStorage.getItem("freshai_visitor_id");
        if (!id) {
          id = crypto.randomUUID();
          localStorage.setItem("freshai_visitor_id", id);
        }
        setVisitorId(id);

        const data = await safeFetchJson(
          `/api/chat?visitorId=${encodeURIComponent(id)}&action=chats`
        );

        const chatList = data.chats || [];
        setChats(chatList);

        if (chatList.length > 0) {
          const newestChat = chatList[0];
          setActiveChatId(newestChat.id);

          const messageData = await safeFetchJson(
            `/api/chat?visitorId=${encodeURIComponent(id)}&chatId=${encodeURIComponent(newestChat.id)}`
          );
          setMessages(messageData.messages || []);
        }
      } catch (err) {
        setError(err.message);
      }
    }
    initializeChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function loadChat(chatId) {
    if (!visitorId || !chatId || loading) return;
    setError("");
    setActiveChatId(chatId);
    setMessages([]);
    setRenamingChatId("");

    try {
      const data = await safeFetchJson(
        `/api/chat?visitorId=${encodeURIComponent(visitorId)}&chatId=${encodeURIComponent(chatId)}`
      );
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function createNewChat() {
    if (!visitorId || loading) return;
    setError("");
    try {
      const data = await safeFetchJson("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create-chat", visitorId }),
      });

      const created = data.chat;
      setChats((prev) => [created, ...prev]);
      setActiveChatId(created.id);
      setMessages([]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveRename(chatId) {
    if (!visitorId || !renameValue.trim()) {
      setRenamingChatId("");
      return;
    }
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rename-chat",
          visitorId,
          chatId,
          title: renameValue.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not rename conversation.");

      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, title: data.title } : c))
      );
      setRenamingChatId("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteChat(chatId) {
    if (!visitorId || loading) return;
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete-chat", visitorId, chatId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete conversation.");

      const remaining = chats.filter((c) => c.id !== chatId);
      setChats(remaining);
      if (activeChatId === chatId) {
        if (remaining.length > 0) {
          await loadChat(remaining[0].id);
        } else {
          setActiveChatId("");
          setMessages([]);
        }
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(e, overrideText) {
    if (e) e.preventDefault();
    const messageText = (overrideText ?? input).trim();
    if ((!messageText && !selectedFile) || loading || !visitorId) return;

    setError("");
    setLoading(true);

    const optimisticUserMsg = {
      role: "user",
      text: selectedFile
        ? `${messageText || "Please review this file."}\n[Attached: ${selectedFile.name}]`
        : messageText,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    if (!overrideText) setInput("");

    try {
      const formData = new FormData();
      formData.append("visitorId", visitorId);
      if (activeChatId) formData.append("chatId", activeChatId);
      formData.append("message", messageText || "Please review the attached file.");
      if (selectedFile) formData.append("file", selectedFile);

      const data = await safeFetchJson("/api/chat", {
        method: "POST",
        body: formData,
      });

      if (data.chatId && data.chatId !== activeChatId) {
        setActiveChatId(data.chatId);
      }
      if (data.chat) {
        setChats((prev) => {
          const exists = prev.some((c) => c.id === data.chat.id);
          return exists
            ? prev.map((c) => (c.id === data.chat.id ? data.chat : c))
            : [data.chat, ...prev];
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: data.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell
      activeTabOverride={activeTab}
      onSelectTab={(tab) => setActiveTab(tab)}
      title={activeTab === "chat" ? "AI Career Chat" : "Student Dashboard"}
      subtitle={
        activeTab === "chat"
          ? "Ask career, resume, job, or interview questions"
          : "Track your career readiness, resume, and preparation"
      }
    >
      {activeTab === "dashboard" ? (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <section className="surface-card relative overflow-hidden rounded-2xl p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-[#FFFFFF]/20 to-[#A1A1AA]/20 blur-3xl"
            />
            <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/30 bg-[#FFFFFF]/10 px-3 py-1 text-xs font-semibold text-[#E4E4E7]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFFFFF]" />
                  Fresher Career Workspace
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#FFFFFF]">
                  Welcome back to FreshAI
                </h2>
                <p className="mt-1 max-w-xl text-sm text-[#A1A1AA]">
                  Build your ATS-ready resume, practice real-time voice interviews, and ask
                  your AI career assistant anything about jobs and placements.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className="inline-flex items-center gap-2 rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(255,255,255,0.5)] transition-all hover:brightness-110"
                >
                  <Bot className="h-4 w-4" />
                  Open AI Career Chat
                </button>
                <Link
                  href="/dashboard/resume"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#252525]/80 bg-[#000000]/80 px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-[#FFFFFF]/50"
                >
                  <FileText className="h-4 w-4 text-[#FFFFFF]" />
                  Resume &amp; ATS
                </Link>
              </div>
            </div>
          </section>

          {/* 3D Interactive Status Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TiltCard className="p-5">
              <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                <span>Career Profile</span>
                <CheckCircle2 className="h-4 w-4 text-[#FFFFFF]" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#FFFFFF]">Auto-Fill Ready</p>
              <p className="mt-1 text-xs text-[#A1A1AA]">Upload resume to extract skills</p>
              <Link
                href="/dashboard/profile"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
              >
                Open Career Profile <ArrowRight className="h-3 w-3" />
              </Link>
            </TiltCard>

            <TiltCard className="p-5">
              <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                <span>ATS Resume</span>
                <FileText className="h-4 w-4 text-[#FFFFFF]" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#FFFFFF]">Builder &amp; Score</p>
              <p className="mt-1 text-xs text-[#A1A1AA]">A4 PDF export &amp; JD matching</p>
              <Link
                href="/dashboard/resume"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
              >
                Open Resume Builder <ArrowRight className="h-3 w-3" />
              </Link>
            </TiltCard>

            <TiltCard className="p-5">
              <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                <span>AI Live Interview</span>
                <Mic className="h-4 w-4 text-[#A1A1AA]" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#FFFFFF]">5 Rounds</p>
              <p className="mt-1 text-xs text-[#A1A1AA]">Voice practice &amp; evaluation</p>
              <Link
                href="/dashboard/interview"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
              >
                Practice now <ArrowRight className="h-3 w-3" />
              </Link>
            </TiltCard>

            <TiltCard className="p-5">
              <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                <span>Skill Gap Analyzer</span>
                <Target className="h-4 w-4 text-[#FFFFFF]" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#FFFFFF]">50+ Roles</p>
              <p className="mt-1 text-xs text-[#A1A1AA]">Predefined &amp; custom role paths</p>
              <Link
                href="/dashboard/skill-gap"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
              >
                Analyze skills <ArrowRight className="h-3 w-3" />
              </Link>
            </TiltCard>
          </section>

          {/* Main Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recommended Jobs */}
            <div className="space-y-6 lg:col-span-7">
              <section className="surface-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-[#FFFFFF]">
                    <Briefcase className="h-4 w-4 text-[#FFFFFF]" />
                    Job Recommendations &amp; Tracker
                  </h3>
                  <Link
                    href="/dashboard/job-recommendations"
                    className="text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
                  >
                    Open Job Board
                  </Link>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  Browse verified remote openings, save roles, and track your application
                  status in one place.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    href="/dashboard/job-recommendations"
                    className="rounded-xl border border-[#252525]/80 bg-[#000000] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#FFFFFF]/50"
                  >
                    Browse Verified Jobs
                  </Link>
                  <Link
                    href="/dashboard/recommendations"
                    className="rounded-xl border border-[#252525]/80 bg-[#000000] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#FFFFFF]/50"
                  >
                    View Career Role Matches
                  </Link>
                </div>
              </section>
            </div>

            {/* Recent AI Conversations */}
            <div className="lg:col-span-5">
              <section className="surface-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-[#FFFFFF]">
                    <Bot className="h-4 w-4 text-[#FFFFFF]" />
                    Recent AI Conversations
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("chat")}
                    className="text-xs font-medium text-[#FFFFFF] hover:text-[#FFFFFF]"
                  >
                    Open Chat
                  </button>
                </div>

                {chats.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-[#252525]/80 bg-[#000000]/70 p-6 text-center">
                    <p className="text-sm text-[#A1A1AA]">No conversations yet.</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("chat")}
                      className="mt-3 rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Start Career Chat
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    {chats.slice(0, 5).map((chat) => (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => {
                          loadChat(chat.id);
                          setActiveTab("chat");
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-[#252525]/80 bg-[#000000]/80 p-3 text-left transition-colors hover:border-[#FFFFFF]/45"
                      >
                        <span className="truncate text-sm font-medium text-[#FFFFFF]">
                          {chat.title || "Career Conversation"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      ) : (
        /* Redesigned AI Career Chat Interface */
        <div className="grid h-[calc(100vh-8.5rem)] min-h-[540px] gap-4 lg:grid-cols-12">
          {/* Chat History Sidebar */}
          <aside className="surface-card flex flex-col rounded-2xl p-3 lg:col-span-3">
            <button
              type="button"
              onClick={createNewChat}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl btn-silver-sweep border border-[#333333] px-3 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(255,255,255,0.45)] transition-all hover:brightness-110"
            >
              <MessageSquarePlus className="h-4 w-4" />
              New Conversation
            </button>

            <div className="mt-3 flex-1 space-y-1 overflow-y-auto pr-1">
              {chats.map((chat) => {
                const isActive = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${
                      isActive
                        ? "border border-[#FFFFFF]/35 bg-[#FFFFFF]/15 text-white"
                        : "border border-transparent text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FFFFFF]"
                    }`}
                  >
                    {renamingChatId === chat.id ? (
                      <div className="flex w-full items-center gap-1">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveRename(chat.id)}
                          className="w-full rounded bg-[#000000] px-2 py-1 text-xs text-white"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => saveRename(chat.id)}
                          aria-label="Save chat title"
                        >
                          <Check className="h-3.5 w-3.5 text-[#FFFFFF]" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => loadChat(chat.id)}
                          className="flex-1 truncate text-left font-medium"
                        >
                          {chat.title || "New Chat"}
                        </button>
                        <div className="ml-2 flex items-center gap-1.5 opacity-60 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingChatId(chat.id);
                              setRenameValue(chat.title || "");
                            }}
                            aria-label="Rename chat"
                            className="hover:text-[#FFFFFF]"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteChat(chat.id)}
                            aria-label="Delete chat"
                            className="hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Main Chat Area */}
          <section className="surface-card flex flex-col overflow-hidden rounded-2xl lg:col-span-9">
            {error && (
              <div className="flex items-center gap-2 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFFFFF]/30 bg-gradient-to-br from-[#FFFFFF]/20 to-[#A1A1AA]/20 text-[#FFFFFF] shadow-[0_0_30px_-6px_rgba(255,255,255,0.4)]">
                    <Bot className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-[#FFFFFF]">
                    FreshAI Career Assistant
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
                    Upload your PDF/DOCX resume, share a GitHub or portfolio URL, ask for
                    tailored job recommendations, or explore FreshAI tools.
                  </p>
                  <div className="mt-6 grid max-w-2xl gap-2.5 sm:grid-cols-2">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(null, prompt)}
                        className="group rounded-xl border border-[#252525] bg-[#000000]/85 p-3.5 text-left text-xs text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-[#FFFFFF]/50 hover:text-[#FFFFFF]"
                      >
                        <span className="line-clamp-2">{prompt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={idx}
                      className={`animate-message-in flex ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                          isUser
                            ? "btn-silver-sweep border border-[#333333] font-medium text-white shadow-[0_8px_24px_-8px_rgba(255,255,255,0.45)]"
                            : "border border-[#252525]/90 bg-[#080808] text-[#FFFFFF]"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">
                          {renderMessageWithLinks(msg.content || msg.text, isUser)}
                        </p>
                        {msg.createdAt && (
                          <p
                            className={`mt-1.5 text-[10px] ${
                              isUser ? "text-white/75" : "text-[#A1A1AA]"
                            }`}
                          >
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              {loading && (
                <div className="animate-message-in flex justify-start">
                  <div className="inline-flex items-center gap-2.5 rounded-2xl border border-[#252525] bg-[#080808] px-4 py-3 text-xs text-[#A1A1AA]">
                    <div className="flex items-center gap-1">
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#A1A1AA]" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" />
                    </div>
                    <span>FreshAI is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Redesigned Gradient-Bordered Chat Input */}
            <form
              onSubmit={(e) => sendMessage(e)}
              className="border-t border-[#252525]/80 bg-[#070B16] p-3 sm:p-4"
            >
              {selectedFile && (
                <div className="mb-2.5 flex items-center justify-between rounded-xl border border-[#FFFFFF]/35 bg-[#FFFFFF]/10 px-3 py-2 text-xs text-[#E4E4E7]">
                  <span className="truncate font-medium">
                    Attached: {selectedFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    aria-label="Remove attachment"
                    className="rounded-md p-0.5 hover:bg-white/10"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="rounded-2xl bg-gradient-to-r from-[#FFFFFF]/35 via-[#A1A1AA]/35 to-[#FFFFFF]/35 p-[1px] transition-all focus-within:from-[#FFFFFF] focus-within:via-[#A1A1AA] focus-within:to-[#FFFFFF] focus-within:shadow-[0_0_24px_-6px_rgba(255,255,255,0.45)]">
                <div className="flex items-center gap-2 rounded-[15px] bg-[#000000] px-2.5 py-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,image/*"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="chat-file-upload"
                  />
                  <label
                    htmlFor="chat-file-upload"
                    className="cursor-pointer rounded-xl border border-[#252525] bg-[#0D0D0D] p-2.5 text-[#A1A1AA] transition-colors hover:border-[#FFFFFF]/50 hover:text-[#FFFFFF]"
                    title="Attach PDF, DOCX, DOC, TXT, or image (max 5 MB)"
                  >
                    <Paperclip className="h-4 w-4" />
                  </label>

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about resumes, fresher jobs, interviews, or paste a portfolio URL..."
                    className="flex-1 bg-transparent px-2 py-1.5 text-sm text-[#FFFFFF] placeholder:text-[#71717A] focus:outline-none focus:shadow-none"
                  />

                  <span className="hidden font-mono text-[10px] text-[#71717A] md:inline">
                    Enter ↵
                  </span>

                  <button
                    type="submit"
                    disabled={loading || (!input.trim() && !selectedFile)}
                    className="inline-flex items-center gap-1.5 rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(255,255,255,0.5)] transition-all hover:brightness-110 active:scale-95 disabled:opacity-45"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
