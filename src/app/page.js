"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Menu,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import InteractiveFreshAITypography from "@/components/InteractiveFreshAITypography";
import TiltCard from "@/components/ui/TiltCard";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Jobs", href: "/dashboard/job-recommendations" },
  { label: "About", href: "#about" },
];

const features = [
  {
    icon: Bot,
    title: "AI Career Chat",
    description:
      "Ask career questions, upload your PDF/DOCX resume, analyze GitHub or portfolio links, and get practical guidance.",
    tag: "Live",
  },
  {
    icon: FileText,
    title: "Resume Builder & ATS",
    description:
      "Build a clean, ATS-friendly fresher resume step by step with live preview, A4 PDF export, and weighted ATS analysis.",
    tag: "Live",
  },
  {
    icon: Briefcase,
    title: "Job Recommendations",
    description:
      "Browse verified remote openings, save opportunities, and track your job applications from one workspace.",
    tag: "Live",
  },
  {
    icon: Mic,
    title: "AI Live Interview",
    description:
      "Practice HR, technical, and behavioral rounds with voice recognition, spoken follow-ups, and detailed evaluation reports.",
    tag: "Live",
  },
  {
    icon: Globe,
    title: "AI Career Profile",
    description:
      "Upload your resume to auto-extract education, skills, and projects, then generate tailored role recommendations.",
    tag: "Live",
  },
  {
    icon: Target,
    title: "Skill Gap Analyzer",
    description:
      "Compare your resume against 50+ predefined or custom career roles and get a focused learning roadmap.",
    tag: "Live",
  },
];

const steps = [
  {
    step: "01",
    title: "Create Your Profile & Resume",
    description:
      "Upload an existing resume or build one step-by-step to structure your education, projects, and technical skills.",
  },
  {
    step: "02",
    title: "Analyze Gaps & Discover Roles",
    description:
      "Run weighted ATS checks, compare your skills against target roles, and explore verified job recommendations.",
  },
  {
    step: "03",
    title: "Practice With AI Interviewer",
    description:
      "Rehearse real-time voice interviews, get immediate feedback on your answers, and review detailed scoring.",
  },
];

const benefits = [
  {
    icon: GraduationCap,
    title: "Built Specifically for Indian Freshers",
    description:
      "Tailored for final-year students, recent graduates, and off-campus job seekers navigating entry-level hiring.",
  },
  {
    icon: ShieldCheck,
    title: "Honest, Evidence-Based Analysis",
    description:
      "We focus on real skills, transparent ATS weights, and constructive feedback—never fabricated job guarantees.",
  },
  {
    icon: TrendingUp,
    title: "Unified Career Intelligence",
    description:
      "Keep your resume, ATS reports, interview practice, job tracker, and AI career chat in one cohesive workspace.",
  },
  {
    icon: Layers,
    title: "Free to Start",
    description:
      "Access core resume building, ATS analysis, interview practice, and AI career chat for free.",
  },
];

