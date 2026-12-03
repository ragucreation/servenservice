"use client";

import { useMemo, useState } from "react";
import { Eye, History, RotateCcw, Save, Send, Plus, Search } from "lucide-react";

type TabKey =
  | "CmsPage"
  | "Service"
  | "TeamMember"
  | "BlogPost"
  | "FaqItem"
  | "ClientLogo"
  | "Announcement";

const TABS: { key: TabKey; label: string }[] = [
  { key: "CmsPage", label: "Pages" },
  { key: "Service", label: "Services" },
  { key: "TeamMember", label: "Team" },
  { key: "BlogPost", label: "Blog" },
  { key: "FaqItem", label: "FAQ" },
  { key: "ClientLogo", label: "Clients" },
  { key: "Announcement", label: "Notices" },
];

const STATUS_DOT: Record<string, string> = {
  published: "bg-[#34C759]",
  scheduled: "bg-[#FF9500]",
  draft: "bg-[#8E8E93]",
};

interface VersionItem {
  id: string;
  versionNumber: number;
  note: string | null;
  createdAt: string;
}

export function ContentHubClient({
  initialData,
  canEdit,
}: {
  initialData: {
    pages: Record<string, unknown>[];
    services: Record<string, unknown>[];
    team: Record<string, unknown>[];
    posts: Record<string, unknown>[];
    faqs: Record<string, unknown>[];
    clients: Record<string, unknown>[];
    announcements: Record<string, unknown>[];
  };
  canEdit: boolean;
}) {
  const [tab, setTab] = useState<TabKey>("CmsPage");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "scheduled" | "draft">("all");
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Record<string, unknown> | null>(
    initialData.pages[0] ?? null
  );
  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function getListForTab(t: TabKey): Record<string, unknown>[] {
    if (t === "CmsPage") return data.pages;
    if (t === "Service") return data.services;
    if (t === "TeamMember") return data.team;
    if (t === "BlogPost") return data.posts;
    if (t === "FaqItem") return data.faqs;
    if (t === "ClientLogo") return data.clients;
    return data.announcements;
  }

  const list = getListForTab(tab);

  const visibleList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const itemStatus = String(item.status ?? "draft");
      if (statusFilter !== "all" && itemStatus !== statusFilter) return false;
      if (!q) return true;
      const label = String(
        item.title ?? item.name ?? item.question ?? item.slug ?? item.id ?? ""
      ).toLowerCase();
      return label.includes(q);
    });
  }, [list, search, statusFilter]);

  function switchTab(t: TabKey) {
    setTab(t);
    const nextList = getListForTab(t);
    setEditing(nextList[0] ?? null);
    setVersions([]);
    setToast(null);
    setSearch("");
  }

  async function loadVersions(entityType: TabKey, entityId: string) {
    const res = await fetch(
      `/api/cms/versions?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(
        entityId
      )}`
    );
    if (res.ok) {
      const json = await res.json();
      setVersions(json.versions ?? []);
    }
  }

  async function saveItem(targetStatus: "draft" | "published" | "scheduled") {
    if (!editing) return;
    setSaving(true);
    setToast(null);
    try {
      const payload = { ...editing, status: targetStatus };
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: tab,
          id: editing.id || null,
          data: payload,
        }),
      });
      if (res.ok) {
        const { record } = await res.json();
        setEditing(record);
        const allRes = await fetch("/api/cms");
        if (allRes.ok) {
          setData(await allRes.json());
        }
        await loadVersions(tab, record.id);
        setToast(
          targetStatus === "published"
            ? "Published & live site updated"
            : `Saved as ${targetStatus}`
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function rollback(versionId: string) {
    setSaving(true);
    try {
      const res = await fetch("/api/cms/versions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId }),
      });
      if (res.ok) {
        const { record } = await res.json();
        setEditing(record);
        const allRes = await fetch("/api/cms");
        if (allRes.ok) setData(await allRes.json());
        await loadVersions(tab, record.id);
        setToast("Rolled back & live site updated");
      }
    } finally {
      setSaving(false);
    }
  }

  function newBlankItem() {
    if (tab === "Service") {
      setEditing({
        slug: `new-service-${Date.now()}`,
        title: "New ESG Service",
        icon: "Leaf",
        shortText: "",
        longText: "",
        order: data.services.length + 1,
        status: "draft",
      });
    } else if (tab === "BlogPost") {
      setEditing({
        slug: `post-${Date.now()}`,
        title: "New ESG Insight",
        excerpt: "",
        content: "",
        category: "ESG Strategy",
        authorName: "Marcus Vance",
        seoTitle: "",
        seoDescription: "",
        status: "draft",
      });
    } else if (tab === "TeamMember") {
      setEditing({ name: "", roleTitle: "", bio: "", order: data.team.length + 1, status: "draft" });
    } else if (tab === "FaqItem") {
      setEditing({ question: "", answer: "", category: "General", order: data.faqs.length + 1, status: "draft" });
    } else if (tab === "ClientLogo") {
      setEditing({ name: "", kind: "client", order: data.clients.length + 1, status: "draft" });
    } else if (tab === "Announcement") {
      setEditing({ title: "", message: "", linkText: "", linkUrl: "/contact", status: "draft" });
    }
    setVersions([]);
    setToast(null);
  }

  function getPreviewUrl(): string {
    const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
    if (tab === "CmsPage" && editing?.slug) {
      return editing.slug === "home" ? `${base}/?preview=1` : `${base}/${editing.slug}?preview=1`;
    }
    if (tab === "Service") return `${base}/services?preview=1`;
    if (tab === "BlogPost" && editing?.slug) return `${base}/blog/${editing.slug}?preview=1`;
    if (tab === "TeamMember") return `${base}/team?preview=1`;
    if (tab === "FaqItem") return `${base}/faq?preview=1`;
    return `${base}/?preview=1`;
  }

  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      {/* Apple Segmented Tabs + Search + Add */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-enter">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {TABS.map((t) => {
            const count = getListForTab(t.key).length;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => switchTab(t.key)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs transition-all ${
                  active
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-xs"
                    : "text-[#5E6E66] hover:text-[#1D1D1F] font-medium"
                }`}
              >
                <span>{t.label}</span>
                <span className="text-[11px] text-[#7A8B82] font-normal">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-0.5 bg-[#ECEFEB] p-0.5 rounded-full">
            {(["all", "published", "scheduled", "draft"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-full text-[11px] capitalize transition-all ${
                  statusFilter === st
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-2xs"
                    : "text-[#5E6E66] hover:text-[#1D1D1F]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              suppressHydrationWarning
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter items..."
              className="w-48 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#1D1D1F] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
          {canEdit && tab !== "CmsPage" && (
            <button
              type="button"
              onClick={newBlankItem}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              New
            </button>
          )}
        </div>
      </div>

      {/* Unified Apple 2-Pane Workspace */}
      <div className="bg-white border border-black/[0.06] rounded-2xl overflow-hidden shadow-2xs grid lg:grid-cols-12 animate-enter">
        {/* Left List Pane */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-black/[0.06] divide-y divide-black/[0.04] max-h-[580px] overflow-y-auto">
          {visibleList.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#6E6E73]">
              No items match your search.
            </div>
          ) : (
            visibleList.map((item) => {
              const id = String(item.id);
              const label = String(
                item.title ?? item.name ?? item.question ?? item.slug ?? id
              );
              const status = String(item.status ?? "draft");
              const active = editing?.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setEditing(item);
                    setToast(null);
                    loadVersions(tab, id);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2.5 transition-colors ${
                    active ? "bg-[#F2F7F4]" : "hover:bg-[#FAFBF9]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        STATUS_DOT[status] ?? STATUS_DOT.draft
                      }`}
                    />
                    <span
                      className={`text-xs truncate ${
                        active ? "font-semibold text-[#0B1F17]" : "font-medium text-[#1D1D1F]"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-[#86868B] capitalize shrink-0">
                    {status}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right Editor Pane */}
        <div className="lg:col-span-8 p-5 sm:p-6">
          {editing ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
                    {tab}
                  </div>
                  <h2 className="text-sm font-semibold text-[#1D1D1F] mt-0.5">
                    {String(
                      editing.title ?? editing.name ?? editing.question ?? editing.slug ?? "New Item"
                    )}
                  </h2>
                  {toast && (
                    <p className="text-xs text-[#0E7C5B] font-medium mt-1">{toast}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={getPreviewUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-xs font-medium text-[#1D1D1F] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#6E6E73]" /> Preview
                  </a>
                  {editing.id ? (
                    <button
                      type="button"
                      onClick={() => loadVersions(tab, String(editing.id))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-xs font-medium text-[#1D1D1F] transition-colors"
                    >
                      <History className="w-3.5 h-3.5 text-[#6E6E73]" /> History
                    </button>
                  ) : null}
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveItem("draft")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-black/[0.1] hover:bg-[#F5F5F7] text-xs font-medium text-[#1D1D1F] transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" /> Draft
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveItem("published")}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-xs font-semibold transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" /> Publish
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Compact Dynamic Fields */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                {Object.entries(editing)
                  .filter(
                    ([k]) =>
                      ![
                        "id",
                        "createdAt",
                        "updatedAt",
                        "publishedAt",
                        "updatedById",
                        "status",
                      ].includes(k)
                  )
                  .map(([key, val]) => {
                    const isLong =
                      key === "longText" ||
                      key === "content" ||
                      key === "body" ||
                      key === "bio" ||
                      key === "answer" ||
                      key === "heroSubheadline" ||
                      key === "seoDescription";
                    return (
                      <div key={key} className={isLong ? "sm:col-span-2" : ""}>
                        <label className="block text-[11px] font-medium text-[#6E6E73] mb-1 capitalize">
                          {key}
                        </label>
                        {isLong ? (
                          <textarea
                            rows={3}
                            disabled={!canEdit}
                            value={String(val ?? "")}
                            onChange={(e) =>
                              setEditing({ ...editing, [key]: e.target.value })
                            }
                            className="w-full rounded-xl border border-black/[0.08] bg-[#FAFBF9] focus:bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:outline-none focus:border-[#0E7C5B] transition-colors"
                          />
                        ) : key === "scheduledAt" ? (
                          <div className="flex gap-2">
                            <input
                              type="datetime-local"
                              suppressHydrationWarning
                              disabled={!canEdit}
                              value={val ? String(val).slice(0, 16) : ""}
                              onChange={(e) =>
                                setEditing({ ...editing, scheduledAt: e.target.value })
                              }
                              className="w-full rounded-xl border border-black/[0.08] bg-[#FAFBF9] focus:bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:outline-none focus:border-[#0E7C5B]"
                            />
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => saveItem("scheduled")}
                                className="px-3 py-2 rounded-xl bg-[#FF9500] text-white text-xs font-semibold shrink-0"
                              >
                                Schedule
                              </button>
                            )}
                          </div>
                        ) : (
                          <input
                            type={key === "order" ? "number" : "text"}
                            suppressHydrationWarning
                            disabled={!canEdit}
                            value={String(val ?? "")}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                [key]:
                                  key === "order" ? Number(e.target.value) : e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-black/[0.08] bg-[#FAFBF9] focus:bg-white px-3 py-2 text-xs text-[#1D1D1F] focus:outline-none focus:border-[#0E7C5B] transition-colors"
                          />
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Borderless Version History */}
              {versions.length > 0 && (
                <div className="border-t border-black/[0.06] pt-4 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#86868B]">
                    Version History
                  </div>
                  <div className="divide-y divide-black/[0.05] max-h-40 overflow-y-auto">
                    {versions.map((v) => (
                      <div
                        key={v.id}
                        className="py-2 flex items-center justify-between text-xs"
                      >
                        <div className="text-[#424245]">
                          <span className="font-semibold text-[#0E7C5B]">
                            v{v.versionNumber}
                          </span>{" "}
                          · {v.note || "Snapshot"} ·{" "}
                          <span className="text-[#86868B]">
                            {new Date(v.createdAt).toISOString().replace("T", " ").slice(0, 16)} UTC
                          </span>
                        </div>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => rollback(v.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] hover:underline"
                          >
                            <RotateCcw className="w-3 h-3" /> Restore
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-[#6E6E73]">
              Select an item on the left to edit, preview, publish, or restore.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
