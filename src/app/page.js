
"use client";

export default function Home() {
  const questions = [
    ["📄", "Resume Builder", "Create a professional resume."],
    ["💼", "Job Finder", "Discover fresher opportunities."],
    ["🎤", "AI Interviews", "Practice real interview questions."],
    ["🤖", "AI Career Chat", "Ask career-related questions."],
    ["📊", "Resume Analysis", "Improve your ATS readiness."],
    ["🎓", "Skill Development", "Learn skills employers need."]
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <nav className="flex items-center justify-between px-6 py-5 md:px-16">
        <h1 className="text-2xl font-bold text-cyan-400">
          Fresh<span className="text-white">AI</span>
        </h1>

        <a
          href="/dashboard"
          className="rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-slate-950"
        >
          Get Started
        </a>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-24 text-center">

        <p className="mb-5 text-cyan-400">
          YOUR CAREER JOURNEY STARTS HERE
        </p>

        <h2 className="text-4xl font-extrabold leading-tight md:text-6xl">
          Your AI Career Partner.
          <br />
          <span className="text-cyan-400">
            Your Future Starts Today.
          </span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-lg text-slate-400">
          Build your resume, discover fresher jobs,
          practice interviews and become job-ready
          with Fresh AI.
        </p>

        <a
          href="/dashboard"
          className="mt-9 inline-block rounded-xl bg-cyan-500 px-8 py-4 font-bold text-slate-950"
        >
          Start Your Career →
        </a>

      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-6 pb-20 md:grid-cols-3">

        {questions.map(([icon, title, description]) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-7"
          >
            <div className="text-4xl">{icon}</div>

            <h3 className="mt-4 text-xl font-bold">
              {title}
            </h3>

            <p className="mt-2 text-slate-400">
              {description}
            </p>
          </div>
        ))}

      </section>

      <footer className="border-t border-slate-800 p-6 text-center text-slate-500">
        © 2026 Fresh AI. Your career, our mission.
      </footer>

    </main>
  );
}
