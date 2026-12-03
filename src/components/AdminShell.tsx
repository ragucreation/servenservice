"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  Building2,
  Users,
  FolderKanban,
  CalendarClock,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  ListChecks,
  Settings,
  Shield,
  History,
  LogOut,
  ExternalLink,
  Search,
  CornerDownLeft,
  Bell,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";

const NAV_GROUPS = [
  {
    label: "CRM",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/leads", label: "Leads", icon: Target },
      { href: "/admin/companies", label: "Companies", icon: Building2 },
      { href: "/admin/contacts", label: "Contacts", icon: Users },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/compliance", label: "Compliance", icon: CalendarClock },
      { href: "/admin/proposals", label: "Proposals & Invoices", icon: FileSpreadsheet },
    ],
  },
  {
    label: "CMS",
    items: [
      { href: "/admin/content", label: "Content", icon: FileText },
      { href: "/admin/media", label: "Media", icon: ImageIcon },
      { href: "/admin/form-options", label: "Form Options", icon: ListChecks },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings },
      { href: "/admin/users", label: "Users & Roles", icon: Shield },
      { href: "/admin/audit-log", label: "Audit Log", icon: History },
    ],
  },
];

const PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

interface NotificationFeedItem {
  id: string;
  kind: string;
  title: string;
  subtitle: string;
  href: string;
  createdAt: string;
}

