import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function BrandLogo({ href = "/", size = "md", showTagline = false }) {
  const sizes = {
    sm: { box: "h-8 w-8 rounded-lg", icon: "h-4 w-4", text: "text-lg" },
    md: { box: "h-9 w-9 rounded-xl", icon: "h-5 w-5", text: "text-xl" },
    lg: { box: "h-12 w-12 rounded-2xl", icon: "h-6 w-6", text: "text-2xl" },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <div className="inline-flex items-center gap-2.5 group">
      <div
        className={`${s.box} flex items-center justify-center bg-gradient-to-br from-[#22D3EE] to-[#3B82F6] text-[#07111F] shadow-lg shadow-cyan-500/20 transition-transform duration-200 group-hover:scale-105`}
      >
        <Sparkles className={s.icon} strokeWidth={2.4} />
      </div>
      <div className="flex flex-col">
        <span className={`${s.text} font-bold tracking-tight text-[#F8FAFC] leading-none`}>
          Fresh<span className="text-[#22D3EE]">AI</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-[#94A3B8]">
            Career Assistant
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
