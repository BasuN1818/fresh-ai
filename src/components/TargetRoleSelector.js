"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  CAREER_ROLE_CATEGORIES,
  CUSTOM_ROLE_OPTION,
  isPredefinedRole,
} from "@/lib/careerRoles";

export default function TargetRoleSelector({
  value,
  onChange,
  label = "Target Job Role",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);

  const isCustomMode =
    value === CUSTOM_ROLE_OPTION || (Boolean(value) && !isPredefinedRole(value));
  const customInputValue = value === CUSTOM_ROLE_OPTION ? "" : isCustomMode ? value : "";

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CAREER_ROLE_CATEGORIES;
    return CAREER_ROLE_CATEGORIES.map((cat) => ({
      category: cat.category,
      roles: cat.roles.filter((r) => r.toLowerCase().includes(q)),
    })).filter((cat) => cat.roles.length > 0);
  }, [search]);

  function selectPredefined(role) {
    onChange(role);
    setOpen(false);
    setSearch("");
  }

  function selectCustomOption() {
    onChange(CUSTOM_ROLE_OPTION);
    setOpen(false);
    setSearch("");
  }

  const displayLabel = isCustomMode
    ? CUSTOM_ROLE_OPTION
    : value || "Select target job role";

  return (
    <div ref={containerRef} className="relative space-y-2">
      {label && <label className="block text-xs text-[#94A3B8]">{label}</label>}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-left text-sm text-[#F8FAFC] transition-colors hover:border-cyan-400/50"
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform ${
            open ? "rotate-180 text-[#22D3EE]" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1 overflow-hidden rounded-xl border border-slate-700 bg-[#0B1728] shadow-2xl">
          <div className="border-b border-slate-800 p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roles (e.g. Cybersecurity, AI, React)..."
                autoFocus
                className="w-full rounded-lg border border-slate-700 bg-[#07111F] py-2 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5">
            {filteredCategories.map((cat) => (
              <div key={cat.category} className="mb-2 last:mb-0">
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                  {cat.category}
                </p>
                {cat.roles.map((role) => {
                  const selected = value === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => selectPredefined(role)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? "bg-cyan-400/15 font-semibold text-[#22D3EE]"
                          : "text-[#F8FAFC] hover:bg-[#101F33]"
                      }`}
                    >
                      <span>{role}</span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ))}

            {filteredCategories.length === 0 && (
              <p className="px-3 py-2 text-xs text-[#94A3B8]">
                No predefined role matches &ldquo;{search}&rdquo;.
              </p>
            )}

            <div className="mt-1 border-t border-slate-800 pt-1">
              <button
                type="button"
                onClick={selectCustomOption}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold ${
                  isCustomMode
                    ? "bg-cyan-400/15 text-[#22D3EE]"
                    : "text-[#22D3EE] hover:bg-[#101F33]"
                }`}
              >
                <span>{CUSTOM_ROLE_OPTION}</span>
                {isCustomMode && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {isCustomMode && (
        <input
          type="text"
          value={customInputValue}
          onChange={(e) => onChange(e.target.value || CUSTOM_ROLE_OPTION)}
          placeholder="Enter your target career role (e.g. Blockchain Developer)"
          className="w-full rounded-xl border border-cyan-400/40 bg-[#07111F] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500"
        />
      )}
    </div>
  );
}
