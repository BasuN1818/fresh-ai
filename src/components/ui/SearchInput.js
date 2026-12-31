"use client";

import { Search, X } from "lucide-react";

export default function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Search...",
  className = "",
  ...props
}) {
  return (
    <div className={`group relative flex items-center ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#71717A] transition-colors group-focus-within:text-white" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#252525] bg-[#000000] py-2.5 pl-10 pr-9 text-sm text-[#FFFFFF] placeholder:text-[#71717A] transition-all"
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 rounded-md p-1 text-[#A1A1AA] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
