"use client";

import { useMemo, useState } from "react";
import {
  ChevronRight,
  Download,
  FileJson,
  Search,
  ShieldAlert,
  UserCheck,
  X,
  Clock,
} from "lucide-react";

export interface AuditLogItem {
  id: string;
  userEmail: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata: string | null;
  createdAt: string;
}

const ACTION_META: Record<
  string,
  { label: string; badgeClass: string; accentClass: string }
> = {
  create: {
    label: "Create",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accentClass: "bg-[#34C759]",
  },
  publish: {
    label: "Publish",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accentClass: "bg-[#0E7C5B]",
  },
  update: {
    label: "Update",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    accentClass: "bg-[#007AFF]",
  },
  rollback: {
    label: "Rollback",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
    accentClass: "bg-[#FF9500]",
  },
  delete: {
    label: "Delete",
    badgeClass: "bg-red-50 text-red-700 border-red-200/80",
    accentClass: "bg-[#FF3B30]",
  },
  login: {
    label: "Login",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    accentClass: "bg-[#AF52DE]",
  },
  lead_intake: {
    label: "Lead Intake",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    accentClass: "bg-[#5856D6]",
  },
};

const ACTION_FILTERS = [
  "all",
  "create",
  "update",
  "publish",
  "delete",
  "rollback",
  "login",
  "lead_intake",
] as const;

function formatUtcTimestamp(iso: string) {
  return iso.replace("T", " ").slice(0, 19) + " UTC";
}

