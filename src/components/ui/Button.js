"use client";

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_rgba(255,255,255,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45";

  const variants = {
    primary: "btn-silver-sweep text-white",
    secondary:
      "border border-[#252525] bg-[#0D0D0D] text-[#FFFFFF] hover:bg-[#1A1A1A] hover:border-white/40",
    ghost:
      "border border-transparent text-[#A1A1AA] hover:bg-white/5 hover:text-[#FFFFFF]",
    danger:
      "border border-[#3F3F46] bg-[#141414] text-[#E4E4E7] hover:bg-[#27272A] hover:border-white/50",
    icon:
      "border border-[#252525] bg-[#0D0D0D] text-[#A1A1AA] hover:bg-[#181818] hover:border-white/40 hover:text-[#FFFFFF]",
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
