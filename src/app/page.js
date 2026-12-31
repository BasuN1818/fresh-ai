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
import { motion, useReducedMotion } from "motion/react";
import BrandLogo from "@/components/BrandLogo";
import IntroSplash from "@/components/IntroSplash";
import GravityStarsBackground from "@/components/animate-ui/GravityStarsBackground";
import InteractiveFreshAITypography from "@/components/InteractiveFreshAITypography";
import MorphingWord from "@/components/ui/MorphingWord";
import { FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/MotionPrimitives";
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
  const prefersReduced = useReducedMotion();

  const heroItem = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(8px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
        };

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
    <div id="home" className="min-h-screen bg-[#000000] text-[#FFFFFF]">
      {/* Intro Splash (first visit per session, skippable) */}
      <IntroSplash />

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#252525]/70 bg-[#000000]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#FFFFFF]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-[#FFFFFF]"
            >
              Login
            </Link>
            <Link
              href={getStartedHref}
              className="inline-flex items-center gap-2 rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_20px_-4px_rgba(255,255,255,0.5)] transition-all hover:brightness-110"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-[#252525] bg-[#0D0D0D] p-2 text-[#A1A1AA] hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#252525]/80 bg-[#080808] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[#252525] pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#252525] px-4 py-2.5 text-center text-sm font-medium text-[#FFFFFF]"
                >
                  Login
                </Link>
                <Link
                  href={getStartedHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl btn-silver-sweep border border-[#333333] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#252525]/60">
        {/* Animate UI Gravity Stars Background (behind content, non-blocking) */}
        <GravityStarsBackground
          starsCount={85}
          starsSize={2}
          starsOpacity={0.7}
          glowIntensity={14}
          glowAnimation="ease"
          movementSpeed={0.28}
          mouseInfluence={130}
          mouseGravity="attract"
          gravityStrength={70}
          className="z-0"
        />
        <div className="bg-grid-pattern pointer-events-none absolute inset-0 z-0 opacity-35" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 z-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FFFFFF]/10 via-[#A1A1AA]/8 to-[#FFFFFF]/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              {...heroItem(0.05)}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 bg-[#FFFFFF]/8 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#E4E4E7] backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FFFFFF]" />
              AI Career Intelligence for Indian Freshers
            </motion.div>

            <motion.h1
              {...heroItem(0.18)}
              className="text-4xl font-extrabold tracking-tight text-[#FFFFFF] sm:text-5xl lg:text-6xl"
            >
              Upgrade Your{" "}
              <MorphingWord words={["Resume", "Portfolio", "Interview", "Career"]} />
              <span className="mt-1 block text-[#D4D4D8]">With FreshAI</span>
            </motion.h1>

            <motion.p
              {...heroItem(0.32)}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg"
            >
              Build your resume, discover genuine job opportunities, prepare for interviews and
              become job-ready with your personal AI career assistant.
            </motion.p>

            <motion.div
              {...heroItem(0.46)}
              className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <Link
                href={getStartedHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl btn-silver-sweep border border-[#333333] px-7 py-3.5 text-base font-semibold text-white shadow-[0_12px_32px_-8px_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-10px_rgba(255,255,255,0.3)] hover:brightness-110 active:translate-y-0 active:scale-[0.97] sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#252525]/80 bg-[#0D0D0D]/90 px-7 py-3.5 text-base font-semibold text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFFFFF]/45 hover:bg-[#141414] hover:shadow-[0_12px_28px_-10px_rgba(255,255,255,0.16)] active:translate-y-0 active:scale-[0.97] sm:w-auto"
              >
                Explore Features
              </a>
            </motion.div>
          </div>

          {/* Dashboard Preview */}
          <FadeInView delay={0.1} y={28} className="mx-auto mt-16 max-w-5xl">
            <div className="surface-card surface-card-hover overflow-hidden rounded-2xl border border-[#252525]/80 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-[#252525]/80 bg-[#080808] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                </div>
                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  freshai.app/dashboard
                </span>
                <span className="rounded-full border border-[#FFFFFF]/30 bg-[#FFFFFF]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7]">
                  Workspace
                </span>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-12">
                <div className="hidden space-y-1.5 rounded-xl border border-[#252525]/70 bg-[#000000] p-3 md:col-span-3 md:block">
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
                          ? "border border-[#FFFFFF]/30 bg-[#FFFFFF]/15 text-white"
                          : "text-[#A1A1AA]"
                      }`}
                    >
                      {label}
                    </div>
                  ))}
                </div>

                <div className="space-y-4 md:col-span-9">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#252525]/80 bg-[#080808] p-4">
                      <p className="text-xs text-[#A1A1AA]">ATS Analyzer</p>
                      <p className="mt-1 text-xl font-bold text-[#FFFFFF]">Weighted Score</p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[#141414]">
                        <div className="h-1.5 w-4/5 rounded-full bg-gradient-to-r from-[#FFFFFF] to-[#FFFFFF]" />
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#252525]/80 bg-[#080808] p-4">
                      <p className="text-xs text-[#A1A1AA]">AI Live Interview</p>
                      <p className="mt-1 text-xl font-bold text-[#FFFFFF]">Voice + Scoring</p>
                      <p className="mt-1 text-[11px] text-[#FFFFFF]">5 Structured Rounds</p>
                    </div>
                    <div className="rounded-xl border border-[#252525]/80 bg-[#080808] p-4">
                      <p className="text-xs text-[#A1A1AA]">Skill Gap Engine</p>
                      <p className="mt-1 text-xl font-bold text-[#FFFFFF]">50+ Roles</p>
                      <p className="mt-1 text-[11px] text-[#D4D4D8]">Custom Role Support</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#252525]/80 bg-[#000000] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#FFFFFF]">
                      <Bot className="h-4 w-4" />
                      FreshAI Career Assistant
                    </div>
                    <p className="mt-2 text-sm text-[#A1A1AA]">
                      &ldquo;Upload your PDF resume or share your GitHub profile—I&apos;ll analyze
                      your strengths, close skill gaps, and match you with relevant roles.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </FadeInView>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#FFFFFF]">
            Platform Features
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need to Become Job-Ready
          </h2>
          <p className="mt-3 text-[#A1A1AA]">
            Focused tools designed to help Indian college students and freshers move from
            campus to their first offer.
          </p>
        </FadeInView>

        <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <StaggerItem key={feat.title} className="h-full">
                <TiltCard className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 text-[#FFFFFF]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[#252525]/80 bg-[#000000] px-2.5 py-0.5 text-[11px] font-medium text-[#FFFFFF]">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#FFFFFF]">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {feat.description}
                  </p>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-[#252525]/70 bg-[#080808]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInView className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A1A1AA]">
              How FreshAI Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Three Simple Steps to Prepare
            </h2>
          </FadeInView>

          <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-3" stagger={0.09}>
            {steps.map((item) => (
              <StaggerItem key={item.step} className="h-full">
                <TiltCard className="h-full p-6">
                  <span className="font-mono text-xs font-bold text-[#FFFFFF]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold text-[#FFFFFF]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Benefits / About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <FadeInView className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FFFFFF]">
              Why FreshAI
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Career Preparation Without the Noise
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Freshers often struggle with generic advice, unformatted resumes, and scattered
              job portals. FreshAI brings structured preparation into one clear workspace.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-[#FFFFFF]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Free access to core resume, interview, and AI chat tools</span>
            </div>
          </FadeInView>

          <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:col-span-7" stagger={0.07}>
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <StaggerItem key={b.title} className="h-full">
                  <TiltCard className="h-full p-5">
                    <Icon className="h-5 w-5 text-[#FFFFFF]" />
                    <h3 className="mt-3 text-base font-semibold text-[#FFFFFF]">{b.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
                      {b.description}
                    </p>
                  </TiltCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#252525]/70 bg-[#080808]/50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <FadeInView className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A1A1AA]">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Frequently Asked Questions
            </h2>
          </FadeInView>

          <StaggerContainer className="mt-10 space-y-3" stagger={0.06}>
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <StaggerItem key={item.q}>
                  <div className="surface-card surface-card-hover overflow-hidden rounded-xl">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#FFFFFF] sm:text-base"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform ${
                          isOpen ? "rotate-180 text-[#FFFFFF]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#252525]/80 px-5 py-4 text-sm leading-relaxed text-[#A1A1AA]">
                        {item.a}
                      </div>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* Interactive FreshAI Typography */}
      <InteractiveFreshAITypography />

      {/* Footer */}
      <footer className="border-t border-[#252525]/70 bg-[#000000] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo href="/" size="sm" showTagline />
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#A1A1AA]">
            <Link href="#features" className="hover:text-[#FFFFFF]">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-[#FFFFFF]">
              How It Works
            </Link>
            <Link href="/dashboard/job-recommendations" className="hover:text-[#FFFFFF]">
              Jobs
            </Link>
            <Link href="/login" className="hover:text-[#FFFFFF]">
              Login
            </Link>
            <Link href="/register" className="hover:text-[#FFFFFF]">
              Register
            </Link>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            © 2026 FreshAI. Built for Indian freshers.
          </p>
        </div>
      </footer>
    </div>
  );
}