function formatMetadata(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export function AuditLogClient({ initialLogs }: { initialLogs: AuditLogItem[] }) {
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [entityFilter, setEntityFilter] = useState<string>("all");
  const [actorFilter, setActorFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const entityTypes = useMemo(
    () => Array.from(new Set(initialLogs.map((l) => l.entityType))).sort(),
    [initialLogs]
  );

  const actors = useMemo(
    () => Array.from(new Set(initialLogs.map((l) => l.userEmail))).sort(),
    [initialLogs]
  );

  const actionCounts = useMemo(() => {
    const map: Record<string, number> = { all: initialLogs.length };
    for (const log of initialLogs) {
      map[log.action] = (map[log.action] ?? 0) + 1;
    }
    return map;
  }, [initialLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialLogs.filter((l) => {
      if (actionFilter !== "all" && l.action !== actionFilter) return false;
      if (entityFilter !== "all" && l.entityType !== entityFilter) return false;
      if (actorFilter !== "all" && l.userEmail !== actorFilter) return false;
      if (!q) return true;
      return (
        l.summary.toLowerCase().includes(q) ||
        l.userEmail.toLowerCase().includes(q) ||
        l.entityType.toLowerCase().includes(q) ||
        l.entityId.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        (l.metadata ?? "").toLowerCase().includes(q)
      );
    });
  }, [initialLogs, actionFilter, entityFilter, actorFilter, search]);

  const criticalCount = useMemo(
    () =>
      filtered.filter((l) => l.action === "delete" || l.action === "rollback").length,
    [filtered]
  );

  function exportCsv() {
    const headers = [
      "Timestamp (UTC)",
      "Actor Email",
      "Actor Role",
      "Action",
      "Entity Type",
      "Entity ID",
      "Summary",
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [
        formatUtcTimestamp(l.createdAt),
        l.userEmail,
        l.userRole,
        l.action,
        l.entityType,
        l.entityId,
        l.summary,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      {/* Compact Inline Telemetry Strip (No Boxes) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E6E73] animate-enter">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#007AFF]" />
            Showing <strong className="text-[#1D1D1F] font-semibold">{filtered.length}</strong>{" "}
            of {initialLogs.length} events
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#0E7C5B]" />
            <strong className="text-[#1D1D1F] font-semibold">{actors.length}</strong> actors
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-[#FF9500]" />
            <strong className="text-[#1D1D1F] font-semibold">{criticalCount}</strong>{" "}
            deletes / rollbacks
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] hover:bg-[#F5F5F7] text-[11px] font-medium text-[#1D1D1F] transition-colors shadow-2xs"
          >
            <Download className="w-3 h-3 text-[#0E7C5B]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] hover:bg-[#F5F5F7] text-[11px] font-medium text-[#1D1D1F] transition-colors shadow-2xs"
          >
            <FileJson className="w-3 h-3 text-[#007AFF]" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Apple Segmented Action Filter + Entity/Actor Filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-enter">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {ACTION_FILTERS.map((key) => {
            const count = actionCounts[key] ?? 0;
            if (key !== "all" && count === 0) return null;
            const active = actionFilter === key;
            const label = key === "all" ? "All" : ACTION_META[key]?.label ?? key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActionFilter(key)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs transition-all ${
                  active
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-xs"
                    : "text-[#5E6E66] hover:text-[#1D1D1F] font-medium"
                }`}
              >
                <span>{label}</span>
                <span className="text-[11px] text-[#7A8B82] font-normal">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by entity type"
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="rounded-full border border-[#E2E8E4] bg-white px-3.5 py-1.5 text-xs text-[#1D1D1F] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
          >
            <option value="all">All Entities</option>
            {entityTypes.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by actor"
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="rounded-full border border-[#E2E8E4] bg-white px-3.5 py-1.5 text-xs text-[#1D1D1F] shadow-2xs focus:outline-none focus:border-[#0E7C5B] max-w-[180px]"
          >
            <option value="all">All Actors</option>
            {actors.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              suppressHydrationWarning
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search summary, actor, ID..."
              className="w-56 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#1D1D1F] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
        </div>
      </div>

      {/* Grouped Inset Activity Timeline */}
      <div className="bg-white border border-black/[0.06] rounded-2xl overflow-hidden shadow-2xs divide-y divide-black/[0.05] animate-enter">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-[#6E6E73]">
            No audit events match your current filters.
          </div>
        ) : (
          filtered.map((log) => {
            const meta = ACTION_META[log.action] ?? {
              label: log.action,
              badgeClass: "bg-[#F5F5F7] text-[#424245] border-black/[0.08]",
              accentClass: "bg-[#8E8E93]",
            };
            return (
              <button
                key={log.id}
                type="button"
                onClick={() => setSelectedLog(log)}
                className="w-full text-left group relative flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 pl-6 hover:bg-[#FAFBF9] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${meta.accentClass}`}
                />

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[13px] font-semibold text-[#1D1D1F] tracking-tight truncate">
                    {log.summary}
                  </div>
                  <div className="text-[11px] text-[#6E6E73] flex flex-wrap items-center gap-x-2">
                    <span className="font-medium text-[#424245]">{log.userEmail}</span>
                    <span className="capitalize text-[#86868B]">({log.userRole})</span>
                    <span>·</span>
                    <span className="font-mono text-[10px] text-[#86868B]">
                      {log.entityType}#{log.entityId.slice(0, 10)}
                    </span>
                    <span>·</span>
                    <span>{formatUtcTimestamp(log.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wide ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-medium text-[#424245]">
                    {log.entityType}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#86868B] group-hover:text-[#1D1D1F] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Event Inspector Slide-Over */}
      {selectedLog && (
        <div
          onClick={() => setSelectedLog(null)}
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet w-full max-w-md bg-white border-l border-black/[0.08] p-6 space-y-5 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
                  Audit Event Inspector
                </span>
                <h3 className="text-sm font-semibold text-[#1D1D1F] mt-1 leading-snug">
                  {selectedLog.summary}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close inspector"
                className="p-1.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="divide-y divide-black/[0.06] text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Timestamp</dt>
                <dd className="font-mono text-[#1D1D1F]">
                  {formatUtcTimestamp(selectedLog.createdAt)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Actor</dt>
                <dd className="font-medium text-[#1D1D1F] text-right">
                  {selectedLog.userEmail} ({selectedLog.userRole})
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Action</dt>
                <dd className="font-semibold capitalize text-[#1D1D1F]">
                  {selectedLog.action}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Entity</dt>
                <dd className="font-mono text-[#1D1D1F]">{selectedLog.entityType}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Entity ID</dt>
                <dd className="font-mono text-[#424245] break-all text-right">
                  {selectedLog.entityId}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#6E6E73]">Log ID</dt>
                <dd className="font-mono text-[#86868B] break-all text-right">
                  {selectedLog.id}
                </dd>
              </div>
            </dl>

            <div className="space-y-1.5 pt-2 border-t border-black/[0.06]">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
                Metadata Payload
              </div>
              <pre className="rounded-xl bg-[#FAFBF9] border border-black/[0.06] p-3.5 text-[11px] font-mono text-[#1D1D1F] overflow-x-auto whitespace-pre-wrap">
                {formatMetadata(selectedLog.metadata) ?? "No extra metadata attached."}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
