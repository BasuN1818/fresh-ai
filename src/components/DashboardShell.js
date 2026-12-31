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

const navGroups = [
  {
    group: "Workspace",
    items: [
      { id: "dashboard", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { id: "chat", label: "AI Career Chat", href: "/dashboard?tab=chat", icon: Bot },
      { id: "interview", label: "AI Interview Practice", href: "/dashboard/interview", icon: Mic },
    ],
  },
  {
    group: "Career Tools",
    items: [
      { id: "resume", label: "ATS Resume Analysis", href: "/dashboard/resume", icon: FileText },
      { id: "profile", label: "My Career Profile", href: "/dashboard/profile", icon: User },
      { id: "recommendations", label: "Career Recommendations", href: "/dashboard/recommendations", icon: Compass },
      { id: "jobs", label: "Job Recommendations", href: "/dashboard/job-recommendations", icon: Briefcase },
      { id: "skill-gap", label: "Skill Gap Analyzer", href: "/dashboard/skill-gap", icon: Target },
    ],
  },
  {
    group: "Account",
    items: [
      { id: "notifications", label: "Notifications", href: "/dashboard/notifications", icon: Bell },
      { id: "settings", label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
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
    <div className="flex h-full flex-col justify-between bg-[#080808] text-[#FFFFFF]">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#252525] px-4 py-4">
          {(!collapsed || isMobile) && <BrandLogo href="/" size="sm" />}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="btn-icon-only rounded-lg border border-[#252525] bg-[#141414] p-1.5 text-[#A1A1AA] transition-colors hover:border-[#e8602e]/50 hover:text-white"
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
              className="rounded-lg border border-[#252525] bg-[#141414] p-1.5 text-[#A1A1AA]"
              aria-label="Close navigation drawer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="mt-3 flex-1 space-y-5 overflow-y-auto px-2.5 pb-4" aria-label="Dashboard navigation">
          {navGroups.map((section) => (
            <div key={section.group}>
              {(!collapsed || isMobile) && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-[#71717A]">
                  {section.group}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);

                  const baseClass = `group relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs sm:text-[13px] font-medium transition-all duration-200 ${
                    active
                      ? "btn-orange-surface border border-[#ff8c5a]/45 text-white shadow-[0_8px_22px_-8px_rgba(232,96,46,0.55)]"
                      : "border border-transparent bg-transparent text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white"
                  }`;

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
                        className={baseClass}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active ? "text-white" : "text-[#71717A] group-hover:text-white"
                          }`}
                        />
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
                      className={baseClass}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active ? "text-white" : "text-[#71717A] group-hover:text-white"
                        }`}
                      />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Profile & Logout */}
      <div className="border-t border-[#252525] p-3">
        <Link
          href="/dashboard/profile"
          className="flex items-center gap-3 rounded-xl border border-[#252525] bg-[#0D0D0D] p-2.5 transition-colors hover:border-white/35"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#303030] bg-[#141414] text-xs font-bold text-white">
            FA
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">Student Account</p>
              <p className="truncate text-[11px] text-[#71717A]">Fresher Workspace</p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-2 flex w-full items-center gap-3 rounded-xl border border-[#252525] bg-[#0D0D0D] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#e8602e]/50 hover:bg-[#141414] hover:text-white"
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
    <div className="flex min-h-screen bg-[#000000] text-[#FFFFFF]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#252525] transition-all duration-200 lg:block ${
          collapsed ? "w-[74px]" : "w-64"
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
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-[#252525]">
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
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#252525] bg-[#000000]/90 px-4 py-3.5 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#252525] bg-[#0D0D0D] p-2 text-[#A1A1AA] hover:border-white/40 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#FFFFFF] sm:text-lg">
                {title}
              </h1>
              <p className="hidden text-xs text-[#A1A1AA] sm:block">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/notifications"
              className="relative rounded-xl border border-[#252525] bg-[#0D0D0D] p-2 text-[#A1A1AA] transition-colors hover:border-white/40 hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <Link
              href="/dashboard/resume"
              className="btn-silver-sweep hidden rounded-xl px-3.5 py-2 text-xs font-semibold sm:inline-flex"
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
