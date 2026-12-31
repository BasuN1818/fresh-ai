"use client";

import { useEffect, useRef, useState } from "react";

const LETTERS = ["F", "r", "e", "s", "h", "A", "I"];

export default function InteractiveFreshAITypography() {
  const sectionRef = useRef(null);
  const letterRefs = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const rafRef = useRef(null);

  const [inView, setInView] = useState(false);
  const [letterStyles, setLetterStyles] = useState(() =>
    LETTERS.map(() => ({
      tx: 0,
      ty: 0,
      rx: 0,
      ry: 0,
      scale: 1,
      proximity: 0,
    }))
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => setInView(true));
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) return;

    function updateFrame() {
      const { x: mx, y: my, active } = pointerRef.current;

      setLetterStyles((prev) =>
        prev.map((curr, idx) => {
          const el = letterRefs.current[idx];
          if (!el || !active) {
            return {
              tx: curr.tx * 0.85,
              ty: curr.ty * 0.85,
              rx: curr.rx * 0.85,
              ry: curr.ry * 0.85,
              scale: 1 + (curr.scale - 1) * 0.85,
              proximity: curr.proximity * 0.85,
            };
          }

          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = cx - mx;
          const dy = cy - my;
          const dist = Math.hypot(dx, dy);
          const radius = 240;

          if (dist > radius) {
            return {
              tx: curr.tx * 0.85,
              ty: curr.ty * 0.85,
              rx: curr.rx * 0.85,
              ry: curr.ry * 0.85,
              scale: 1 + (curr.scale - 1) * 0.85,
              proximity: curr.proximity * 0.85,
            };
          }

          const strength = 1 - dist / radius;
          const angle = Math.atan2(dy, dx);
          const targetTx = Math.cos(angle) * strength * 16;
          const targetTy = Math.sin(angle) * strength * 14;
          const targetRx = -(dy / radius) * strength * 18;
          const targetRy = (dx / radius) * strength * 18;
          const targetScale = 1 + strength * 0.14;

          return {
            tx: curr.tx + (targetTx - curr.tx) * 0.2,
            ty: curr.ty + (targetTy - curr.ty) * 0.2,
            rx: curr.rx + (targetRx - curr.rx) * 0.2,
            ry: curr.ry + (targetRy - curr.ry) * 0.2,
            scale: curr.scale + (targetScale - curr.scale) * 0.2,
            proximity: curr.proximity + (strength - curr.proximity) * 0.2,
          };
        })
      );

      rafRef.current = requestAnimationFrame(updateFrame);
    }

    rafRef.current = requestAnimationFrame(updateFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function handleMouseMove(e) {
    pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
  }

  function handleMouseLeave() {
    pointerRef.current = { ...pointerRef.current, active: false };
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Interactive FreshAI Typography"
      className="relative w-full overflow-hidden border-t border-slate-800/70 bg-[#050811] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#3B82F6]/15 via-[#8B5CF6]/15 to-[#22D3EE]/15 blur-3xl"
      />

      <div className="relative z-10 flex w-full flex-col items-center justify-center px-2 text-center">
        <div className="flex w-full select-none items-center justify-center gap-[0.5vw]">
          {LETTERS.map((char, idx) => {
            const st = letterStyles[idx];
            const isAI = idx >= 5;
            const glowAlpha = (0.18 + st.proximity * 0.55).toFixed(2);
            const baseGradient = isAI
              ? "linear-gradient(135deg, #22D3EE 0%, #3B82F6 50%, #8B5CF6 100%)"
              : "linear-gradient(135deg, #F8FAFC 0%, #93C5FD 55%, #A78BFA 100%)";

            return (
              <span
                key={`${char}-${idx}`}
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                style={{
                  transform: `perspective(700px) translate3d(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px, 0) rotateX(${st.rx.toFixed(1)}deg) rotateY(${st.ry.toFixed(1)}deg) scale(${st.scale.toFixed(3)})`,
                  backgroundImage: baseGradient,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  filter: `drop-shadow(0 0 ${Math.round(8 + st.proximity * 22)}px rgba(59, 130, 246, ${glowAlpha}))`,
                  transitionDelay: inView ? `${idx * 45}ms` : "0ms",
                }}
                className={`inline-block text-[20vw] font-black leading-[0.88] tracking-tighter sm:text-[19.5vw] lg:text-[18.5vw] ${
                  inView ? "opacity-100" : "translate-y-4 opacity-0"
                } transition-opacity duration-500`}
              >
                {char}
              </span>
            );
          })}
        </div>
        <p className="mt-6 text-xs font-medium uppercase tracking-[0.32em] text-[#94A3B8]">
          Innovate Beyond Limits
        </p>
      </div>
    </section>
  );
}
