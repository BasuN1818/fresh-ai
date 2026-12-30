"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResumePage() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", role: "",
    education: "", skills: "", summary: ""
  });

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <Link href="/dashboard" className="text-cyan-400">← Back to Dashboard</Link>
      <h1 className="mt-6 text-3xl font-bold">Resume Builder</h1>
      <p className="mt-2 text-slate-400">Create your professional fresher resume.</p>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <form className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">Your Details</h2>
          {[
            ["name", "Full Name"],
            ["email", "Email"],
            ["phone", "Phone Number"],
            ["role", "Career Objective / Job Role"],
            ["education", "Education"],
            ["skills", "Skills (comma separated)"]
          ].map(([name, label]) => (
            <input key={name} name={name} value={form[name]}
              onChange={update} placeholder={label}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-cyan-400" />
          ))}
          <textarea name="summary" value={form.summary} onChange={update}
            placeholder="About yourself / Projects / Experience"
            rows={5}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-cyan-400" />
          <button type="button" onClick={() => window.print()}
            className="w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950">
            Print / Save Resume as PDF
          </button>
        </form>

        <section className="rounded-2xl bg-white p-8 text-slate-900">
          <h2 className="border-b-2 border-slate-800 pb-3 text-3xl font-bold">
            {form.name || "Your Name"}
          </h2>
          <p className="mt-2 text-sm">{form.email} {form.phone && ` | ${form.phone}`}</p>
          <h3 className="mt-7 font-bold uppercase">Career Objective</h3>
          <p className="mt-2">{form.role || "Your career objective will appear here."}</p>
          <h3 className="mt-7 font-bold uppercase">Education</h3>
          <p className="mt-2 whitespace-pre-wrap">{form.education || "Add your education."}</p>
          <h3 className="mt-7 font-bold uppercase">Skills</h3>
          <p className="mt-2">{form.skills || "Add your skills."}</p>
          <h3 className="mt-7 font-bold uppercase">Projects / About Me</h3>
          <p className="mt-2 whitespace-pre-wrap">{form.summary || "Add your projects and experience."}</p>
        </section>
      </div>
      <style jsx global>{`@media print { body { background: white !important; } body * { visibility: hidden; } section, section * { visibility: visible; } section { position: absolute; left: 0; top: 0; width: 100%; border: 0; } }`}</style>
    </main>
  );
}
