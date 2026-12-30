"use client";

import { useState } from "react";

const initialForm = {
  role: "Software Developer",
  location: "India",
  qualification: "",
  graduationYear: "",
  experience: "Fresher",
  skills: "",
  salary: "",
  workMode: "Any",
  jobType: "Full-time"
};

const popularRoles = [
  "Software Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Java Developer",
  "Python Developer",
  "UI UX Designer",
  "Digital Marketing",
  "Cloud Engineer",
  "Cybersecurity Analyst",
  "React Developer"
];

const sampleJobs = [
  {
    company: "Sample Technology Company",
    role: "Junior Software Developer",
    location: "Bengaluru, India",
    type: "Full-time",
    mode: "Hybrid",
    skills: "JavaScript, React, HTML, CSS",
    salary: "Illustrative: ₹3–5 LPA",
    level: "Fresher",
    description: "Sample entry-level opportunity for candidates interested in web development."
  },
  {
    company: "Sample Analytics Company",
    role: "Junior Data Analyst",
    location: "Pune, India",
    type: "Full-time",
    mode: "On-site",
    skills: "Excel, SQL, Python, Power BI",
    salary: "Illustrative: ₹3–4.5 LPA",
    level: "Fresher",
    description: "Sample opportunity to learn data analysis, reporting and dashboard development."
  },
  {
    company: "Sample Digital Studio",
    role: "Frontend Development Intern",
    location: "Remote",
    type: "Internship",
    mode: "Remote",
    skills: "HTML, CSS, JavaScript, React",
    salary: "Illustrative: Stipend varies",
    level: "Internship",
    description: "Sample internship focused on building responsive user interfaces."
  },
  {
    company: "Sample Software Solutions",
    role: "Junior Python Developer",
    location: "Hyderabad, India",
    type: "Full-time",
    mode: "Hybrid",
    skills: "Python, SQL, APIs, Git",
    salary: "Illustrative: ₹3–5 LPA",
    level: "Fresher",
    description: "Sample opportunity for Python learners interested in backend development."
  }
];

