"use client";

import { useState } from "react";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  role: "",
  summary: "",
  education: "",
  skills: "",
  projects: "",
  experience: "",
  certifications: "",
  achievements: "",
  languages: ""
};

const fields = [
  ["name", "Full name", "text"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["location", "City, State", "text"],
  ["linkedin", "LinkedIn profile URL", "url"],
  ["github", "GitHub / Portfolio URL", "url"],
  ["role", "Target job title", "text"]
];

const sections = [
  ["summary", "Professional summary", "Write 3–4 lines about your education, strengths, career goals and relevant abilities."],
  ["education", "Education", "Degree, college, university, graduation year, CGPA/percentage. Add each qualification on a new line."],
  ["skills", "Technical and soft skills", "JavaScript, React, Python, communication, teamwork..."],
  ["projects", "Projects", "Project name, technologies used, what you built and your contribution. One project per paragraph."],
  ["experience", "Internships / Experience", "Company, role, duration and responsibilities. If you are a fresher, write 'Fresher – seeking my first opportunity'."],
  ["certifications", "Certifications", "Certification name, issuing organization and year."],
  ["achievements", "Achievements", "Awards, competitions, leadership, volunteering or academic achievements."],
  ["languages", "Languages", "English, Kannada, Hindi..."]
];

export default function ResumePanel() {
  const [form, setForm] = useState(initialForm);
  const [template, setTemplate] = useState("ats");

  function update(e) {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400";

  const previewSections = [
    ["PROFESSIONAL SUMMARY", form.summary],
    ["EDUCATION", form.education],
    ["SKILLS", form.skills],
    ["PROJECTS", form.projects],
    ["INTERNSHIPS & EXPERIENCE", form.experience],
    ["CERTIFICATIONS", form.certifications],
    ["ACHIEVEMENTS", form.achievements],
    ["LANGUAGES", form.languages]
  ];

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Professional Resume Builder</h1>
          <p className="mt-2 text-slate-400">
            Build a polished resume that presents your skills and experience professionally.
          </p>
        </div>
        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
          Live Preview
        </span>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <span className="text-sm text-slate-400">Resume design:</span>
        <button
          type="button"
          onClick={() => setTemplate("ats")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            template === "ats"
              ? "bg-cyan-500 text-slate-950"
              : "border border-slate-700 text-slate-300"
          }`}
        >
          ATS Professional
        </button>
        <button
          type="button"
          onClick={() => setTemplate("modern")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            template === "modern"
              ? "bg-cyan-500 text-slate-950"
              : "border border-slate-700 text-slate-300"
          }`}
        >
          Modern Creative
        </button>
      </div>

      <div className="mt-7 grid items-start gap-7 2xl:grid-cols-2">
        <form
          onSubmit={e => e.preventDefault()}
          className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-7"
        >
          <div>
            <h2 className="text-xl font-bold text-cyan-400">Personal Information</h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter accurate contact information.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(([name, label, type]) => (
              <label key={name} className="block">
                <span className="mb-2 block text-sm text-slate-300">{label}</span>
                <input
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={update}
                  placeholder={label}
                  className={inputClass}
                />
              </label>
            ))}
          </div>

          {sections.map(([name, label, placeholder]) => (
            <label key={name} className="block">
              <span className="mb-2 block font-semibold text-slate-200">{label}</span>
              <textarea
                name={name}
                value={form[name]}
                onChange={update}
                rows={name === "summary" ? 4 : 5}
                placeholder={placeholder}
                className={inputClass}
              />
            </label>
          ))}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(initialForm);
                setTemplate("ats");
              }}
              className="rounded-xl border border-slate-600 px-5 py-3 font-semibold text-slate-300 hover:border-red-400 hover:text-red-300"
            >
              Clear Form
            </button>
          </div>
        </form>

        <section
          className={`resume-preview min-h-[900px] overflow-hidden rounded-xl bg-white text-slate-800 shadow-2xl ${
            template === "modern" ? "border-t-[12px] border-cyan-700" : ""
          }`}
        >
          <div className={`p-8 md:p-10 ${template === "modern" ? "bg-slate-50" : ""}`}>
            <header className="border-b-2 border-slate-800 pb-5">
              <h2 className={`break-words font-extrabold ${
                template === "modern" ? "text-4xl text-cyan-800" : "text-3xl"
              }`}>
                {form.name || "YOUR FULL NAME"}
              </h2>
              <p className="mt-2 text-lg font-semibold text-slate-600">
                {form.role || "Your Target Job Title"}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                {[form.email, form.phone, form.location, form.linkedin, form.github]
                  .filter(Boolean)
                  .map((item, index) => (
                    <span key={`${item}-${index}`}>{item}</span>
                  ))}
                {!form.email && !form.phone && !form.location && (
                  <span>Email | Phone | Location</span>
                )}
              </div>
            </header>

            {previewSections.map(([heading, content]) => (
              <div key={heading} className="mt-6 break-inside-avoid">
                <h3 className={`border-b pb-2 text-sm font-extrabold tracking-widest ${
                  template === "modern"
                    ? "border-cyan-700 text-cyan-800"
                    : "border-slate-400 text-slate-800"
                }`}>
                  {heading}
                </h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {content || `Your ${heading.toLowerCase()} details will appear here.`}
                </p>
              </div>
            ))}

            <p className="mt-10 border-t border-slate-200 pt-3 text-center text-xs text-slate-400">
              Resume created with Fresh AI
            </p>
          </div>
        </section>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }
          body * {
            visibility: hidden !important;
          }
          .resume-preview,
          .resume-preview * {
            visibility: visible !important;
          }
          .resume-preview {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            min-height: 0 !important;
            overflow: visible !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
