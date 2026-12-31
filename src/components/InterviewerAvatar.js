"use client";

import { useEffect, useRef } from "react";

export default function InterviewerAvatar({
  isSpeaking,
  speechPulse = 0,
  micStatus = "WAITING_FOR_CANDIDATE",
}) {
  const canvasRef = useRef(null);
  const isSpeakingRef = useRef(isSpeaking);
  const speechPulseRef = useRef(speechPulse);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    speechPulseRef.current = speechPulse;
  }, [speechPulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const startTime = performance.now();

    function drawOfficeBackground(w, h) {
      // Base dark corporate office gradient (dark grey, black, and deep blue)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#0A1322");
      bgGrad.addColorStop(0.55, "#0F1B2E");
      bgGrad.addColorStop(1, "#070D18");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft blurred architectural office panels & glass partitions (depth of field)
      ctx.save();
      ctx.filter = "blur(6px)";

      // Left glass wall panel
      ctx.fillStyle = "rgba(30, 58, 95, 0.22)";
      ctx.fillRect(24, 18, 120, h - 40);

      // Right office window / vertical blinds with cool ambient light
      ctx.fillStyle = "rgba(59, 130, 246, 0.10)";
      ctx.fillRect(w - 155, 22, 130, h - 50);

      // Subtle vertical mullions
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.fillRect(w - 115, 22, 6, h - 50);
      ctx.fillRect(w - 70, 22, 6, h - 50);

      // Soft warm/cool bokeh lights in background
      const radial1 = ctx.createRadialGradient(95, 70, 4, 95, 70, 55);
      radial1.addColorStop(0, "rgba(34, 211, 238, 0.14)");
      radial1.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = radial1;
      ctx.fillRect(30, 15, 130, 120);

      const radial2 = ctx.createRadialGradient(w - 85, 65, 4, w - 85, 65, 65);
      radial2.addColorStop(0, "rgba(148, 163, 184, 0.16)");
      radial2.addColorStop(1, "rgba(148, 163, 184, 0)");
      ctx.fillStyle = radial2;
      ctx.fillRect(w - 160, 0, 150, 140);

      ctx.restore();

      // Subtle vignette for cinematic focus on the interviewer
      const vignette = ctx.createRadialGradient(w / 2, h * 0.45, 70, w / 2, h * 0.45, w * 0.65);
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(2, 6, 15, 0.55)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    }

    function draw(now) {
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      drawOfficeBackground(w, h);

      // Stationary interviewer position (no head, neck, shoulders, or body movement)
      const cx = w / 2;
      const cy = h * 0.44;

      ctx.save();
      ctx.translate(cx, cy);

      // Corporate Blazer / Suit Shoulders (stationary)
      const suitGrad = ctx.createLinearGradient(-115, 65, 115, 165);
      suitGrad.addColorStop(0, "#1E293B");
      suitGrad.addColorStop(0.5, "#0F172A");
      suitGrad.addColorStop(1, "#1E293B");
      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.ellipse(0, 128, 116, 68, 0, Math.PI, 0);
      ctx.fill();

      // Blazer lapels
      ctx.fillStyle = "#172133";
      ctx.beginPath();
      ctx.moveTo(-34, 70);
      ctx.lineTo(-14, 132);
      ctx.lineTo(-42, 115);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(34, 70);
      ctx.lineTo(14, 132);
      ctx.lineTo(42, 115);
      ctx.closePath();
      ctx.fill();

      // Crisp White Formal Shirt Collar
      ctx.fillStyle = "#F8FAFC";
      ctx.beginPath();
      ctx.moveTo(-26, 70);
      ctx.lineTo(0, 112);
      ctx.lineTo(26, 70);
      ctx.closePath();
      ctx.fill();

      // Corporate Blue/Cyan Tie
      const tieGrad = ctx.createLinearGradient(0, 84, 0, 132);
      tieGrad.addColorStop(0, "#0284C7");
      tieGrad.addColorStop(1, "#0369A1");
      ctx.fillStyle = tieGrad;
      ctx.beginPath();
      ctx.moveTo(-6, 84);
      ctx.lineTo(6, 84);
      ctx.lineTo(5, 130);
      ctx.lineTo(-5, 130);
      ctx.closePath();
      ctx.fill();

      // Tie knot
      ctx.fillStyle = "#0369A1";
      ctx.beginPath();
      ctx.moveTo(-7, 76);
      ctx.lineTo(7, 76);
      ctx.lineTo(5, 86);
      ctx.lineTo(-5, 86);
      ctx.closePath();
      ctx.fill();

      // Neck (stationary)
      ctx.fillStyle = "#D49B74";
      ctx.fillRect(-18, 46, 36, 34);

      // Subtle jaw shadow on neck
      ctx.fillStyle = "rgba(120, 68, 40, 0.25)";
      ctx.beginPath();
      ctx.ellipse(0, 52, 19, 8, 0, 0, Math.PI);
      ctx.fill();

      // Ears (stationary)
      ctx.fillStyle = "#D9A077";
      ctx.beginPath();
      ctx.ellipse(-51, 2, 6, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(51, 2, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head (stationary, realistic proportions)
      const skinGrad = ctx.createRadialGradient(-8, -12, 8, 0, 0, 68);
      skinGrad.addColorStop(0, "#EBC09C");
      skinGrad.addColorStop(1, "#D69E76");
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 50, 62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hair (neat corporate male hairstyle, stationary)
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.ellipse(0, -34, 52, 32, 0, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-50, -32);
      ctx.quadraticCurveTo(-48, -10, -47, -6);
      ctx.lineTo(-42, -26);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(50, -32);
      ctx.quadraticCurveTo(48, -10, 47, -6);
      ctx.lineTo(42, -26);
      ctx.closePath();
      ctx.fill();

      // Eyebrows (stationary)
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-29, -19);
      ctx.quadraticCurveTo(-19, -23, -10, -19);
      ctx.moveTo(10, -19);
      ctx.quadraticCurveTo(19, -23, 29, -19);
      ctx.stroke();

      // --- ANIMATED EYES (natural blinking + subtle natural gaze) ---
      const blinkCycle = t % 3.8;
      const isBlinking = blinkCycle > 3.66;
      const gazeOffsetX = Math.sin(t * 0.7) * 1.1;

      if (isBlinking) {
        ctx.strokeStyle = "#1F2937";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, -7);
        ctx.quadraticCurveTo(-19, -5, -12, -7);
        ctx.moveTo(12, -7);
        ctx.quadraticCurveTo(19, -5, 26, -7);
        ctx.stroke();
      } else {
        // Sclera
        ctx.fillStyle = "#F8FAFC";
        ctx.beginPath();
        ctx.ellipse(-19, -7, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(19, -7, 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Iris
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.arc(-19 + gazeOffsetX, -7, 3.2, 0, Math.PI * 2);
        ctx.arc(19 + gazeOffsetX, -7, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Specular eye highlight
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(-18 + gazeOffsetX, -8.2, 1, 0, Math.PI * 2);
        ctx.arc(20 + gazeOffsetX, -8.2, 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nose (stationary)
      ctx.strokeStyle = "rgba(155, 102, 70, 0.75)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-3.5, 12);
      ctx.lineTo(3.5, 12);
      ctx.stroke();

      // --- ANIMATED MOUTH (moves ONLY when isSpeaking is true) ---
      const speaking = isSpeakingRef.current;
      const pulse = speechPulseRef.current;

      if (speaking) {
        const mouthOpen = 2.5 + Math.abs(Math.sin(t * 15 + pulse * 0.9)) * 6.5;
        const mouthWidth = 11.5 + Math.cos(t * 11 + pulse) * 1.5;

        // Inner mouth
        ctx.fillStyle = "#4A1818";
        ctx.beginPath();
        ctx.ellipse(0, 29, mouthWidth, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle upper teeth hint when open
        if (mouthOpen > 4.5) {
          ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
          ctx.fillRect(-7, 29 - mouthOpen + 0.5, 14, 2);
        }

        // Natural lips outline
        ctx.strokeStyle = "#8C4A3B";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 29, mouthWidth, mouthOpen, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Calm, natural resting closed mouth
        ctx.strokeStyle = "#8C4A3B";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, 29);
        ctx.quadraticCurveTo(0, 31.5, 12, 29);
        ctx.stroke();
      }

      ctx.restore();
      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, []);

  const isListeningState =
    micStatus === "LISTENING" || micStatus === "WAITING_FOR_CANDIDATE";

  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-[#07111F]">
      <canvas
        ref={canvasRef}
        width={480}
        height={270}
        className="h-full w-full object-cover"
        aria-label="Corporate AI Interviewer Avatar"
      />
      <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-slate-700 bg-[#0B1728]/90 px-3 py-1 text-[11px] font-medium text-[#94A3B8]">
        <span
          className={`h-2 w-2 rounded-full ${
            isSpeaking
              ? "animate-pulse bg-[#22D3EE]"
              : isListeningState
              ? "animate-pulse bg-emerald-400"
              : "bg-slate-500"
          }`}
        />
        {isSpeaking
          ? "AI Interviewer Speaking..."
          : micStatus === "LISTENING"
          ? "Listening (Speaking detected)..."
          : micStatus === "WAITING_FOR_CANDIDATE"
          ? "Waiting for your answer..."
          : micStatus === "PROCESSING_ANSWER" || micStatus === "GENERATING_QUESTION"
          ? "Thinking..."
          : "AI Interviewer Ready"}
      </div>
    </div>
  );
}
