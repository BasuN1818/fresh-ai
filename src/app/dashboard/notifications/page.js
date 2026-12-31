"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  Mail,
  Trash2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [sendingTest, setSendingTest] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadNotifications() {
    setLoading(true);
    try {
      const data = await safeFetchJson("/api/notifications");
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setEmailConfigured(Boolean(data.emailConfigured));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      loadNotifications();
    });
  }, []);

  async function markRead(id) {
    await safeFetchJson("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark-read", id }),
    });
    await loadNotifications();
  }

  async function markAllRead() {
    await safeFetchJson("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark-all-read" }),
    });
    await loadNotifications();
  }

  async function deleteNotif(id) {
    await safeFetchJson("/api/notifications", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadNotifications();
  }

  async function sendTestNotification() {
    setError("");
    setNotice("");
    setSendingTest(true);
    try {
      const res = await safeFetchJson("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Career Profile & Alert Check",
          description: "Your FreshAI notification centre is active and persisted.",
          category: "Account",
          link: "/dashboard/profile",
          sendEmail: true,
        }),
      });
      if (res.emailResult?.sent) {
        setNotice("In-app notification created and test email sent!");
      } else {
        setNotice(
          `In-app notification created. Email not sent: ${
            res.emailResult?.reason || "No email provider configured."
          }`
        );
      }
      await loadNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSendingTest(false);
    }
  }

  const filtered = notifications.filter(
    (n) => filter === "All" || (filter === "Unread" ? !n.read : n.category === filter)
  );

  return (
    <DashboardShell
      title="Notifications"
      subtitle="In-app alerts and email career updates"
    >
      <div className="space-y-6">
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Bell className="h-4 w-4 text-[#3B82F6]" />
              Notification Centre ({unreadCount} unread)
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Email delivery status:{" "}
              <span className="text-[#22D3EE]">
                {emailConfigured
                  ? "Configured (Resend)"
                  : "Requires RESEND_API_KEY in .env.local"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={sendTestNotification}
              disabled={sendingTest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#050811] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/50"
            >
              <Mail className="h-3.5 w-3.5 text-[#22D3EE]" />
              {sendingTest ? "Sending..." : "Send Test Notification"}
            </button>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3.5 text-xs text-cyan-200">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {["All", "Unread", "Jobs", "Interviews", "Resume", "Account"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                filter === cat
                  ? "bg-cyan-400/15 text-[#22D3EE]"
                  : "bg-[#101F33] text-[#94A3B8]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
            Loading notifications...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0B1728] p-8 text-center text-sm text-[#94A3B8]">
            No notifications in this view.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                  n.read
                    ? "border-slate-800 bg-[#0B1728]"
                    : "border-cyan-400/30 bg-[#101F33]"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold text-[#22D3EE]">
                      {n.category}
                    </span>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-[#22D3EE]" />
                    )}
                    <h3 className="text-sm font-bold text-[#F8FAFC]">{n.title}</h3>
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8]">{n.description}</p>
                  {n.link && (
                    <Link
                      href={n.link}
                      className="mt-1.5 inline-block text-xs font-medium text-[#22D3EE] hover:underline"
                    >
                      Open related page →
                    </Link>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="rounded-lg border border-slate-700 p-2 text-[#22D3EE]"
                      title="Mark as read"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotif(n.id)}
                    className="rounded-lg border border-slate-700 p-2 text-[#94A3B8] hover:text-red-400"
                    title="Delete notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
