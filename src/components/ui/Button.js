"use client";

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]/60 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

  const variants = {
    primary:
      "bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.45)] hover:brightness-110 hover:-translate-y-0.5",
    secondary:
      "border border-slate-700/80 bg-[#0D1322]/90 text-[#F8FAFC] hover:border-[#3B82F6]/50 hover:bg-[#131B2E]",
    ghost:
      "text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]",
    danger:
      "border border-red-500/35 bg-red-500/15 text-red-300 hover:bg-red-500/25 hover:border-red-400/50",
    icon:
      "border border-slate-800 bg-[#0D1322] text-[#94A3B8] hover:border-[#3B82F6]/45 hover:text-[#22D3EE]",
  };

  const sizes = {
    sm: "rounded-lg px-3 py-1.5 text-xs",
    md: "rounded-xl px-4 py-2.5 text-xs sm:text-sm",
    lg: "rounded-xl px-6 py-3 text-sm",
    icon: "rounded-xl p-2",
  };

  const v = variants[variant] || variants.primary;
  const s = variant === "icon" ? sizes.icon : sizes[size] || sizes.md;

  return (
    <button className={`${base} ${v} ${s} ${className}`} {...props}>
      {children}
    </button>
  );
}
