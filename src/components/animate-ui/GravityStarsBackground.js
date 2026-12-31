"use client";

import { useEffect, useRef } from "react";

/**
 * JavaScript port of Animate UI's GravityStarsBackground component.
 * Install reference (official docs):
 * npx shadcn@latest add @animate-ui/v1/components-backgrounds-gravity-stars
 *
 * Adapted to JavaScript with mobile star reduction, IntersectionObserver
 * pause-when-offscreen, touch support, and prefers-reduced-motion compliance.
 */
export default function GravityStarsBackground({
  starsCount = 75,
  starsSize = 2,
  starsOpacity = 0.75,
  glowIntensity = 15,
  glowAnimation = "ease",
  movementSpeed = 0.3,
  mouseInfluence = 110,
  mouseGravity = "attract",
  gravityStrength = 75,
  starsInteraction = false,
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const pointer = {
      x: 0,
      y: 0,
      active: false,
    };

    const getEffectiveStarCount = (w) => {
      if (w < 640) return Math.max(24, Math.round(starsCount * 0.42));
      if (w < 1024) return Math.max(38, Math.round(starsCount * 0.68));
      return starsCount;
    };

    const createStar = (w, h) => {
      const size = Math.random() * (starsSize - 0.6) + 0.6;
      const baseOpacity = (Math.random() * 0.55 + 0.25) * starsOpacity;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * movementSpeed,
        vy: (Math.random() - 0.5) * movementSpeed,
        size,
        baseOpacity,
        opacity: baseOpacity,
        glow: 0,
      };
    };

    const initStars = () => {
      const count = getEffectiveStarCount(width);
      stars = Array.from({ length: count }, () => createStar(width, height));
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
      if (prefersReduced) {
        drawFrame(false);
      }
    };

    const updatePointerFromClient = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerMove = (e) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onTouchStart = (e) => {
      if (e.touches && e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchEnd = () => {
      pointer.active = false;
    };

    const drawFrame = (animate = true) => {
      ctx.clearRect(0, 0, width, height);

      const influenceSq = mouseInfluence * mouseInfluence;
      const gravityFactor = (gravityStrength / 100) * 0.045;
      const direction = mouseGravity === "repel" ? -1 : 1;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        if (animate) {
          // Drift gently
          s.x += s.vx;
          s.y += s.vy;

          // Pointer / touch gravity pull
          let targetGlow = 0;
          if (pointer.active) {
            const dx = pointer.x - s.x;
            const dy = pointer.y - s.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < influenceSq && distSq > 4) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / mouseInfluence) * gravityFactor * direction;
              s.vx += (dx / dist) * force;
              s.vy += (dy / dist) * force;
              targetGlow = (1 - dist / mouseInfluence);
            }
          }

          // Optional gentle star-star repulsion/interaction
          if (starsInteraction) {
            for (let j = i + 1; j < stars.length; j++) {
              const o = stars[j];
              const dx = o.x - s.x;
              const dy = o.y - s.y;
              const distSq = dx * dx + dy * dy;
              const minDist = s.size + o.size + 6;
              if (distSq > 0 && distSq < minDist * minDist) {
                const dist = Math.sqrt(distSq);
                const push = (minDist - dist) * 0.004;
                const nx = dx / dist;
                const ny = dy / dist;
                s.vx -= nx * push;
                s.vy -= ny * push;
                o.vx += nx * push;
                o.vy += ny * push;
              }
            }
          }

          // Mild damping so velocities settle back to a calm drift
          const speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
          const maxSpeed = movementSpeed * 3.8;
          if (speed > maxSpeed) {
            s.vx = (s.vx / speed) * maxSpeed;
            s.vy = (s.vy / speed) * maxSpeed;
          } else if (speed > movementSpeed * 0.9) {
            s.vx *= 0.992;
            s.vy *= 0.992;
          }

          // Wrap edges smoothly
          if (s.x < -4) s.x = width + 4;
          else if (s.x > width + 4) s.x = -4;
          if (s.y < -4) s.y = height + 4;
          else if (s.y > height + 4) s.y = -4;

          // Glow easing
          const lerp = glowAnimation === "instant" ? 1 : glowAnimation === "spring" ? 0.22 : 0.1;
          s.glow += (targetGlow - s.glow) * lerp;
          s.opacity = Math.min(1, s.baseOpacity + s.glow * 0.45);
        }

        // Draw star
        ctx.save();
        ctx.globalAlpha = s.opacity;
        if (s.glow > 0.05 && glowIntensity > 0) {
          ctx.shadowBlur = glowIntensity * (0.4 + s.glow * 0.9);
          ctx.shadowColor = "rgba(255, 255, 255, 0.85)";
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (prefersReduced || !isVisible || !isTabVisible || rafId) return;
      const tick = () => {
        if (!isVisible || !isTabVisible || prefersReduced) {
          rafId = 0;
          return;
        }
        drawFrame(true);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible && !prefersReduced) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const onReducedMotionChange = (e) => {
      prefersReduced = e.matches;
      if (prefersReduced) {
        stopLoop();
        drawFrame(false);
      } else {
        startLoop();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && isTabVisible && !prefersReduced) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );

    const ro = new ResizeObserver(() => resize());

    resize();
    io.observe(container);
    ro.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", onReducedMotionChange);

    if (prefersReduced) {
      drawFrame(false);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
    };
  }, [
    starsCount,
    starsSize,
    starsOpacity,
    glowIntensity,
    glowAnimation,
    movementSpeed,
    mouseInfluence,
    mouseGravity,
    gravityStrength,
    starsInteraction,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" />
    </div>
  );
}
