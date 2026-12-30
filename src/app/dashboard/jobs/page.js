"use client";

import { useState } from "react";
import Link from "next/link";

export default function JobsPage() {
  const [role, setRole] = useState("Fresher Software Developer");
  const [location, setLocation] = useState("India");

  function searchJobs(e) {
    e.preventDefault();
    const query = `${role} fresher jobs ${location}`;
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const categories = [
    "Software Developer", "Frontend Developer",
    "Backend Developer", "Data Analyst",
    "Java Developer", "Python Developer",
    "UI UX Designer", "Digital Marketing"
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <Link href="/dashboard" className="text-cyan-400">← Back to Dashboard</Link>
      <h1 className="mt-6 text-3xl font-bold">Fresher Job Finder</h1>
      <p className="mt-2 text-slate-400">Find opportunities for your first job.</p>

      <form onSubmit={searchJobs}
        className="mt-8 max-w-2xl space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <label className="block">Job Role</label>
        <input value={role} onChange={e => setRole(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
        <label className="block">Location</label>
        <input value={location} onChange={e => setLocation(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
        <button className="w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950">
          Search Jobs →
        </button>
      </form>

      <h2 className="mt-10 text-xl font-bold">Popular Fresher Job Roles</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map(item => (
          <button key={item} onClick={() => setRole(item)}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left hover:border-cyan-400">
            <span className="font-semibold text-cyan-400">{item}</span>
            <p className="mt-2 text-sm text-slate-400">Select this job role</p>
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Job results open in Google Jobs. Check each employer's official application page before applying.
      </p>
    </main>
  );
}
