"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const DEFAULT_WORDS = ["Resume", "Portfolio", "Interview", "Career"];

export default function MorphingWord({
  words = DEFAULT_WORDS,
  intervalMs = 3000,
  className = "",
}) {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!words || words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [words, intervalMs]);

  const currentWord = words[index] ?? words[0];

  return (
    <span
      className={`relative inline-grid align-baseline text-center whitespace-nowrap ${className}`}
    >
      {/* Reserve exact width/height of the widest word so layout never jumps */}
      {words.map((word) => (
        <span
          key={`measure-${word}`}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 select-none"
        >
          {word}
        </span>
      ))}

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentWord}
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: 12, filter: "blur(10px)" }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: -12, filter: "blur(10px)" }
          }
          transition={{ duration: prefersReduced ? 0.2 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 bg-gradient-to-r from-[#FFFFFF] via-[#D4D4D8] to-[#FFFFFF] bg-clip-text text-transparent"
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
