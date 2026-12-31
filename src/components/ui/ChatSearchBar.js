"use client";

import { useEffect, useState } from "react";
import { Paperclip, Send } from "lucide-react";
import RollingText from "@/components/ui/RollingText";

const PLACEHOLDERS = [
  "Analyze my resume...",
  "Prepare me for an interview...",
  "Build my career roadmap...",
];

/**
 * Rounded dark chatbot input bar with thin animated orange gradient border,
 * rotating typewriter placeholder (stops on focus/type), and orange gradient
 * attach & send buttons.
 */
export default function ChatSearchBar({
  value,
  onChange,
  disabled,
  loading,
  hasFile,
  fileInputRef,
  onFileChange,
  inputId = "chat-file-upload",
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState(PLACEHOLDERS[0]);

  useEffect(() => {
    if (isFocused || (value && value.length > 0)) return;
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      return;
    }

    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let timerId = 0;

    const tick = () => {
      const phrase = PLACEHOLDERS[phraseIdx];

      if (!isDeleting) {
        charIdx += 1;
        setAnimatedPlaceholder(phrase.slice(0, charIdx));

        if (charIdx >= phrase.length) {
          isDeleting = true;
          timerId = window.setTimeout(tick, 1700);
          return;
        }
        timerId = window.setTimeout(tick, 55);
      } else {
        charIdx -= 1;
        setAnimatedPlaceholder(phrase.slice(0, charIdx));

        if (charIdx <= 0) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % PLACEHOLDERS.length;
          timerId = window.setTimeout(tick, 320);
          return;
        }
        timerId = window.setTimeout(tick, 28);
      }
    };

    timerId = window.setTimeout(tick, 400);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isFocused, value]);

  const effectivePlaceholder =
    isFocused || (value && value.length > 0)
      ? PLACEHOLDERS[0]
      : animatedPlaceholder || "\u00A0";

  return (
    <div className="chat-input-border">
      <div className="flex items-center gap-2 rounded-[19px] bg-[#080808] px-2.5 py-2 sm:px-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.doc,.txt,image/*"
          onChange={onFileChange}
          className="hidden"
          id={inputId}
        />
        <label
          htmlFor={inputId}
          className="btn-orange-surface btn-icon-only inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white"
          title="Attach PDF, DOCX, DOC, TXT, or image (max 5 MB)"
          aria-label="Attach resume or document"
        >
          <Paperclip className="h-4 w-4" />
        </label>

        <input
          type="text"
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={effectivePlaceholder}
          className="chat-search-input flex-1 bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-[#A1A1AA]/80 focus:outline-none"
        />

        <span className="hidden font-mono text-[10px] text-[#71717A] md:inline">
          Enter ↵
        </span>

        <button
          type="submit"
          disabled={disabled || loading || (!value.trim() && !hasFile)}
          className="btn-orange-surface inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
        >
          <Send className="h-3.5 w-3.5" />
          <RollingText text="Send" className="hidden sm:inline-flex" />
        </button>
      </div>
    </div>
  );
}
