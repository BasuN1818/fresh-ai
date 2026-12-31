"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  Upload,
  User,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { safeFetchJson } from "@/lib/safeFetchJson";

const emptyProfile = {
  fullName: "",
  email: "",
  phone: "",
  education: "",
  degreeSpecialization: "",
  graduationYear: "",
  technicalSkills: "",
  programmingLanguages: "",
  frameworks: "",
  tools: "",
  projects: "",
  internshipExperience: "",
  workExperience: "",
  certifications: "",
  preferredRoles: "",
  preferredLocations: "",
  workMode: "Any",
  expectedSalary: "",
  careerInterests: "",
  experienceLevel: "Fresher",
  resumeFileName: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    safeFetchJson("/api/profile")
      .then((data) => {
        if (data.profile) {
          setProfile((prev) => ({ ...prev, ...data.profile }));
        } else if (data.email) {
          setProfile((prev) => ({ ...prev, email: data.email }));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setNotice("");
    setExtracting(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      const data = await safeFetchJson("/api/profile", {
        method: "POST",
        body: formData,
      });
      setProfile((prev) => ({ ...prev, ...data.extracted }));
      setNotice("Resume extracted! Review and edit any details below before saving.");
    } catch (err) {
      setError(err.message);
    } finally {
      setExtracting(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const data = await safeFetchJson("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      setNotice(data.message || "Profile saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500";

  return (
    <DashboardShell
      title="My Career Profile"
      subtitle="Upload your resume to auto-fill or update your fresher career profile"
    >
      <div className="space-y-6">
        {/* Resume Upload Auto-Fill */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
                <Sparkles className="h-4 w-4 text-[#3B82F6]" />
                Auto-Fill From Resume
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Upload your PDF, DOCX, DOC, or TXT resume to automatically extract education,
                skills, projects, and experience.
              </p>
              {profile.resumeFileName && (
                <p className="mt-1 text-xs text-[#22D3EE]">
                  Current resume: {profile.resumeFileName}
                </p>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(59,130,246,0.45)] transition-all hover:brightness-110">
              {extracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Resume
                </>
              )}
              <input
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleResumeUpload}
                disabled={extracting}
                className="hidden"
              />
            </label>
          </div>
        </section>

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

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
            Loading your career profile...
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="space-y-6 rounded-2xl border border-slate-800 bg-[#0B1728] p-6"
          >
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-[#22D3EE]">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  Personal, Academic &amp; Career Details
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Saved securely to your authenticated account.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["fullName", "Full Name"],
                ["email", "Email Address"],
                ["phone", "Phone Number (Optional)"],
                ["education", "Current Education / College"],
                ["degreeSpecialization", "Degree & Specialization"],
                ["graduationYear", "Graduation Year"],
                ["programmingLanguages", "Programming Languages"],
                ["frameworks", "Frameworks & Libraries"],
                ["tools", "Tools & Platforms"],
                ["preferredRoles", "Preferred Job Roles"],
                ["preferredLocations", "Preferred Locations"],
                ["expectedSalary", "Expected Salary (Optional)"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-[#94A3B8]">{label}</label>
                  <input
                    value={profile[key] || ""}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                    className={inputClass}
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Work Mode</label>
                <select
                  value={profile.workMode}
                  onChange={(e) => setProfile({ ...profile, workMode: e.target.value })}
                  className={inputClass}
                >
                  <option>Any</option>
                  <option>Remote</option>
                  <option>Hybrid</option>
                  <option>On-site</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Experience Level</label>
                <select
                  value={profile.experienceLevel}
                  onChange={(e) =>
                    setProfile({ ...profile, experienceLevel: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>Fresher</option>
                  <option>Final-Year Student</option>
                  <option>0-1 Years</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Career Interests</label>
                <input
                  value={profile.careerInterests || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, careerInterests: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["technicalSkills", "Technical Skills Summary"],
                ["projects", "Projects"],
                ["internshipExperience", "Internship Experience"],
                ["workExperience", "Work Experience"],
                ["certifications", "Certifications"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-[#94A3B8]">{label}</label>
                  <textarea
                    rows={3}
                    value={profile[key] || ""}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.45)] transition-all hover:brightness-110 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Career Profile"
              )}
            </button>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}
