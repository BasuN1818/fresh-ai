"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  Settings,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [resume, setResume] = useState(null);
  const [prefs, setPrefs] = useState({
    emailEnabled: true,
    inAppEnabled: true,
    jobAlerts: true,
    interviewReminders: true,
    applicationUpdates: true,
    resumeAnalysisAlerts: true,
    digestFrequency: "weekly",
    preferredLocations: "",
    preferredRoles: "",
    quietHours: "",
  });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    safeFetchJson("/api/settings")
      .then((data) => {
        setName(data.name || "");
        setEmail(data.email || "");
        setResume(data.resume || null);
        if (data.preferences) setPrefs(data.preferences);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function saveAccount(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await safeFetchJson("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-account", name }),
      });
      setNotice(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function savePreferences(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await safeFetchJson("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-preferences", preferences: prefs }),
      });
      setNotice(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await safeFetchJson("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "change-password", ...passwords }),
      });
      setPasswords({ currentPassword: "", newPassword: "" });
      setNotice(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeResume() {
    setError("");
    setNotice("");
    try {
      const res = await safeFetchJson("/api/profile", { method: "DELETE" });
      setResume(null);
      setNotice(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAccount() {
    if (!window.confirm("Are you sure you want to permanently delete your FreshAI account?")) {
      return;
    }
    try {
      await safeFetchJson("/api/settings", { method: "DELETE" });
      router.push("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700/80 bg-[#050811]/90 px-3.5 py-2.5 text-sm text-[#F8FAFC]";

  return (
    <DashboardShell
      title="Settings"
      subtitle="Manage account, resume, notification preferences, security, and privacy"
    >
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
          <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
          Loading settings...
        </div>
      ) : (
        <div className="max-w-4xl space-y-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Account Settings */}
          <form
            onSubmit={saveAccount}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <User className="h-4 w-4 text-[#22D3EE]" />
              Account &amp; Personal Profile
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Registered Email</label>
                <input value={email} disabled className={`${inputClass} opacity-60`} />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#07111F]"
            >
              Save Account
            </button>
          </form>

          {/* Resume Management */}
          <section className="rounded-2xl border border-slate-800 bg-[#0B1728] p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <FileText className="h-4 w-4 text-[#22D3EE]" />
              Resume Management
            </h2>
            <p className="mt-2 text-xs text-[#94A3B8]">
              {resume?.fileName
                ? `Uploaded resume: ${resume.fileName}`
                : "No saved resume metadata on file."}
            </p>
            {resume?.fileName && (
              <button
                type="button"
                onClick={removeResume}
                className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300"
              >
                Remove Uploaded Resume
              </button>
            )}
          </section>

          {/* Notification & Email Preferences */}
          <form
            onSubmit={savePreferences}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Bell className="h-4 w-4 text-[#22D3EE]" />
              Notification &amp; Email Preferences
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["emailEnabled", "Email Notifications"],
                ["inAppEnabled", "In-App Notifications"],
                ["jobAlerts", "Job Alerts"],
                ["interviewReminders", "Interview Reminders"],
                ["applicationUpdates", "Application Updates"],
                ["resumeAnalysisAlerts", "Resume Analysis Notifications"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#101F33] p-3 text-xs text-[#F8FAFC]"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[key])}
                    onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                    className="h-4 w-4 accent-[#22D3EE]"
                  />
                </label>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Digest Frequency</label>
                <select
                  value={prefs.digestFrequency}
                  onChange={(e) => setPrefs({ ...prefs, digestFrequency: e.target.value })}
                  className={inputClass}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="off">Off</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Preferred Locations</label>
                <input
                  value={prefs.preferredLocations}
                  onChange={(e) => setPrefs({ ...prefs, preferredLocations: e.target.value })}
                  placeholder="Bengaluru, Remote"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Quiet Hours</label>
                <input
                  value={prefs.quietHours}
                  onChange={(e) => setPrefs({ ...prefs, quietHours: e.target.value })}
                  placeholder="22:00 - 07:00"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#07111F]"
            >
              Save Preferences
            </button>
          </form>

          {/* Password & Security */}
          <form
            onSubmit={changePassword}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Lock className="h-4 w-4 text-[#22D3EE]" />
              Password &amp; Security
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="password"
                placeholder="Current password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="password"
                placeholder="New password (min 6 chars)"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-slate-700 bg-[#101F33] px-4 py-2 text-xs font-semibold text-[#F8FAFC]"
            >
              Update Password
            </button>
          </form>

          {/* Connected Services, Data Privacy & Account Deletion */}
          <section className="space-y-3 rounded-2xl border border-slate-800 bg-[#0B1728] p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Shield className="h-4 w-4 text-[#22D3EE]" />
              Connected Services, Privacy &amp; Account Deletion
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Connected AI providers: Local Ollama (Live Interview) &amp; Google Gemini
              (ATS/Career Analysis). All personal data is scoped to your user ID.
            </p>
            <button
              type="button"
              onClick={deleteAccount}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
            >
              <Trash2 className="h-4 w-4" />
              Delete My Account
            </button>
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
