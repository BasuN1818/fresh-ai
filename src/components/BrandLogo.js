import Link from "next/link";

export default function BrandLogo({ href = "/", size = "md", showTagline = false }) {
  const sizes = {
    sm: { img: "h-8 w-auto rounded-lg", text: "text-base" },
    md: { img: "h-9 w-auto rounded-xl", text: "text-lg" },
    lg: { img: "h-12 w-auto rounded-2xl", text: "text-2xl" },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <div className="group inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/freshai-logo.jpg"
        alt="FreshAI Logo"
        className={`${s.img} border border-slate-700/70 bg-white/95 object-contain p-0.5 shadow-[0_0_18px_rgba(59,130,246,0.28)] transition-transform duration-200 group-hover:scale-105`}
      />
      <div className="flex flex-col">
        <span className={`${s.text} font-bold leading-none tracking-tight text-[#F8FAFC]`}>
          Fresh
          <span className="bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] bg-clip-text text-transparent">
            AI
          </span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-[#94A3B8]">
            Innovate Beyond Limits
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
