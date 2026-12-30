"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bookmark,
  Briefcase,
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

export default function JobRecommendationsPage() {
  const [tab, setTab] = useState("recommended"); // recommended | saved | tracker
  const [roleSearch, setRoleSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [liveJobs, setLiveJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [feedMessage, setFeedMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadJobs(query = "") {
    setLoading(true);
    setError("");
    try {
      const data = await safeFetchJson(
        `/api/jobs${query ? `?role=${encodeURIComponent(query)}` : ""}`
      );
      setLiveJobs(data.liveJobs || []);
      setSavedJobs(data.savedJobs || []);
      setApplications(data.applications || []);
      setFeedMessage(data.feedMessage || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      loadJobs();
    });
  }, []);

  async function handleAction(action, job) {
    try {
      await safeFetchJson("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, job }),
      });
      await loadJobs(roleSearch);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(collectionName, docId) {
    try {
      await safeFetchJson("/api/jobs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionName, docId }),
      });
      await loadJobs(roleSearch);
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredLive = liveJobs.filter(
    (j) =>
      !locationFilter.trim() ||
      j.location.toLowerCase().includes(locationFilter.toLowerCase())
  );

  return (
    <DashboardShell
      title="Job Recommendations & Tracker"
      subtitle="Verified job feed, saved jobs, and application status tracker"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0B1728] p-4">
          <div className="flex flex-wrap gap-2">
            {[
              ["recommended", "Job Recommendations"],
              ["saved", `Saved Jobs (${savedJobs.length})`],
              ["tracker", `Application Tracker (${applications.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                  tab === id
                    ? "bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] text-[#07111F]"
                    : "bg-[#101F33] text-[#94A3B8] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {feedMessage && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            {feedMessage}
          </div>
        )}

        {tab === "recommended" && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadJobs(roleSearch);
              }}
              className="grid gap-3 rounded-2xl border border-slate-800 bg-[#0B1728] p-4 sm:grid-cols-12"
            >
              <div className="relative sm:col-span-6">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
                <input
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder="Search role or skill (e.g. React, Python)..."
                  className="w-full rounded-xl border border-slate-700 bg-[#07111F] py-2.5 pl-10 pr-4 text-sm text-[#F8FAFC]"
                />
              </div>
              <input
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Filter by location (e.g. India, Worldwide)..."
                className="rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC] sm:col-span-4"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#22D3EE] px-4 py-2.5 text-xs font-semibold text-[#07111F] sm:col-span-2"
              >
                Search
              </button>
            </form>

            {loading ? (
              <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
                <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
                Loading verified jobs...
              </div>
            ) : filteredLive.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0B1728] p-8 text-center text-sm text-[#94A3B8]">
                No matching verified jobs found. Try clearing filters or searching another
                role.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredLive.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#101F33] p-5"
                  >
                    <div>
                      <span className="rounded-full bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium text-[#22D3EE]">
                        {job.jobType}
                      </span>
                      <h3 className="mt-3 text-base font-bold text-[#F8FAFC]">
                        {job.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.company}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.skills.map((s) => (
                          <span
                            key={s}
                            className="rounded bg-[#0B1728] px-2 py-0.5 text-[11px] text-[#94A3B8]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-3">
                      <button
                        type="button"
                        onClick={() => handleAction("save", job)}
                        className="rounded-xl border border-slate-700 p-2 text-[#94A3B8] hover:text-[#22D3EE]"
                        title="Save job"
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction("apply", job)}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-[#F8FAFC] hover:border-cyan-400/40"
                      >
                        Track
                      </button>
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] py-2 text-xs font-semibold text-[#07111F]"
                      >
                        Apply <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "saved" && (
          <div className="space-y-3">
            {savedJobs.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No saved jobs yet.</p>
            ) : (
              savedJobs.map((j) => (
                <div
                  key={j.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#101F33] p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#F8FAFC]">{j.title}</p>
                    <p className="text-xs text-[#94A3B8]">
                      {j.company} • {j.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={j.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#22D3EE] px-3 py-1.5 text-xs font-semibold text-[#07111F]"
                    >
                      Open
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemove("savedJobs", j.id)}
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "tracker" && (
          <div className="space-y-3">
            {applications.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No tracked applications yet.</p>
            ) : (
              applications.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#101F33] p-4"
                >
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-[#F8FAFC]">
                      <Briefcase className="h-4 w-4 text-[#22D3EE]" />
                      {a.title}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {a.company} • Status: <span className="text-[#22D3EE]">{a.status}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove("jobApplications", a.id)}
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
