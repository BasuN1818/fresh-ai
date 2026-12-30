"use client";

export default function InterviewerAvatar({ isSpeaking, micStatus = "LISTENING" }) {
  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-[#07111F]">
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-b from-[#0B1728] to-[#07111F]">
        <div
          className={`relative h-52 w-52 overflow-hidden rounded-full border-2 transition-all duration-200 sm:h-60 sm:w-60 ${
            isSpeaking
              ? "border-[#22D3EE] shadow-[0_0_28px_rgba(34,211,238,0.28)]"
              : "border-slate-700"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/interviewer-avatar.jpg"
            alt="AI Interviewer"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-slate-700 bg-[#0B1728]/90 px-3 py-1 text-[11px] font-medium text-[#94A3B8]">
        <span
          className={`h-2 w-2 rounded-full ${
            isSpeaking
              ? "animate-pulse bg-[#22D3EE]"
              : micStatus === "LISTENING" || micStatus === "USER_SPEAKING"
              ? "animate-pulse bg-emerald-400"
              : "bg-slate-500"
          }`}
        />
        {isSpeaking
          ? "AI Interviewer Speaking..."
          : micStatus === "USER_SPEAKING"
          ? "Listening (Speaking detected)..."
          : micStatus === "LISTENING"
          ? "Listening..."
          : "AI Interviewer Ready"}
      </div>
    </div>
  );
}