export default function JobsPanel() {
  const [form, setForm] = useState(initialForm);
  const [showSamples, setShowSamples] = useState(true);
  const [searched, setSearched] = useState(false);

  function update(e) {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  function buildQuery() {
    return [
      form.role,
      form.location,
      form.qualification,
      form.experience,
      form.skills,
      form.workMode === "Any" ? "" : form.workMode,
      form.jobType,
      "jobs"
    ].filter(Boolean).join(" ");
  }

  function openSearch(url) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function searchJobs(e) {
    e.preventDefault();
    setSearched(true);

    const query = buildQuery();

    openSearch(
      `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`
    );
  }

  function searchOn(site) {
    const query = buildQuery();

    const urls = {
      LinkedIn: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}`,
      Indeed: `https://in.indeed.com/jobs?q=${encodeURIComponent(query)}`,
      Naukri: `https://www.naukri.com/${encodeURIComponent(form.role.toLowerCase().replace(/\s+/g, "-"))}-jobs-in-${encodeURIComponent(form.location.toLowerCase().replace(/\s+/g, "-"))}`,
      Google: `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`
    };

    openSearch(urls[site]);
  }

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400";

  return (
    <div className="p-6 md:p-8">
      <div>
        <span className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Your Career Starts Here
        </span>
        <h1 className="mt-2 text-3xl font-bold">Smart Fresher Job Finder</h1>
        <p className="mt-2 text-slate-400">
          Tell us about yourself to discover more relevant job opportunities.
        </p>
      </div>

      <form
        onSubmit={searchJobs}
        className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-7"
      >
        <h2 className="text-xl font-bold text-cyan-400">
          Candidate Profile
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Complete the details that apply to you. You can leave optional fields blank.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Preferred Job Role *</span>
            <input
              required
              name="role"
              value={form.role}
              onChange={update}
              placeholder="Example: React Developer"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Preferred Location *</span>
            <input
              required
              name="location"
              value={form.location}
              onChange={update}
              placeholder="Example: Bengaluru, India"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Highest Qualification</span>
            <select name="qualification" value={form.qualification} onChange={update} className={inputClass}>
              <option value="">Select qualification</option>
              <option>10th</option>
              <option>12th / PUC</option>
              <option>Diploma</option>
              <option>ITI</option>
              <option>BCA</option>
              <option>BSc</option>
              <option>BE / BTech</option>
              <option>BCom</option>
              <option>BA</option>
              <option>MCA</option>
              <option>MSc</option>
              <option>MBA</option>
              <option>Other</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Graduation Year</span>
            <input
              name="graduationYear"
              value={form.graduationYear}
              onChange={update}
              placeholder="Example: 2026"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Experience</span>
            <select name="experience" value={form.experience} onChange={update} className={inputClass}>
              <option>Fresher</option>
              <option>Internship experience</option>
              <option>Less than 1 year</option>
              <option>1–2 years</option>
              <option>2–3 years</option>
              <option>3+ years</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Expected Salary</span>
            <select name="salary" value={form.salary} onChange={update} className={inputClass}>
              <option value="">Any salary</option>
              <option>₹1–2 LPA</option>
              <option>₹2–3 LPA</option>
              <option>₹3–5 LPA</option>
              <option>₹5–8 LPA</option>
              <option>₹8–12 LPA</option>
              <option>Negotiable</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Preferred Work Mode</span>
            <select name="workMode" value={form.workMode} onChange={update} className={inputClass}>
              <option>Any</option>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Job Type</span>
            <select name="jobType" value={form.jobType} onChange={update} className={inputClass}>
              <option>Full-time</option>
              <option>Internship</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Any job type</option>
            </select>
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm text-slate-300">Your Skills</span>
            <textarea
              name="skills"
              value={form.skills}
              onChange={update}
              rows={3}
              placeholder="Example: HTML, CSS, JavaScript, React, Python, SQL, communication..."
              className={inputClass}
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-7 w-full rounded-xl bg-cyan-500 px-5 py-4 font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          Search Matching Jobs →
        </button>
      </form>

      <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-7">
        <h2 className="text-xl font-bold">Search Real Job Listings</h2>
        <p className="mt-2 text-sm text-slate-400">
          Search external job platforms using your candidate details. These platforms
          provide their own current listings and application processes.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {["Google", "LinkedIn", "Indeed", "Naukri"].map(site => (
            <button
              key={site}
              type="button"
              onClick={() => searchOn(site)}
              className="rounded-xl border border-slate-700 bg-slate-950 p-4 font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-300"
            >
              Search on {site} →
            </button>
          ))}
        </div>

        {searched && (
          <p className="mt-4 text-sm text-green-400">
            Your job search has been opened in a new tab.
          </p>
        )}
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Sample Job Opportunities</h2>
            <p className="mt-1 text-sm text-slate-400">
              Demonstration listings for your Fresh AI project.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSamples(previous => !previous)}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-cyan-400 hover:border-cyan-400"
          >
            {showSamples ? "Hide Samples" : "Show Samples"}
          </button>
        </div>

        {showSamples && (
          <>
            <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-300">
              These are fictional demonstration opportunities, not verified vacancies.
              Do not contact these sample companies or treat the illustrative salaries as offers.
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {sampleJobs.map((job, index) => (
                <article
                  key={index}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-cyan-500/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                        Demonstration listing
                      </span>
                      <h3 className="mt-2 text-lg font-bold">{job.role}</h3>
                      <p className="mt-1 text-sm text-slate-400">{job.company}</p>
                    </div>
                    <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300">
                      {job.level}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-300">
                    {job.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
                    {[job.location, job.type, job.mode].map((tag, tagIndex) => (
                      <span key={`${index}-${tagIndex}`} className="rounded-md bg-slate-800 px-3 py-2">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 text-sm text-slate-400">
                    <strong className="text-slate-200">Skills:</strong> {job.skills}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    <strong className="text-slate-200">Salary:</strong> {job.salary}
                  </p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="mt-8 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5">
        <h3 className="font-bold text-cyan-300">Fresh AI Job Search Tip</h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Keep your resume updated, include relevant project links, customize your
          application for each role and verify the employer before sharing personal
          information or accepting an offer.
        </p>
      </section>
    </div>
  );
}
