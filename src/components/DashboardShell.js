"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Settings,
  Target,
  User,
  X,
} from "lucide-react";
import BrandLogo from "./BrandLogo";

const navItems = [
  { id: "dashboard", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { id: "chat", label: "AI Career Chat", href: "/dashboard?tab=chat", icon: Bot },
  { id: "interview", label: "AI Interview Practice", href: "/dashboard/interview", icon: Mic },
  { id: "resume", label: "ATS Resume Analysis", href: "/dashboard/resume", icon: FileText },
  { id: "profile", label: "My Career Profile", href: "/dashboard/profile", icon: User },
  { id: "recommendations", label: "Career Recommendations", href: "/dashboard/recommendations", icon: Compass },
  { id: "jobs", label: "Job Recommendations", href: "/dashboard/job-recommendations", icon: Briefcase },
  { id: "skill-gap", label: "Skill Gap Analyzer", href: "/dashboard/skill-gap", icon: Target },
  { id: "notifications", label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { id: "settings", label: "Settings", href: "/dashboard/settings", icon: Settings },
];

function SidebarContent({
  isMobile = false,
  collapsed,
  setCollapsed,
  setMobileOpen,
  activeTabOverride,
  onSelectTab,
  pathname,
  loggingOut,
  handleLogout,
}) {
  function isItemActive(item) {
    if (activeTabOverride) {
      return item.id === activeTabOverride;
    }
    if (item.id === "dashboard") {
      return pathname === "/dashboard";
    }
    if (item.id === "chat") {
      return false;
    }
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  return (
    <div className="flex h-full flex-col justify-between bg-[#0B1728] text-[#F8FAFC]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-4">
          {(!collapsed || isMobile) && <BrandLogo href="/" size="sm" />}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="rounded-lg border border-slate-800 bg-[#101F33] p-1.5 text-[#94A3B8] hover:text-[#22D3EE]"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-slate-800 bg-[#101F33] p-1.5 text-[#94A3B8]"
              aria-label="Close navigation drawer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-3 space-y-1 px-2.5" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);

            if (onSelectTab && (item.id === "dashboard" || item.id === "chat")) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    if (isMobile) setMobileOpen(false);
                  }}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-cyan-400/15 text-[#22D3EE]"
                      : "text-[#94A3B8] hover:bg-[#101F33] hover:text-[#F8FAFC]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => {
                  if (isMobile) setMobileOpen(false);
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-cyan-400/15 text-[#22D3EE]"
                    : "text-[#94A3B8] hover:bg-[#101F33] hover:text-[#F8FAFC]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Profile & Logout */}
      <div className="border-t border-slate-800/80 p-3">
        <Link
          href="/dashboard/profile"
          className="flex items-center gap-3 rounded-xl bg-[#101F33] p-2.5 transition-colors hover:border-cyan-400/30"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#22D3EE] to-[#3B82F6] text-xs font-bold text-[#07111F]">
            FA
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#F8FAFC]">Student Account</p>
              <p className="truncate text-[11px] text-[#94A3B8]">Fresher Workspace</p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && (
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          )}
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({
  children,
  activeTabOverride,
  onSelectTab,
  title = "Student Dashboard",
  subtitle = "Your AI-powered career workspace",
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout and redirect
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen bg-[#07111F] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-800/80 transition-all duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            setMobileOpen={setMobileOpen}
            activeTabOverride={activeTabOverride}
            onSelectTab={onSelectTab}
            pathname={pathname}
            loggingOut={loggingOut}
            handleLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-slate-800">
            <SidebarContent
              isMobile
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              setMobileOpen={setMobileOpen}
              activeTabOverride={activeTabOverride}
              onSelectTab={onSelectTab}
              pathname={pathname}
              loggingOut={loggingOut}
              handleLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#07111F]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 bg-[#0B1728] p-2 text-[#94A3B8] hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-[#F8FAFC] sm:text-lg">{title}</h1>
              <p className="hidden text-xs text-[#94A3B8] sm:block">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/notifications"
              className="relative rounded-lg border border-slate-800 bg-[#0B1728] p-2 text-[#94A3B8] transition-colors hover:border-cyan-400/40 hover:text-[#22D3EE]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#22D3EE] px-1 text-[10px] font-bold text-[#07111F]">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <Link
              href="/dashboard/resume"
              className="hidden rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-[#07111F] sm:inline-flex"
            >
              Build Resume
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
