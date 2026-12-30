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
      "Ask career questions, upload your resume (PDF, DOCX, TXT, or image), and get practical guidance tailored for Indian freshers.",
    tag: "Live Now",
  },
  {
    icon: FileText,
    title: "Resume Builder & ATS",
    description:
      "Build a clean, ATS-friendly fresher resume step by step with live preview, template switching, and keyword readiness checks.",
    tag: "Live Now",
  },
  {
    icon: Briefcase,
    title: "Fresher Job Finder",
    description:
      "Search entry-level roles and internships by city, work mode, and skills—designed around genuine fresher hiring.",
    tag: "Live Now",
  },
  {
    icon: Mic,
    title: "Interview Preparation",
    description:
      "Practice HR, technical, and project-discussion rounds with structured answer frameworks and a live interview UI preview.",
    tag: "Live Now",
  },
  {
    icon: Globe,
    title: "AI Career Profile & Roles",
    description:
      "Upload your resume to auto-fill your career profile and receive tailored fresher role recommendations.",
    tag: "Live Now",
  },
  {
    icon: Target,
    title: "Skill Gap Analyzer",
    description:
      "Compare your current skillset against target fresher job roles and get a focused learning roadmap for missing skills.",
    tag: "Preview",
  },
];

const steps = [
  {
    step: "01",
    title: "Create Your Profile & Resume",
    description:
      "Enter your education, projects, and skills—or upload an existing resume to get structured feedback.",
  },
  {
    step: "02",
    title: "Discover & Filter Opportunities",
    description:
      "Explore fresher-friendly roles and internships across Bengaluru, Pune, Hyderabad, Delhi NCR, and remote teams.",
  },
  {
    step: "03",
    title: "Prepare With AI Guidance",
    description:
      "Practice HR and technical interview questions, close skill gaps, and refine your applications before applying.",
  },
];

const benefits = [
  {
    icon: GraduationCap,
    title: "Built Specifically for Indian Freshers",
    description:
      "Tailored for final-year students, recent graduates, and off-campus job seekers navigating entry-level hiring in India.",
  },
  {
    icon: ShieldCheck,
    title: "No Fake Promises or Inflated Claims",
    description:
      "We focus on honest preparation, ATS-ready resumes, and real skill building—never fabricated job guarantees.",
  },
  {
    icon: TrendingUp,
    title: "All-in-One Career Workspace",
    description:
      "Keep your resume, interview prep, job search, and AI career conversations organized in one distraction-free dashboard.",
  },
  {
    icon: Layers,
    title: "Free to Start",
    description:
      "Access core career tools, resume building, and AI career chat for free as you prepare for your first role.",
  },
];

