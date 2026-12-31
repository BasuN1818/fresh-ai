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
        ? "underline font-semibold text-[#07111F]"
        : "underline font-semibold text-[#22D3EE] hover:text-cyan-300";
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
          <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0B1728] to-[#101F33] p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-[#22D3EE]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Fresher Career Workspace
                </div>
                <h2 className="mt-3 text-2xl font-bold text-[#F8FAFC]">
                  Welcome back to FreshAI
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Build your ATS-ready resume, practice interviews, and ask your AI career
                  assistant anything about jobs and placements.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-[#07111F]"
                >
                  <Bot className="h-4 w-4" />
                  Open AI Career Chat
                </button>
                <Link
                  href="/dashboard/resume"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#07111F] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] hover:border-cyan-400/40"
                >
                  <FileText className="h-4 w-4 text-[#22D3EE]" />
                  Resume Builder
                </Link>
              </div>
            </div>
          </section>

          {/* Status Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Profile Completion</span>
                <CheckCircle2 className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#F8FAFC]">65%</p>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800">
                <div className="h-1.5 w-2/3 rounded-full bg-[#22D3EE]" />
              </div>
              <Link
                href="/dashboard/profile"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#22D3EE] hover:underline"
              >
                Complete profile <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Resume Status</span>
                <FileText className="h-4 w-4 text-[#3B82F6]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#F8FAFC]">Draft</p>
              <p className="mt-1 text-xs text-[#94A3B8]">ATS template ready to customize</p>
              <Link
                href="/dashboard/resume"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#22D3EE] hover:underline"
              >
                Open Resume Builder <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Interview Prep</span>
                <Mic className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#F8FAFC]">5 Rounds</p>
              <p className="mt-1 text-xs text-[#94A3B8]">HR, Technical &amp; Project prep</p>
              <Link
                href="/dashboard/interview"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#22D3EE] hover:underline"
              >
                Practice now <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Skill Gap Analyzer</span>
                <Target className="h-4 w-4 text-[#3B82F6]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#F8FAFC]">Ready</p>
              <p className="mt-1 text-xs text-[#94A3B8]">Compare skills vs target roles</p>
              <Link
                href="/dashboard/skill-gap"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#22D3EE] hover:underline"
              >
                Analyze skills <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </section>

          {/* Main Grid */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recommended Jobs & Recent Applications */}
            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-[#F8FAFC]">
                    <Briefcase className="h-4 w-4 text-[#22D3EE]" />
                    Recommended Fresher Roles (Sample Placeholders)
                  </h3>
                  <Link
                    href="/dashboard/job-recommendations"
                    className="text-xs font-medium text-[#22D3EE] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    {
                      role: "Junior Software Developer",
                      company: "Sample Tech Pvt Ltd",
                      loc: "Bengaluru • Hybrid",
                    },
                    {
                      role: "Frontend Development Intern",
                      company: "Sample Digital Studio",
                      loc: "Remote • Internship",
                    },
                  ].map((job) => (
                    <div
                      key={job.role}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1728] p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F8FAFC]">{job.role}</p>
                        <p className="text-xs text-[#94A3B8]">
                          {job.company} • {job.loc}
                        </p>
                      </div>
                      <Link
                        href="/dashboard/job-recommendations"
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-[#22D3EE] hover:border-cyan-400/50"
                      >
                        Explore
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Recent AI Conversations */}
            <div className="lg:col-span-5">
              <section className="rounded-2xl border border-slate-800 bg-[#101F33] p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-[#F8FAFC]">
                    <Bot className="h-4 w-4 text-[#22D3EE]" />
                    Recent AI Conversations
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("chat")}
                    className="text-xs font-medium text-[#22D3EE] hover:underline"
                  >
                    Open Chat
                  </button>
                </div>

                {chats.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-[#0B1728] p-6 text-center">
                    <p className="text-sm text-[#94A3B8]">No conversations yet.</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("chat")}
                      className="mt-3 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#07111F]"
                    >
                      Start Career Chat
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {chats.slice(0, 5).map((chat) => (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => {
                          loadChat(chat.id);
                          setActiveTab("chat");
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#0B1728] p-3 text-left transition-colors hover:border-cyan-400/40"
                      >
                        <span className="truncate text-sm font-medium text-[#F8FAFC]">
                          {chat.title || "Career Conversation"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      ) : (
        /* AI Career Chat Interface */
        <div className="grid h-[calc(100vh-8.5rem)] min-h-[520px] gap-4 lg:grid-cols-12">
          {/* Chat History Sidebar */}
          <aside className="flex flex-col rounded-2xl border border-slate-800 bg-[#0B1728] p-3 lg:col-span-3">
            <button
              type="button"
              onClick={createNewChat}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-3 py-2.5 text-xs font-semibold text-[#07111F]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              New Conversation
            </button>

            <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
              {chats.map((chat) => {
                const isActive = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors ${
                      isActive
                        ? "bg-cyan-400/15 text-[#22D3EE]"
                        : "text-[#94A3B8] hover:bg-[#101F33] hover:text-[#F8FAFC]"
                    }`}
                  >
                    {renamingChatId === chat.id ? (
                      <div className="flex w-full items-center gap-1">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveRename(chat.id)}
                          className="w-full rounded bg-[#07111F] px-2 py-1 text-xs text-white"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => saveRename(chat.id)}
                          aria-label="Save chat title"
                        >
                          <Check className="h-3.5 w-3.5 text-[#22D3EE]" />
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
                        <div className="ml-2 flex items-center gap-1 opacity-70 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingChatId(chat.id);
                              setRenameValue(chat.title || "");
                            }}
                            aria-label="Rename chat"
                            className="hover:text-white"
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
          <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1728] lg:col-span-9">
            {error && (
              <div className="flex items-center gap-2 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-[#22D3EE]">
                    <Bot className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#F8FAFC]">
                    FreshAI Career Assistant
                  </h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#94A3B8]">
                    Ask about fresher jobs, resume reviews, interview prep, coding roadmaps, or
                    upload a PDF, DOCX, TXT, or image file.
                  </p>
                  <div className="mt-6 grid max-w-2xl gap-2.5 sm:grid-cols-2">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(null, prompt)}
                        className="rounded-xl border border-slate-800 bg-[#101F33] p-3 text-left text-xs text-[#94A3B8] transition-colors hover:border-cyan-400/40 hover:text-[#F8FAFC]"
                      >
                        {prompt}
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
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                          isUser
                            ? "bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] text-[#07111F] font-medium"
                            : "border border-slate-800 bg-[#101F33] text-[#F8FAFC]"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">
                          {renderMessageWithLinks(msg.content || msg.text, isUser)}
                        </p>
                        {msg.createdAt && (
                          <p
                            className={`mt-1.5 text-[10px] ${
                              isUser ? "text-[#07111F]/70" : "text-[#94A3B8]"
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
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-[#101F33] px-4 py-3 text-xs text-[#94A3B8]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
                    FreshAI is thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => sendMessage(e)}
              className="border-t border-slate-800 bg-[#101F33] p-3 sm:p-4"
            >
              {selectedFile && (
                <div className="mb-2.5 flex items-center justify-between rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs text-[#22D3EE]">
                  <span className="truncate">Attached: {selectedFile.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    aria-label="Remove attachment"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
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
                  className="cursor-pointer rounded-xl border border-slate-700 bg-[#0B1728] p-2.5 text-[#94A3B8] hover:border-cyan-400/40 hover:text-[#22D3EE]"
                  title="Attach PDF, DOCX, TXT, or image"
                >
                  <Paperclip className="h-4 w-4" />
                </label>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about resumes, fresher jobs, or interviews..."
                  className="flex-1 rounded-xl border border-slate-700 bg-[#07111F] px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500"
                />

                <button
                  type="submit"
                  disabled={loading || (!input.trim() && !selectedFile)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-[#07111F] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