export function AdminShell({
  user,
  actions,
  children,
}: {
  user: SessionUser;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigateTo(href: string) {
    if (href === pathname) return;
    startTransition(() => {
      router.push(href);
    });
  }

  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [feedItems, setFeedItems] = useState<NotificationFeedItem[]>([]);
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const [dragState, setDragState] = useState<{ id: string; startX: number; dx: number } | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("serven_cleared_notifs") || "[]");
      if (Array.isArray(saved)) setClearedIds(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (pathname === "/admin/login") return;
    fetch("/api/admin/notifications-feed")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setFeedItems(d.items);
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery("");
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setProfileOpen(false);
        setBellOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const visibleFeed = feedItems.filter((item) => !clearedIds.includes(item.id));

  function clearOneNotification(id: string) {
    const next = Array.from(new Set([...clearedIds, id]));
    setClearedIds(next);
    try {
      localStorage.setItem("serven_cleared_notifs", JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function clearAllNotifications() {
    const allIds = Array.from(new Set([...clearedIds, ...feedItems.map((i) => i.id)]));
    setClearedIds(allIds);
    try {
      localStorage.setItem("serven_cleared_notifs", JSON.stringify(allIds));
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const cmdMatches = ALL_ITEMS.filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-[#FAF8F4] text-[#1A241E]">
      {/* Fixed Milky-White + Green/Orange Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 w-60 bg-white/95 backdrop-blur-2xl border-r border-[#E8E3D9] flex flex-col justify-between py-4 px-3 overflow-y-auto">
        <div className="space-y-4">
          <Link href="/admin" className="flex items-center gap-2.5 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/serven-logo.svg"
              alt="Serven Services"
              className="w-11 h-11 object-contain shrink-0"
            />
            <div>
              <div className="text-[13px] font-bold tracking-tight text-[#1A241E]">
                Serven Services
              </div>
              <div className="text-[10px] text-[#15803D] font-semibold">
                ESG CRM &amp; CMS
              </div>
            </div>
          </Link>

          <nav className="space-y-3">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-0.5">
                <div className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8B867E]">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(item.href);
                      }}
                      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-[13px] transition-[background-color,color] duration-150 ${
                        active
                          ? "bg-[#DCFCE7] text-[#15803D] font-semibold"
                          : "text-[#4A534D] hover:bg-[#FFF4E8] hover:text-[#1A241E]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#15803D]" : "text-[#8B867E]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Public Link */}
        <div className="pt-3 border-t border-[#EFEAE0]">
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-[#6B665E] hover:text-[#15803D] hover:bg-[#FFF4E8]"
          >
            <span>Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pl-60">
        {/* Sticky Fixed Top Bar */}
        <header className="fixed top-0 left-60 right-0 z-30 h-14 px-6 bg-[#FAF8F4]/90 backdrop-blur-xl border-b border-[#E8E3D9] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setCmdOpen(true);
              setCmdQuery("");
            }}
            className="flex-1 max-w-sm flex items-center justify-between rounded-xl px-3.5 py-1.5 text-xs bg-white border border-[#E5DFD5] text-[#78726A] hover:border-[#16A34A]/50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Search CRM, CMS, or jump...</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#FFF3E6] text-[#C2410C] border border-[#FED7AA]">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-3">
            {actions}

            {/* Bell Notification Button */}
            <button
              type="button"
              onClick={() => {
                setBellOpen((v) => !v);
                setProfileOpen(false);
              }}
              title="New Users, Companies & Leads"
              className="relative w-9 h-9 rounded-full bg-white border border-[#E5DFD5] hover:border-[#F97316]/50 flex items-center justify-center text-[#3D4740] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {visibleFeed.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F97316] text-white text-[9px] font-bold flex items-center justify-center">
                  {visibleFeed.length}
                </span>
              )}
            </button>

            {/* Admin Profile Circle */}
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setBellOpen(false);
              }}
              title={`${user.name} (${user.role})`}
              className="w-9 h-9 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold flex items-center justify-center transition-[background-color,transform] duration-150 active:scale-[0.95] ring-2 ring-[#FED7AA]"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Main Working Window */}
        <main className="flex-1 px-6 sm:px-8 pt-20 pb-8 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* Instant 0ms Transition Loading Sheet (0% opacity blurry noise) */}
      {isPending && (
        <div
          className="fixed top-14 left-60 right-0 bottom-0 z-20 backdrop-blur-lg bg-transparent flex items-center justify-center p-6"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.14'/%3E%3C/svg%3E\")",
          }}
        >
          <div className="animate-enter flex flex-col items-center gap-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/loading-squirrel.gif"
              alt="Loading"
              className="w-60 h-44 object-contain"
            />
            <div className="flex items-center gap-1.5 text-base font-semibold text-[#15803D]">
              <span>Loading</span>
              <span className="inline-flex items-center gap-1 pt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-dot-1" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-dot-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-dot-3" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Bell Notifications Popover with Swipe-to-Clear */}
      {bellOpen && (
        <>
          <div
            onClick={() => setBellOpen(false)}
            className="fixed inset-0 z-40 bg-black/[0.05]"
          />
          <div className="animate-enter fixed right-16 top-16 z-50 w-80 rounded-2xl bg-white border border-[#E5DFD5] shadow-[0_20px_50px_rgba(0,0,0,0.12)] overflow-hidden">
            <div className="px-4 py-3 bg-[#FFF8F0] border-b border-[#F3E6D6] flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#1A241E] block">
                  Notifications
                </span>
                <span className="text-[10px] text-[#8B867E]">
                  Swipe right on any item to clear
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#FFEDD5] text-[#C2410C] text-[10px] font-semibold">
                  {visibleFeed.length}
                </span>
                {visibleFeed.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="text-[11px] font-semibold text-[#15803D] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto overflow-x-hidden divide-y divide-[#F3EFE8]">
              {visibleFeed.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#8B867E]">
                  All notifications cleared.
                </div>
              ) : (
                visibleFeed.map((item) => {
                  const dx = dragState?.id === item.id ? Math.max(0, dragState.dx) : 0;
                  return (
                    <div
                      key={item.id}
                      onPointerDown={(e) =>
                        setDragState({ id: item.id, startX: e.clientX, dx: 0 })
                      }
                      onPointerMove={(e) => {
                        if (dragState?.id === item.id) {
                          setDragState({
                            id: item.id,
                            startX: dragState.startX,
                            dx: e.clientX - dragState.startX,
                          });
                        }
                      }}
                      onPointerUp={() => {
                        if (dragState?.id === item.id && dragState.dx > 75) {
                          clearOneNotification(item.id);
                        }
                        setDragState(null);
                      }}
                      onPointerCancel={() => setDragState(null)}
                      style={{
                        transform: `translateX(${dx}px)`,
                        opacity: Math.max(0.2, 1 - dx / 160),
                        transition:
                          dragState?.id === item.id
                            ? "none"
                            : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms ease",
                      }}
                      className="select-none touch-pan-y px-4 py-3 hover:bg-[#FAF8F4] cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.kind === "New User"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : item.kind === "New Company"
                              ? "bg-[#FFEDD5] text-[#C2410C]"
                              : item.kind === "New Lead"
                              ? "bg-[#E0F2FE] text-[#0369A1]"
                              : "bg-[#F3EFE8] text-[#4A534D]"
                          }`}
                        >
                          {item.kind}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-[#8B867E] font-mono">
                            {new Date(item.createdAt).toISOString().slice(0, 10)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearOneNotification(item.id);
                            }}
                            title="Dismiss"
                            className="text-[10px] text-[#8B867E] hover:text-[#EA580C] font-semibold"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <Link
                        href={item.href}
                        onClick={() => setBellOpen(false)}
                        className="block mt-1"
                      >
                        <div className="text-xs font-semibold text-[#1A241E] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#6B665E] truncate">{item.subtitle}</div>
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* Admin Profile Popover */}
      {profileOpen && (
        <>
          <div
            onClick={() => setProfileOpen(false)}
            className="fixed inset-0 z-40 bg-black/[0.06]"
          />
          <div className="animate-enter fixed right-6 top-16 z-50 w-80 rounded-2xl bg-white border border-[#E5DFD5] shadow-[0_20px_50px_rgba(0,0,0,0.14)] overflow-hidden">
            <div className="p-4 bg-gradient-to-br from-[#F2FBF5] to-[#FFF5EB] border-b border-[#E5DFD5] space-y-3">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-[#15803D] text-white text-sm font-semibold flex items-center justify-center">
                    {initials}
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#22C55E] ring-2 ring-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1A241E] truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-[#6B665E] truncate">{user.email}</div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-[#15803D] text-white text-[10px] font-semibold capitalize">
                      {user.role}
                    </span>
                    <span className="text-[11px] text-[#4A534D] truncate">{user.title}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(user.role === "admin"
                  ? ["CRM Access", "CMS Publishing", "Users & Roles", "Integrations"]
                  : user.role === "editor"
                  ? ["CMS Publishing", "Media Library", "Form Options"]
                  : ["CRM Pipeline", "Projects", "Proposals"]
                ).map((perm) => (
                  <span
                    key={perm}
                    className="px-2 py-0.5 rounded-md bg-white border border-[#E5DFD5] text-[10px] font-medium text-[#3D4740]"
                  >
                    ✓ {perm}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-2 space-y-0.5 text-xs">
              <Link
                href="/admin/audit-log"
                onClick={() => setProfileOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-xl text-[#1A241E] hover:bg-[#FAF8F4] transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <History className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Activity &amp; Audit Log</span>
                </span>
                <span className="text-[10px] text-[#EA580C] font-medium">Live</span>
              </Link>
              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#1A241E] hover:bg-[#FAF8F4] transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Settings &amp; Integrations</span>
              </Link>
              <Link
                href="/admin/users"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#1A241E] hover:bg-[#FAF8F4] transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Users &amp; Roles</span>
              </Link>
              <a
                href={PUBLIC_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#1A241E] hover:bg-[#FAF8F4] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Open Public Site</span>
              </a>
            </div>

            <div className="p-2 border-t border-[#EFEAE0] bg-[#FAF8F4]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#C2410C] text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out of Serven Services
              </button>
            </div>
          </div>
        </>
      )}

      {/* Spotlight ⌘K Palette */}
      {cmdOpen && (
        <div
          onClick={() => setCmdOpen(false)}
          className="fixed inset-0 z-50 bg-black/20 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white border border-[#E5DFD5] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#EFEAE0]">
              <Search className="w-4 h-4 text-[#15803D]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to any CRM or CMS view..."
                className="flex-1 bg-transparent text-sm text-[#1A241E] placeholder:text-[#8B867E] focus:outline-none"
              />
              <kbd className="text-[10px] font-mono text-[#8B867E] px-1.5 py-0.5 rounded bg-[#FAF8F4]">
                ESC
              </kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
              {cmdMatches.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    onClick={() => {
                      setCmdOpen(false);
                      router.push(item.href);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[#1A241E] hover:bg-[#15803D] hover:text-white text-left group"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#8B867E] group-hover:text-white" />
                      <span className="font-medium">{item.label}</span>
                    </span>
                    <CornerDownLeft className="w-3.5 h-3.5 opacity-40" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
