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
    <div className="rounded-2xl border border-[#252525] bg-[#0D0D0D] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
            {badge}
          </span>
          <h3 className="mt-1.5 text-lg font-bold text-[#FFFFFF]">{item.role}</h3>
        </div>
        <span className="text-2xl font-extrabold text-[#FFFFFF]">
          {item.suitabilityScore}%
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[#A1A1AA]">{item.whyMatches}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[#080808] p-3">
          <p className="text-[11px] font-semibold text-[#E4E4E7]">SKILLS YOU HAVE</p>
          <p className="mt-1 text-xs text-[#FFFFFF]">
            {(item.existingSkills || []).join(", ") || "—"}
          </p>
        </div>
        <div className="rounded-xl bg-[#080808] p-3">
          <p className="text-[11px] font-semibold text-[#A1A1AA]">MISSING SKILLS</p>
          <p className="mt-1 text-xs text-[#FFFFFF]">
            {(item.missingSkills || []).join(", ") || "None"}
          </p>
        </div>
      </div>

      {(item.suggestedProjects || []).length > 0 && (
        <div className="text-xs">
          <p className="font-semibold text-[#FFFFFF]">Suggested Projects</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#A1A1AA]">
            {item.suggestedProjects.map((p, idx) => (
              <li key={idx}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {item.careerGrowth && (
        <p className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
          <TrendingUp className="h-3.5 w-3.5 text-[#FFFFFF]" />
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
            <h2 className="flex items-center gap-2 text-base font-bold text-[#FFFFFF]">
              <Compass className="h-4 w-4 text-[#FFFFFF]" />
              Career Role Engine
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Generates recommendations based on your saved profile and resume.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard/profile"
              className="rounded-xl border border-[#252525]/80 bg-[#000000] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#FFFFFF]/50"
            >
              Edit Profile
            </Link>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(255,255,255,0.45)] transition-all hover:brightness-110 disabled:opacity-50"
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
          <div className="flex items-center gap-2 text-sm text-[#A1A1AA]">
            <Loader2 className="h-4 w-4 animate-spin text-[#FFFFFF]" />
            Loading recommendations...
          </div>
        ) : !data ? (
          <div className="rounded-2xl border border-dashed border-[#252525] bg-[#080808] p-8 text-center text-sm text-[#A1A1AA]">
            Click &ldquo;Generate Recommendations&rdquo; above after saving your Career
            Profile.
          </div>
        ) : (
          <div className="space-y-6">
            {(data.qualifiedNow || []).length > 0 && (
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#E4E4E7]">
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
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#FFFFFF]">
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
              <section className="rounded-2xl border border-[#252525] bg-[#080808] p-5">
                <h3 className="text-sm font-bold text-[#FFFFFF]">
                  Personalized Learning Roadmap
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-[#FFFFFF]">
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
