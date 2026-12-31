"use client";

import RollingText from "@/components/ui/RollingText";

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  const isIconOnly = variant === "icon";
  const base =
    "btn-orange-surface inline-flex items-center justify-center gap-2 border font-semibold text-white";

  const sizes = {
    sm: "rounded-lg px-3 py-1.5 text-xs",
    md: "rounded-xl px-4 py-2.5 text-xs sm:text-sm",
    lg: "rounded-xl px-6 py-3 text-sm",
    icon: "btn-icon-only rounded-xl p-2",
  };

  const s = isIconOnly ? sizes.icon : sizes[size] || sizes.md;

  const content =
    !isIconOnly && typeof children === "string" ? (
      <RollingText text={children} />
    ) : (
      children
    );

  return (
    <button className={`${base} ${s} ${className}`} {...props}>
      {content}
    </button>
  );
}