const faqs = [
  {
    q: "Is FreshAI free for students and freshers?",
    a: "Yes. FreshAI is free to use initially so college students and recent graduates can build resumes, practice interviews, and use the AI career assistant without barriers.",
  },
  {
    q: "What can I ask the FreshAI Career Chat?",
    a: "FreshAI is focused strictly on career topics: resume reviews, ATS tips, interview preparation, fresher job roadmaps, coding interview prep, aptitude, and internship guidance.",
  },
  {
    q: "Can I upload my existing resume for feedback?",
    a: "Yes. In the AI Career Chat, you can attach PDF, DOCX, TXT, or image files and ask FreshAI to review your resume or suggest improvements.",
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
    <div id="home" className="min-h-screen bg-[#07111F] text-[#F8FAFC]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#07111F]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#22D3EE]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#101F33] hover:text-[#22D3EE]"
            >
              Login
            </Link>
            <Link
              href={getStartedHref}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-4 py-2 text-sm font-semibold text-[#07111F] shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-[#0B1728] p-2 text-[#94A3B8] hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800 bg-[#0B1728] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#94A3B8] hover:bg-[#101F33] hover:text-[#22D3EE]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-800 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-center text-sm font-medium text-[#F8FAFC]"
                >
                  Login
                </Link>
                <Link
                  href={getStartedHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-4 py-2.5 text-center text-sm font-semibold text-[#07111F]"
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
        <div className="bg-grid-pattern absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Indian Freshers &amp; College Students
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
              Your Career Starts With{" "}
              <span className="bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] bg-clip-text text-transparent">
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-7 py-3.5 text-base font-semibold text-[#07111F] shadow-xl shadow-cyan-500/20 transition-all hover:brightness-110 sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#0B1728] px-7 py-3.5 text-base font-semibold text-[#F8FAFC] transition-colors hover:border-cyan-400/50 hover:text-[#22D3EE] sm:w-auto"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mx-auto mt-16 max-w-5xl">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1728] shadow-2xl shadow-cyan-950/30">
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#101F33] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-slate-600" />
                  <span className="h-3 w-3 rounded-full bg-slate-600" />
                  <span className="h-3 w-3 rounded-full bg-slate-600" />
                </div>
                <span className="text-xs font-medium text-[#94A3B8]">
                  FreshAI Student Workspace
                </span>
                <span className="rounded-full bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium text-[#22D3EE]">
                  Preview
                </span>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-12">
                <div className="hidden space-y-2 rounded-xl border border-slate-800/80 bg-[#07111F] p-3 md:col-span-3 md:block">
                  {[
                    "Dashboard",
                    "AI Career Chat",
                    "Find Jobs",
                    "Resume Builder",
                    "AI Live Interview",
                    "Skill Gap Analyzer",
                  ].map((label, idx) => (
                    <div
                      key={label}
                      className={`rounded-lg px-3 py-2 text-xs font-medium ${
                        idx === 0
                          ? "bg-cyan-400/15 text-[#22D3EE]"
                          : "text-[#94A3B8]"
                      }`}
                    >
                      {label}
                    </div>
                  ))}
                </div>

                <div className="space-y-4 md:col-span-9">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                      <p className="text-xs text-[#94A3B8]">Resume Readiness</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">ATS Ready</p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800">
                        <div className="h-1.5 w-3/4 rounded-full bg-[#22D3EE]" />
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                      <p className="text-xs text-[#94A3B8]">Interview Prep</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">5 Rounds</p>
                      <p className="mt-1 text-[11px] text-[#22D3EE]">HR &amp; Technical</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#101F33] p-4">
                      <p className="text-xs text-[#94A3B8]">AI Career Chat</p>
                      <p className="mt-1 text-xl font-bold text-[#F8FAFC]">24/7 Assistant</p>
                      <p className="mt-1 text-[11px] text-[#94A3B8]">Resume &amp; Role Advice</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#07111F] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
                      <Bot className="h-4 w-4" />
                      FreshAI Career Assistant
                    </div>
                    <p className="mt-2 text-sm text-[#94A3B8]">
                      &ldquo;Upload your resume or tell me your target role—let&apos;s tailor your
                      projects and prepare for your upcoming interviews.&rdquo;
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
          <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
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
              <div
                key={feat.title}
                className="group rounded-2xl border border-slate-800/90 bg-[#101F33] p-6 transition-all hover:border-cyan-400/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-[#22D3EE]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700 bg-[#0B1728] px-2.5 py-0.5 text-[11px] font-medium text-[#94A3B8]">
                    {feat.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[#F8FAFC]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-800/70 bg-[#0B1728]/70 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              How FreshAI Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Three Simple Steps to Prepare
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-[#101F33] p-6"
              >
                <span className="font-mono text-sm font-bold text-[#22D3EE]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-[#F8FAFC]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits / About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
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
                <div
                  key={b.title}
                  className="rounded-2xl border border-slate-800 bg-[#101F33] p-5"
                >
                  <Icon className="h-5 w-5 text-[#22D3EE]" />
                  <h3 className="mt-3 text-base font-semibold text-[#F8FAFC]">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                    {b.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-800/70 bg-[#0B1728]/60 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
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
                  className="overflow-hidden rounded-xl border border-slate-800 bg-[#101F33]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#F8FAFC] sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform ${
                        isOpen ? "rotate-180 text-[#22D3EE]" : ""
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

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#07111F] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo href="/" size="sm" showTagline />
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#94A3B8]">
            <Link href="#features" className="hover:text-[#22D3EE]">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-[#22D3EE]">
              How It Works
            </Link>
            <Link href="/dashboard/job-recommendations" className="hover:text-[#22D3EE]">
              Jobs
            </Link>
            <Link href="/login" className="hover:text-[#22D3EE]">
              Login
            </Link>
            <Link href="/register" className="hover:text-[#22D3EE]">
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
