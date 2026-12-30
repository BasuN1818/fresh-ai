"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-white sm:px-6">

      {/* Animated background */}
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />
      <div className="login-grid" />

      <div className="login-layout relative z-10 grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">

        {/* Branding section */}
        <section className="login-intro hidden lg:block">
          <div className="mb-8 flex items-center gap-4">
            <div className="login-brand-icon flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-black">
              F
            </div>

            <div>
              <h1 className="text-3xl font-black tracking-tight">
                Fresh <span className="text-cyan-300">AI</span>
              </h1>
              <p className="text-sm text-slate-400">
                Your intelligent career companion
              </p>
            </div>
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
            AI-powered career platform
          </div>

          <h2 className="max-w-xl text-5xl font-black leading-tight tracking-tight xl:text-6xl">
            Build your future.
            <span className="login-gradient-text block">
              Start with Fresh AI.
            </span>
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            Prepare for interviews, create professional resumes and discover
            opportunities with your personal AI career assistant.
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {[
              ["01", "Resume"],
              ["02", "Jobs"],
              ["03", "Interviews"],
            ].map(([number, label]) => (
              <div
                key={number}
                className="login-feature rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <p className="text-xs font-bold text-cyan-300">{number}</p>
                <p className="mt-2 text-sm font-semibold text-slate-200">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Login card */}
        <section className="login-card mx-auto w-full max-w-md rounded-3xl p-6 sm:p-9">

          <div className="mb-8 text-center lg:hidden">
            <div className="login-brand-icon mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-black">
              F
            </div>
            <h1 className="text-3xl font-black">
              Fresh <span className="text-cyan-300">AI</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Your intelligent career companion
            </p>
          </div>

          <div className="mb-8">
            <div className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
              ✦ Welcome back
            </div>

            <h2 className="text-3xl font-bold tracking-tight">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Continue your career journey with Fresh AI.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Email address
            </label>

            <div className="login-input-wrap mb-5 flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-950/70 px-4">
              <span className="text-lg text-cyan-300">✉</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-300">
                Password
              </label>
            </div>

            <div className="login-input-wrap flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-950/70 px-4">
              <span className="text-lg text-cyan-300">♙</span>
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="shrink-0 text-xs font-semibold text-cyan-300 hover:text-white"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="login-submit mt-7 flex w-full items-center justify-center gap-3 rounded-xl py-4 font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to Fresh AI
                  <span className="text-lg">→</span>
                </>
              )}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-700/70" />
            <span className="text-xs text-slate-500">NEW TO FRESH AI?</span>
            <div className="h-px flex-1 bg-slate-700/70" />
          </div>

          <p className="text-center text-sm text-slate-400">
            Don't have an account?{" "}
            <a
              href="/register"
              className="font-bold text-cyan-300 transition hover:text-white"
            >
              Create account →
            </a>
          </p>

          <p className="mt-8 text-center text-xs text-slate-500">
            © 2026 Fresh AI · Your career starts here.
          </p>
        </section>
      </div>
    </main>
  );
}