const faqs = [
  {
    q: "Is FreshAI free for students and freshers?",
    a: "Yes. FreshAI is free to use initially so college students and recent graduates can build resumes, practice interviews, and use the AI career assistant without barriers.",
  },
  {
    q: "What can I ask the FreshAI Career Chat?",
    a: "FreshAI is focused strictly on career topics: resume reviews, ATS tips, interview preparation, fresher job roadmaps, coding interview prep, and FreshAI feature guidance.",
  },
  {
    q: "Can I upload my existing resume for feedback?",
    a: "Yes. You can upload PDF, DOCX, DOC, TXT, or image resumes in AI Career Chat, ATS Resume Analyzer, Skill Gap Analyzer, and My Career Profile.",
  },
  {
    q: "Does FreshAI guarantee job placement?",
    a: "No platform can ethically guarantee a job. FreshAI equips you with better resumes, structured interview practice, and clearer career direction so you can apply with confidence.",
  },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [getStartedHref, setGetStartedHref] = useState("/login");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.authenticated) {
          setGetStartedHref("/dashboard");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div id="home" className="min-h-screen bg-[#050811] text-[#F8FAFC]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-[#050811]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
            >
              Login
            </Link>
            <Link
              href={getStartedHref}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_20px_-4px_rgba(59,130,246,0.5)] transition-all hover:brightness-110"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-[#0D1322] p-2 text-[#94A3B8] hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800/80 bg-[#090E1B] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-[#94A3B8] hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-800 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-center text-sm font-medium text-[#F8FAFC]"
                >
                  Login
                </Link>
                <Link
                  href={getStartedHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/60">
        <div className="bg-grid-pattern absolute inset-0 opacity-60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#3B82F6]/15 via-[#8B5CF6]/15 to-[#22D3EE]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#93C5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
              AI Career Intelligence for Indian Freshers
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
              Your Career Starts With{" "}
              <span className="bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#22D3EE] bg-clip-text text-transparent">
                FreshAI
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              Build your resume, discover genuine job opportunities, prepare for interviews and
              become job-ready with your personal AI career assistant.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href={getStartedHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-7 py-3.5 text-base font-semibold text-white shadow-[0_12px_32px_-8px_rgba(59,130,246,0.55)] transition-all hover:brightness-110 sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0D1322]/90 px-7 py-3.5 text-base font-semibold text-[#F8FAFC] transition-colors hover:border-[#3B82F6]/50 hover:text-white sm:w-auto"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mx-auto mt-16 max-w-5xl">
            <div className="surface-card overflow-hidden rounded-2xl border border-slate-800/80 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#090E1B] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="font-mono text-[11px] text-[#94A3B8]">
                  freshai.app/dashboard
                </span>
                <span className="rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#93C5FD]">
                  Workspace
                </span>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-12">
                <div className="hidden space-y-1.5 rounded-xl border border-slate-800/70 bg-[#050811] p-3 md:col-span-3 md:block">
                  {[
                    "Overview",
                    "AI Career Chat",
                    "AI Interview Practice",
                    "ATS Resume Analysis",
                    "Skill Gap Analyzer",
                    "Job Recommendations",
                  ].map((label, idx) => (
                    <div
                      key={label}
                      className={`rounded-lg px-3 py-2 text-xs font-medium ${
                        idx === 0
                          ? "border border-[#3B82F6]/30 bg-[#3B82F6]/15 text-white"
                          : "text-[#94A3B8]"
                      }`}
                    >
                      {label}
                    </div>
                  ))}
                </div>

                <div className="space-y-4 md:col-span-9">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800/80 bg-[#090E1B] p-4">
                      <p className="text-xs text-[#94A3B8]">ATS Analyzer</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">Weighted Score</p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800">
                        <div className="h-1.5 w-4/5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE]" />
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800/80 bg-[#090E1B] p-4">
                      <p className="text-xs text-[#94A3B8]">AI Live Interview</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">Voice + Scoring</p>
                      <p className="mt-1 text-[11px] text-[#22D3EE]">5 Structured Rounds</p>
                    </div>
                    <div className="rounded-xl border border-slate-800/80 bg-[#090E1B] p-4">
                      <p className="text-xs text-[#94A3B8]">Skill Gap Engine</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">50+ Roles</p>
                      <p className="mt-1 text-[11px] text-[#A78BFA]">Custom Role Support</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800/80 bg-[#050811] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
                      <Bot className="h-4 w-4" />
                      FreshAI Career Assistant
                    </div>
                    <p className="mt-2 text-sm text-[#94A3B8]">
                      &ldquo;Upload your PDF resume or share your GitHub profile—I&apos;ll analyze
                      your strengths, close skill gaps, and match you with relevant roles.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
            Platform Features
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need to Become Job-Ready
          </h2>
          <p className="mt-3 text-[#94A3B8]">
            Focused tools designed to help Indian college students and freshers move from
            campus to their first offer.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <TiltCard key={feat.title} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 text-[#3B82F6]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700/80 bg-[#050811] px-2.5 py-0.5 text-[11px] font-medium text-[#22D3EE]">
                    {feat.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#F8FAFC]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {feat.description}
                </p>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-800/70 bg-[#090E1B]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
              How FreshAI Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Three Simple Steps to Prepare
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <TiltCard key={item.step} className="p-6">
                <span className="font-mono text-xs font-bold text-[#22D3EE]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-[#F8FAFC]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {item.description}
                </p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits / About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
              Why FreshAI
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Career Preparation Without the Noise
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              Freshers often struggle with generic advice, unformatted resumes, and scattered
              job portals. FreshAI brings structured preparation into one clear workspace.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-[#22D3EE]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Free access to core resume, interview, and AI chat tools</span>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <TiltCard key={b.title} className="p-5">
                  <Icon className="h-5 w-5 text-[#3B82F6]" />
                  <h3 className="mt-3 text-base font-semibold text-[#F8FAFC]">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                    {b.description}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-800/70 bg-[#090E1B]/50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="surface-card overflow-hidden rounded-xl"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#F8FAFC] sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform ${
                        isOpen ? "rotate-180 text-[#3B82F6]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-sm leading-relaxed text-[#94A3B8]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive FreshAI Typography */}
      <InteractiveFreshAITypography />

      {/* Footer */}
      <footer className="border-t border-slate-800/70 bg-[#050811] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo href="/" size="sm" showTagline />
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#94A3B8]">
            <Link href="#features" className="hover:text-[#F8FAFC]">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-[#F8FAFC]">
              How It Works
            </Link>
            <Link href="/dashboard/job-recommendations" className="hover:text-[#F8FAFC]">
              Jobs
            </Link>
            <Link href="/login" className="hover:text-[#F8FAFC]">
              Login
            </Link>
            <Link href="/register" className="hover:text-[#F8FAFC]">
              Register
            </Link>
          </div>
          <p className="text-xs text-[#94A3B8]">
            © 2026 FreshAI. Built for Indian freshers.
          </p>
        </div>
      </footer>
    </div>
  );
}
