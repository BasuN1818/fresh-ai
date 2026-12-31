"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

function RoleCard({ item, badge }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#101F33] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-full bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#22D3EE]">
            {badge}
          </span>
          <h3 className="mt-1.5 text-lg font-bold text-[#F8FAFC]">{item.role}</h3>
        </div>
        <span className="text-2xl font-extrabold text-[#22D3EE]">
          {item.suitabilityScore}%
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[#94A3B8]">{item.whyMatches}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[#0B1728] p-3">
          <p className="text-[11px] font-semibold text-emerald-400">SKILLS YOU HAVE</p>
          <p className="mt-1 text-xs text-[#F8FAFC]">
            {(item.existingSkills || []).join(", ") || "—"}
          </p>
        </div>
        <div className="rounded-xl bg-[#0B1728] p-3">
          <p className="text-[11px] font-semibold text-amber-400">MISSING SKILLS</p>
          <p className="mt-1 text-xs text-[#F8FAFC]">
            {(item.missingSkills || []).join(", ") || "None"}
          </p>
        </div>
      </div>

      {(item.suggestedProjects || []).length > 0 && (
        <div className="text-xs">
          <p className="font-semibold text-[#22D3EE]">Suggested Projects</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#94A3B8]">
            {item.suggestedProjects.map((p, idx) => (
              <li key={idx}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {item.careerGrowth && (
        <p className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
          <TrendingUp className="h-3.5 w-3.5 text-[#22D3EE]" />
          {item.careerGrowth}
        </p>
      )}
    </div>
  );
}

export default function RecommendationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    safeFetchJson("/api/recommendations")
      .then((res) => setData(res.recommendations))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    setError("");
    setGenerating(true);
    try {
      const res = await safeFetchJson("/api/recommendations", { method: "POST" });
      setData(res.recommendations);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <DashboardShell
      title="AI Career Recommendations"
      subtitle="Role suitability and skill roadmap tailored to your career profile"
    >
      <div className="space-y-6">
        <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
              <Compass className="h-4 w-4 text-[#3B82F6]" />
              Career Role Engine
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Generates recommendations based on your saved profile and resume.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard/profile"
              className="rounded-xl border border-slate-700/80 bg-[#050811] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/50"
            >
              Edit Profile
            </Link>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.45)] transition-all hover:brightness-110 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generating ? "Analyzing..." : "Generate Recommendations"}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
            Loading recommendations...
          </div>
        ) : !data ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0B1728] p-8 text-center text-sm text-[#94A3B8]">
            Click &ldquo;Generate Recommendations&rdquo; above after saving your Career
            Profile.
          </div>
        ) : (
          <div className="space-y-6">
            {(data.qualifiedNow || []).length > 0 && (
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Roles You Are Qualified For Now
                </h3>
                <div className="grid gap-4 lg:grid-cols-2">
                  {data.qualifiedNow.map((item, i) => (
                    <RoleCard key={i} item={item} badge="Qualified Now" />
                  ))}
                </div>
              </section>
            )}

            {(data.targetAfterUpskilling || []).length > 0 && (
              <section className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#22D3EE]">
                  Roles to Target After Upskilling
                </h3>
                <div className="grid gap-4 lg:grid-cols-2">
                  {data.targetAfterUpskilling.map((item, i) => (
                    <RoleCard key={i} item={item} badge="Target Role" />
                  ))}
                </div>
              </section>
            )}

            {(data.personalizedRoadmap || []).length > 0 && (
              <section className="rounded-2xl border border-slate-800 bg-[#0B1728] p-5">
                <h3 className="text-sm font-bold text-[#22D3EE]">
                  Personalized Learning Roadmap
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-[#F8FAFC]">
                  {data.personalizedRoadmap.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
