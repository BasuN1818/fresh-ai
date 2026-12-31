"use client";

import { useRef, useState } from "react";

export default function TiltCard({
  children,
  className = "",
  intensity = 5,
}) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState("perspective(900px) rotateX(0deg) rotateY(0deg)");
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

  function handleMouseMove(e) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    setTransform(`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`);
    setGlowPos({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  }

  function handleMouseLeave() {
    setTransform("perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)");
    setGlowPos((prev) => ({ ...prev, active: false }));
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: glowPos.active
          ? "transform 80ms ease-out, border-color 200ms ease, box-shadow 200ms ease"
          : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 200ms ease",
      }}
      className={`surface-card surface-card-hover relative overflow-hidden rounded-2xl ${className}`}
    >
      {glowPos.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-200"
          style={{
            background: `radial-gradient(280px circle at ${glowPos.x}% ${glowPos.y}%, rgba(255, 255, 255, 0.08), transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
