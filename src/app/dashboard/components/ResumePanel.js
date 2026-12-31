"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSearch,
  FileText,
  Loader2,
  Printer,
  Sparkles,
  Upload,
} from "lucide-react";
import { safeFetchJson } from "@/lib/safeFetchJson";
import TargetRoleSelector from "@/components/TargetRoleSelector";
import { CUSTOM_ROLE_OPTION } from "@/lib/careerRoles";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  portfolio: "",
  role: "",
  summary: "",
  education: "",
  skills: "",
  projects: "",
  experience: "",
  internships: "",
  certifications: "",
  achievements: "",
  languages: "",
};

const steps = [
  { id: "personal", label: "Personal & Links" },
  { id: "summary", label: "Summary & Education" },
  { id: "skills", label: "Skills & Projects" },
  { id: "experience", label: "Experience & Extras" },
];

export default function ResumePanel() {
  const [mode, setMode] = useState("builder");
  const [activeStep, setActiveStep] = useState(0);
  const [template, setTemplate] = useState("ats");
  const [form, setForm] = useState(initialForm);
  const [savedNotice, setSavedNotice] = useState("");
  const resumePrintRef = useRef(null);

  function handlePrintResume() {
    const node = resumePrintRef.current;
    if (!node) {
      window.print();
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }

    const isModern = template === "modern";
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${(form.name || "Resume").replace(/</g, "&lt;")}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .resume-header {
      border-bottom: 1.5px solid ${isModern ? "#0891b2" : "#cbd5e1"};
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .resume-header h2 {
      margin: 0;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
    }
    .resume-role {
      margin: 4px 0 0;
      font-size: 13px;
      font-weight: 600;
      color: ${isModern ? "#0e7490" : "#334155"};
    }
    .resume-contact {
      margin: 8px 0 0;
      font-size: 11px;
      color: #475569;
    }
    .resume-sections {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .resume-section {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .resume-section h3 {
      margin: 0 0 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: ${isModern ? "#0e7490" : "#1e293b"};
    }
    .resume-section p {
      margin: 0;
      white-space: pre-wrap;
      font-size: 11.5px;
      line-height: 1.55;
      color: #334155;
    }
  </style>
</head>
<body>
  ${node.innerHTML}
</body>
</html>`);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 150);
  }

  // ATS Analyzer state
  const [atsFile, setAtsFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [targetRole, setTargetRole] = useState("Frontend Developer");
  const [jobDesc, setJobDesc] = useState("");
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsError, setAtsError] = useState("");
  const [atsResult, setAtsResult] = useState(null);

  async function handleRunAts() {
    setAtsError("");
    if (!atsFile) {
      setAtsError("Please upload your resume (PDF, DOCX, DOC, or TXT).");
      return;
    }
    const resolvedRole =
      targetRole === CUSTOM_ROLE_OPTION ? "" : String(targetRole || "").trim();
    if (!jobDesc.trim() && !jobTitle.trim() && !resolvedRole) {
      setAtsError("Please provide a job description, job title, or valid target role.");
      return;
    }

    setAtsLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", atsFile);
      formData.append("jobDescription", jobDesc.trim());
      formData.append("jobTitle", jobTitle.trim());
      formData.append("companyName", companyName.trim());
      formData.append("targetRole", resolvedRole);

      const data = await safeFetchJson("/api/ats", {
        method: "POST",
        body: formData,
      });
      setAtsResult(data.analysis);
    } catch (err) {
      setAtsError(err.message || "ATS analysis failed.");
    } finally {
      setAtsLoading(false);
    }
  }

  function handleExportAts() {
    if (!atsResult) return;
    const blob = new Blob([JSON.stringify(atsResult, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "freshai-ats-analysis.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function update(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSavedNotice("");
  }

  function handleSaveDraft() {
    if (typeof window !== "undefined") {
      localStorage.setItem("freshai_resume_draft", JSON.stringify(form));
    }
    setSavedNotice("Draft saved locally in your browser.");
  }

  const inputClass =
    "w-full rounded-xl border border-[#252525] bg-[#000000] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#71717A]";

  const previewSections = [
    ["PROFESSIONAL SUMMARY", form.summary],
    ["EDUCATION", form.education],
    ["SKILLS", form.skills],
    ["PROJECTS", form.projects],
    ["EXPERIENCE", form.experience],
    ["INTERNSHIPS", form.internships],
    ["CERTIFICATIONS", form.certifications],
    ["ACHIEVEMENTS", form.achievements],
    ["LANGUAGES", form.languages],
  ].filter(([, val]) => val && val.trim().length > 0);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#252525] bg-[#080808] p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("builder")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
              mode === "builder"
                ? "btn-orange-surface border-[#ff8c5a]/45 text-white shadow-[0_8px_22px_-8px_rgba(232,96,46,0.5)]"
                : "border-[#252525] bg-[#0D0D0D] text-[#A1A1AA] hover:border-[#e8602e]/40 hover:text-white"
            }`}
          >
            <FileText className="h-4 w-4" />
            Resume Builder
          </button>
          <button
            type="button"
            onClick={() => setMode("ats")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
              mode === "ats"
                ? "btn-orange-surface border-[#ff8c5a]/45 text-white shadow-[0_8px_22px_-8px_rgba(232,96,46,0.5)]"
                : "border-[#252525] bg-[#0D0D0D] text-[#A1A1AA] hover:border-[#e8602e]/40 hover:text-white"
            }`}
          >
            <FileSearch className="h-4 w-4" />
            ATS Resume Analyzer
          </button>
        </div>

        {mode === "builder" && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              aria-label="Select resume template"
              className="rounded-xl border border-[#252525] bg-[#0D0D0D] px-3 py-2 text-xs font-medium text-[#FFFFFF]"
            >
              <option value="ats">ATS Classic Template</option>
              <option value="modern">Modern Clean Template</option>
            </select>
            <button
              type="button"
              onClick={handlePrintResume}
              className="btn-orange-surface inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Printer className="h-3.5 w-3.5 text-white" />
              Export / Print PDF
            </button>
          </div>
        )}
      </div>

      {mode === "builder" ? (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Left Editing Panel */}
          <div className="no-print space-y-5 rounded-2xl border border-[#252525] bg-[#080808] p-5 xl:col-span-6">
            {/* Step Tabs */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    activeStep === idx
                      ? "btn-orange-surface border-[#ff8c5a]/45 text-white shadow-[0_8px_20px_-8px_rgba(232,96,46,0.5)]"
                      : "border-[#252525] bg-[#0D0D0D] text-[#A1A1AA] hover:border-[#e8602e]/40 hover:text-white"
                  }`}
                >
                  {idx + 1}. {s.label}
                </button>
              ))}
            </div>

            {activeStep === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="e.g. Rahul Verma"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Target Role *</label>
                  <input
                    name="role"
                    value={form.role}
                    onChange={update}
                    placeholder="e.g. Junior Software Developer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Email *</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={update}
                    placeholder="rahul@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={update}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Location</label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={update}
                    placeholder="Bengaluru, Karnataka"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">LinkedIn URL</label>
                  <input
                    name="linkedin"
                    value={form.linkedin}
                    onChange={update}
                    placeholder="linkedin.com/in/username"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-[#A1A1AA]">GitHub / Portfolio URL</label>
                  <input
                    name="github"
                    value={form.github}
                    onChange={update}
                    placeholder="github.com/username"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Professional Summary</label>
                  <textarea
                    name="summary"
                    rows={4}
                    value={form.summary}
                    onChange={update}
                    placeholder="3-4 lines about your degree, key technical skills, and career objective."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Education</label>
                  <textarea
                    name="education"
                    rows={4}
                    value={form.education}
                    onChange={update}
                    placeholder="B.E. in Computer Science, VTU (2022–2026) — CGPA: 8.4/10"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Skills</label>
                  <textarea
                    name="skills"
                    rows={3}
                    value={form.skills}
                    onChange={update}
                    placeholder="JavaScript, React, Next.js, Node.js, SQL, Git"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Projects</label>
                  <textarea
                    name="projects"
                    rows={5}
                    value={form.projects}
                    onChange={update}
                    placeholder="Project Title | Tech Stack — What you built and the measurable outcome."
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Internships</label>
                  <textarea
                    name="internships"
                    rows={3}
                    value={form.internships}
                    onChange={update}
                    placeholder="Web Development Intern, Company Name (Duration) — Key contributions."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Experience</label>
                  <textarea
                    name="experience"
                    rows={2}
                    value={form.experience}
                    onChange={update}
                    placeholder="Fresher seeking entry-level software role (or list part-time roles)."
                    className={inputClass}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[#A1A1AA]">Certifications</label>
                    <textarea
                      name="certifications"
                      rows={2}
                      value={form.certifications}
                      onChange={update}
                      placeholder="Certification name & issuer"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[#A1A1AA]">Achievements</label>
                    <textarea
                      name="achievements"
                      rows={2}
                      value={form.achievements}
                      onChange={update}
                      placeholder="Hackathons, awards, leadership"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#A1A1AA]">Languages</label>
                  <input
                    name="languages"
                    value={form.languages}
                    onChange={update}
                    placeholder="English, Hindi, Kannada"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252525] pt-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  className="rounded-xl border border-[#252525] px-4 py-2 text-xs font-medium text-[#A1A1AA] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activeStep === steps.length - 1}
                  onClick={() => setActiveStep((s) => Math.min(steps.length - 1, s + 1))}
                  className="rounded-xl bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-[#FFFFFF] disabled:opacity-40"
                >
                  Next Section
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#000000]"
              >
                Save Draft
              </button>
            </div>

            {savedNotice && (
              <p className="flex items-center gap-1.5 text-xs text-[#FFFFFF]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savedNotice}
              </p>
            )}
          </div>

          {/* Right Live Preview */}
          <div className="xl:col-span-6">
            <div
              ref={resumePrintRef}
              className="resume-preview resume-print-area min-h-[640px] rounded-2xl border border-slate-300 bg-white p-8 text-slate-900 shadow-xl"
            >
              <div
                className={`resume-header border-b pb-4 ${
                  template === "modern" ? "border-cyan-600" : "border-slate-300"
                }`}
              >
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {form.name || "Your Full Name"}
                </h2>
                <p
                  className={`resume-role mt-0.5 text-sm font-semibold ${
                    template === "modern" ? "text-cyan-700" : "text-slate-700"
                  }`}
                >
                  {form.role || "Target Job Role"}
                </p>
                <p className="resume-contact mt-2 text-xs text-slate-600">
                  {[form.email, form.phone, form.location, form.linkedin, form.github]
                    .filter(Boolean)
                    .join("  •  ") || "email@example.com  •  +91 98765 43210  •  City, India"}
                </p>
              </div>

              <div className="resume-sections mt-5 space-y-4">
                {previewSections.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Start filling out the sections on the left to see your live ATS-ready
                    resume preview here.
                  </p>
                ) : (
                  previewSections.map(([heading, content]) => (
                    <div key={heading} className="resume-section">
                      <h3
                        className={`text-xs font-bold tracking-wider ${
                          template === "modern" ? "text-cyan-700" : "text-slate-800"
                        }`}
                      >
                        {heading}
                      </h3>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                        {content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Real ATS Resume Analyzer */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0B1728] p-6 lg:col-span-5">
            <h3 className="text-lg font-bold text-[#F8FAFC]">ATS Resume Analyzer</h3>
            <p className="text-xs text-[#A1A1AA]">
              Upload your resume and provide a job description to get an AI-powered ATS
              match breakdown with evidence.
            </p>

            {atsError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{atsError}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                Upload Resume (PDF, DOCX, DOC, TXT)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#252525] bg-[#000000] p-5 text-center hover:border-white/40/50">
                <Upload className="h-5 w-5 text-[#FFFFFF]" />
                <span className="mt-2 text-xs font-medium text-[#FFFFFF]">
                  {atsFile ? atsFile.name : "Click to select resume file"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={(e) => setAtsFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#A1A1AA]">Job Title</label>
                <input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Junior Frontend Dev"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#A1A1AA]">
                  Company (Optional)
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Acme Tech"
                  className={inputClass}
                />
              </div>
            </div>

            <TargetRoleSelector
              value={targetRole}
              onChange={setTargetRole}
              label="Target Role"
            />

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
                Target Job Description
              </label>
              <textarea
                rows={5}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Paste the full job description here for accurate keyword matching..."
                className={inputClass}
              />
            </div>

            <button
              type="button"
              onClick={handleRunAts}
              disabled={atsLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#FFFFFF] py-3 text-sm font-semibold text-[#000000] disabled:opacity-50"
            >
              {atsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume Against Job
                </>
              )}
            </button>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#252525] bg-[#080808] p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#FFFFFF]">ATS Analysis Results</h3>
              {atsResult && (
                <button
                  type="button"
                  onClick={handleExportAts}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#252525] bg-[#0D0D0D] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
              )}
            </div>

            {!atsResult ? (
              <div className="rounded-xl border border-dashed border-[#252525] bg-[#0D0D0D] p-8 text-center text-sm text-[#A1A1AA]">
                Upload your resume and paste a job description to see your weighted ATS
                match score, keyword evidence, formatting review, and bullet-point
                improvements.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/40/30 bg-[#0D0D0D] p-4">
                  <div>
                    <p className="text-xs font-semibold text-[#FFFFFF]">
                      ESTIMATED ATS MATCH SCORE
                    </p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      AI-generated estimate based on weighted criteria (not an official
                      employer ATS).
                    </p>
                  </div>
                  <span className="text-3xl font-extrabold text-[#FFFFFF]">
                    {atsResult.overallScore ?? "—"}/100
                  </span>
                </div>

                {atsResult.scoreBreakdown && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {[
                      ["Required Skills (35%)", atsResult.scoreBreakdown.requiredSkills],
                      ["Preferred Skills (15%)", atsResult.scoreBreakdown.preferredSkills],
                      ["Experience (20%)", atsResult.scoreBreakdown.experienceRelevance],
                      ["Projects (15%)", atsResult.scoreBreakdown.projectRelevance],
                      ["Education (10%)", atsResult.scoreBreakdown.educationMatch],
                      ["Readability (5%)", atsResult.scoreBreakdown.atsReadability],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-3"
                      >
                        <p className="text-[11px] text-[#A1A1AA]">{label}</p>
                        <p className="mt-1 text-base font-bold text-[#FFFFFF]">
                          {val ?? "—"}%
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-4">
                    <p className="text-xs font-semibold text-[#E4E4E7]">
                      MATCHED KEYWORDS &amp; EVIDENCE
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#FFFFFF]">
                      {(atsResult.matchedKeywords || []).slice(0, 8).map((item, i) => (
                        <li key={i}>
                          <strong className="text-[#FFFFFF]">{item.keyword}:</strong>{" "}
                          {item.evidence}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-4">
                    <p className="text-xs font-semibold text-[#A1A1AA]">
                      MISSING REQUIRED SKILLS
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#FFFFFF]">
                      {(atsResult.missingRequiredSkills || []).slice(0, 8).map((item, i) => (
                        <li key={i}>
                          <strong>{item.skill}:</strong> {item.recommendation}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {(atsResult.bulletPointSuggestions || []).length > 0 && (
                  <div className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-4">
                    <p className="text-xs font-semibold text-[#FFFFFF]">
                      STRONGER BULLET-POINT SUGGESTIONS
                    </p>
                    <div className="mt-2 space-y-2 text-xs">
                      {atsResult.bulletPointSuggestions.slice(0, 4).map((b, i) => (
                        <div key={i} className="rounded-lg bg-[#080808] p-2.5">
                          <p className="text-[#A1A1AA] line-through">{b.original}</p>
                          <p className="mt-1 text-[#FFFFFF]">{b.improved}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-4">
                  <p className="text-xs font-semibold text-[#FFFFFF]">
                    FORMATTING &amp; IMPROVEMENT SUGGESTIONS
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#FFFFFF]">
                    {[
                      ...(atsResult.formattingProblems || []),
                      ...(atsResult.improvementSuggestions || []),
                    ]
                      .slice(0, 6)
                      .map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
