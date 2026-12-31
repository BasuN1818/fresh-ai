"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRedirectResult, signInWithPopup, signInWithRedirect } from "firebase/auth";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import {
  getFirebaseClientAuth,
  googleProvider,
  isFirebaseClientConfigured,
} from "@/lib/firebaseClient";
import { safeFetchJson } from "@/lib/safeFetchJson";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  async function completeGoogleBackendLogin(user) {
    const idToken = await user.getIdToken();
    await safeFetchJson("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    router.push("/dashboard");
    router.refresh();
  }

  useEffect(() => {
    if (!isFirebaseClientConfigured()) return;
    let active = true;
    const auth = getFirebaseClientAuth();
    getRedirectResult(auth)
      .then(async (result) => {
        if (active && result?.user) {
          setGoogleLoading(true);
          await completeGoogleBackendLogin(result.user);
        }
      })
      .catch((err) => {
        if (active && err?.code) {
          setError(mapFirebaseAuthError(err));
        }
      })
      .finally(() => {
        if (active) setGoogleLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function mapFirebaseAuthError(err) {
    const code = err?.code || "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return "Google sign-in was cancelled.";
    }
    if (code === "auth/unauthorized-domain") {
      return "This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.";
    }
    if (code === "auth/network-request-failed") {
      return "Network error during Google sign-in. Please check your connection.";
    }
    return err?.message || "Google sign-in failed. Please try again.";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading || googleLoading) return;
    setError("");
    setInfo("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    try {
      await safeFetchJson("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    if (loading || googleLoading) return;
    setError("");
    setInfo("");

    if (!isFirebaseClientConfigured()) {
      setError(
        "Google Sign-In is not configured yet. Please set NEXT_PUBLIC_FIREBASE_API_KEY in your environment variables."
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const auth = getFirebaseClientAuth();
      const result = await signInWithPopup(auth, googleProvider);
      await completeGoogleBackendLogin(result.user);
    } catch (err) {
      if (err?.code === "auth/popup-blocked") {
        const auth = getFirebaseClientAuth();
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      setError(mapFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  }

  function handleForgotSubmit(e) {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setError("Please enter your email address for password reset.");
      return;
    }
    setShowForgot(false);
    setError("");
    setInfo(
      `Password reset via email (${forgotEmail.trim()}) will be activated with Firebase Authentication in the next phase.`
    );
    setForgotEmail("");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#050811] px-4 py-12 text-[#F8FAFC] sm:px-6">
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-45" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#3B82F6]/15 to-[#8B5CF6]/15 blur-3xl"
      />

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Left Branding */}
        <section className="hidden space-y-6 lg:col-span-6 lg:block">
          <BrandLogo href="/" size="lg" showTagline />
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Welcome back to your{" "}
            <span className="bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#22D3EE] bg-clip-text text-transparent">
              AI Career Workspace
            </span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-[#94A3B8]">
            Continue building your ATS-ready resume, practicing fresher interviews, and
            exploring career opportunities.
          </p>
          <ul className="space-y-3 text-sm text-[#94A3B8]">
            {[
              "Personalized AI Career Chat with PDF/DOCX uploads",
              "Weighted ATS Resume Analyzer & PDF export",
              "Real-time voice AI Interview Practice",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Form Card */}
        <section className="lg:col-span-6">
          <div className="surface-card rounded-2xl p-6 shadow-2xl sm:p-8">
            <div className="mb-6 lg:hidden">
              <BrandLogo href="/" size="md" />
            </div>

            <h2 className="text-2xl font-bold text-[#F8FAFC]">Sign in to FreshAI</h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Enter your credentials to access your student dashboard.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3.5 text-sm text-cyan-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                <span>{info}</span>
              </div>
            )}

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700 bg-[#101F33] px-4 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-cyan-400/50 hover:bg-[#152842] disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#22D3EE]" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
              )}
              {googleLoading ? "Signing in with Google..." : "Continue with Google"}
            </button>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-xs uppercase tracking-wider text-[#94A3B8]">
                or with email
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            {!showForgot ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@college.edu"
                      className="w-full rounded-xl border border-slate-700 bg-[#07111F] py-3 pl-10 pr-4 text-sm text-[#F8FAFC] placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="login-password" className="text-xs font-medium text-[#94A3B8]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgot(true);
                        setError("");
                      }}
                      className="text-xs font-medium text-[#22D3EE] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-700 bg-[#07111F] py-3 pl-10 pr-11 text-sm text-[#F8FAFC] placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-[#94A3B8] hover:text-[#F8FAFC]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.5)] transition-all hover:brightness-110 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                    Enter your registered email
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full rounded-xl border border-slate-700 bg-[#07111F] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="flex-1 rounded-xl border border-slate-700 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-white"
                  >
                    Back to Login
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#22D3EE] py-2.5 text-sm font-semibold text-[#07111F]"
                  >
                    Request Reset
                  </button>
                </div>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-[#94A3B8]">
              New to FreshAI?{" "}
              <Link href="/register" className="font-semibold text-[#22D3EE] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
