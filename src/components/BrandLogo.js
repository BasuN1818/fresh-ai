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
        className={`${s.img} border border-[#252525] bg-white/95 object-contain p-0.5 shadow-[0_0_16px_rgba(255,255,255,0.12)] transition-transform duration-200 group-hover:scale-105`}
      />
      <div className="flex flex-col">
        <span className={`${s.text} font-bold leading-none tracking-tight text-[#FFFFFF]`}>
          Fresh<span className="text-[#A1A1AA]">AI</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-[#71717A]">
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
