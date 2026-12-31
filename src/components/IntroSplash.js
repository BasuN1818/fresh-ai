"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const SESSION_KEY = "freshai_intro_seen";

export default function IntroSplash() {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;

    // Show splash after mount to avoid hydration mismatch
    const showId = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors.
      }
      setVisible(true);
    }, 0);

    const hideId = window.setTimeout(() => {
      setVisible(false);
    }, 2050);

    return () => {
      window.clearTimeout(showId);
      window.clearTimeout(hideId);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = () => dismiss();
    window.addEventListener("keydown", onKeyDown, { once: true });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="freshai-intro-splash"
          role="dialog"
          aria-label="FreshAI intro animation. Click or press any key to skip."
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#000000] px-6 select-none"
        >
          {/* Minimalist FreshAI Orbital Emblem + Wordmark Draw-In */}
          <div className="flex flex-col items-center gap-6">
            <svg
              viewBox="0 0 120 120"
              className="h-20 w-20 sm:h-24 sm:w-24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Outer orbital ring outline draw */}
              <motion.path
                d="M18 76C10 54 28 28 60 20C88 13 108 26 106 46C104 66 80 86 48 94"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.25 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              {/* 4-point spark outline then fill */}
              <motion.path
                d="M60 32L66.5 53.5L88 60L66.5 66.5L60 88L53.5 66.5L32 60L53.5 53.5Z"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fill: "rgba(255,255,255,0)" }}
                animate={{
                  pathLength: 1,
                  fill: ["rgba(255,255,255,0)", "rgba(255,255,255,0)", "rgba(255,255,255,1)"],
                }}
                transition={{
                  pathLength: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                  fill: { duration: 1.45, times: [0, 0.62, 1], ease: "easeOut" },
                }}
              />
              {/* Orbiting dot */}
              <motion.circle
                cx="30"
                cy="91"
                r="4.5"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                initial={{ scale: 0, fill: "rgba(255,255,255,0)" }}
                animate={{
                  scale: 1,
                  fill: ["rgba(255,255,255,0)", "rgba(255,255,255,1)"],
                }}
                transition={{
                  scale: { duration: 0.45, delay: 0.35, ease: [0.22, 1, 0.36, 1] },
                  fill: { duration: 0.5, delay: 0.95, ease: "easeOut" },
                }}
              />
            </svg>

            {/* Wordmark SVG: thin outline draw -> solid white fill */}
            <svg
              viewBox="0 0 360 92"
              className="h-14 w-auto max-w-[80vw] sm:h-20"
              role="img"
              aria-label="FreshAI"
            >
              <motion.text
                x="50%"
                y="68"
                textAnchor="middle"
                fontFamily="var(--font-sans), system-ui, sans-serif"
                fontWeight="800"
                fontSize="72"
                letterSpacing="-2"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                initial={{
                  strokeDasharray: 480,
                  strokeDashoffset: 480,
                  fill: "rgba(255,255,255,0)",
                }}
                animate={{
                  strokeDashoffset: 0,
                  fill: ["rgba(255,255,255,0)", "rgba(255,255,255,0)", "rgba(255,255,255,1)"],
                }}
                transition={{
                  strokeDashoffset: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
                  fill: { duration: 1.45, times: [0, 0.62, 1], ease: "easeOut" },
                }}
              >
                FreshAI
              </motion.text>
            </svg>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.55, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85, ease: "easeOut" }}
              className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#A1A1AA]"
            >
              Click or press any key to skip
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
