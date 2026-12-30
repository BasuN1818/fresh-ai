"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  Loader2,
  Sparkles,
  Target,
  Upload,
  XCircle,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

const roles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "Data Analyst",
  "UI/UX Designer",
];

export default function SkillGapPage() {
  const [targetRole, setTargetRole] = useState("Frontend Developer");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [analysis, setAnalysis] = useState(null);

  async function handleAnalyze(e) {
    e.preventDefault();
    setError("");
    setWarning("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("targetRole", targetRole);
      if (portfolioUrl.trim()) formData.append("portfolioUrl", portfolioUrl.trim());
      if (skillsText.trim()) formData.append("skillsText", skillsText.trim());
      if (resumeFile) formData.append("resume", resumeFile);

      const data = await safeFetchJson("/api/skill-gap", {
        method: "POST",
        body: formData,
      });

      setAnalysis(data.analysis);
      if (data.portfolioWarning) setWarning(data.portfolioWarning);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell
      title="AI Skill Gap Analyzer"
      subtitle="Analyze your resume and portfolio against real fresher job requirements"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
            <Target className="h-4 w-4 text-[#22D3EE]" />
            Upload Resume or Portfolio
          </h2>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {warning && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{warning}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs text-[#94A3B8]">Target Job Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-[#94A3B8]">
              Upload Resume (PDF, DOCX, TXT)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#07111F] p-5 text-center hover:border-cyan-400/50">
              <Upload className="h-5 w-5 text-[#22D3EE]" />
              <span className="mt-2 text-xs font-medium text-[#F8FAFC]">
                {resumeFile ? resumeFile.name : "Click to upload resume"}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-[#94A3B8]">
              Portfolio Website URL (Optional)
            </label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://your-portfolio.vercel.app"
                className="w-full rounded-xl border border-slate-700 bg-[#07111F] py-2.5 pl-10 pr-4 text-sm text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-[#94A3B8]">
              Additional Skills &amp; Career Goals (Optional)
            </label>
            <textarea
              rows={3}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Paste your skills, projects, or career goals..."
              className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] py-3 text-sm font-semibold text-[#07111F] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Run AI Skill Gap Analysis
              </>
            )}
          </button>
        </form>

        {/* Results Dashboard */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-[#F8FAFC]">Analysis Results</h2>

          {!analysis ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-[#101F33] p-8 text-center text-sm text-[#94A3B8]">
              Upload your resume or enter your portfolio URL to receive an AI-generated
              skill gap breakdown, project review, and learning roadmap.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-cyan-400/30 bg-[#101F33] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#22D3EE]">
                      AI-GENERATED READINESS ESTIMATE
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      Note: This is an AI estimate, not an official ATS score.
                    </p>
                  </div>
                  <span className="text-3xl font-extrabold text-[#22D3EE]">
                    {analysis.estimatedScore ?? "—"}/100
                  </span>
                </div>
                {analysis.atsReadabilityReview && (
                  <p className="mt-3 text-xs leading-relaxed text-[#F8FAFC]">
                    {analysis.atsReadabilityReview}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Demonstrated &amp; Matched Skills
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#F8FAFC]">
                    {(analysis.matchedSkills || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                    <XCircle className="h-4 w-4" />
                    Missing Skills
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#F8FAFC]">
                    {(analysis.missingSkills || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                <p className="text-xs font-semibold text-[#22D3EE]">
                  LEARNING ROADMAP &amp; NEXT STEPS
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#F8FAFC]">
                  {(analysis.learningRoadmap || []).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4 text-xs text-[#94A3B8]">
                <p className="font-semibold text-[#F8FAFC]">
                  Smart Job Recommendations
                </p>
                <p className="mt-1">
                  No verified live job feed is configured yet. Based on your target role (
                  {targetRole}), search for entry-level roles matching:{" "}
                  <span className="text-[#22D3EE]">
                    {(analysis.matchedSkills || []).slice(0, 4).join(", ") || targetRole}
                  </span>
                  .
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
