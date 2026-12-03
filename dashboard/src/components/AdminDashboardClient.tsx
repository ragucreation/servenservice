"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CalendarClock,
  CheckCircle2,
  X,
  ArrowUpRight,
  Loader2,
} from "lucide-react";

interface LeadRow {
  id: string;
  contactName: string;
  contactEmail: string;
  contactTitle: string;
  companyName: string;
  orgSize: string;
  pipeline: string;
  status: string;
  priority: string;
  interests: string[];
  message: string | null;
  aiSummary: string | null;
  aiProposalDraft: string | null;
}

interface ActionItem {
  id: string;
  title: string;
  meta: string;
  href: string;
  urgent: boolean;
}

interface ProjectSummary {
  id: string;
  code: string;
  name: string;
  framework: string;
  progress: number;
  companyName: string;
}

interface NotificationSummary {
  id: string;
  channel: string;
  subject: string;
  recipient: string;
  status: string;
}

interface AuditSummary {
  id: string;
  summary: string;
  action: string;
  userEmail: string;
}

const PIPELINE_ACCENT: Record<string, string> = {
  executive: "bg-[#007AFF]",
  partners: "bg-[#AF52DE]",
  training: "bg-[#FF9500]",
  general: "bg-[#8E8E93]",
};

const STATUS_DOT: Record<string, string> = {
  new: "bg-[#007AFF]",
  contacted: "bg-[#5AC8FA]",
  qualified: "bg-[#FF9500]",
  proposal: "bg-[#AF52DE]",
  won: "bg-[#34C759]",
  lost: "bg-[#FF3B30]",
};

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost"];

export function AdminDashboardClient({
  initialLeads,
  pipelineValue,
  projectCount,
  serviceCount,
  actionsQueue,
  projects,
  recentNotifications,
  recentAudits,
  canEdit,
}: {
  initialLeads: LeadRow[];
  pipelineValue: number;
  projectCount: number;
  serviceCount: number;
  actionsQueue: ActionItem[];
  projects: ProjectSummary[];
  recentNotifications: NotificationSummary[];
  recentAudits: AuditSummary[];
  canEdit: boolean;
}) {
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [segment, setSegment] = useState<"all" | "executive" | "partners" | "training">("all");
  const [sheetLead, setSheetLead] = useState<LeadRow | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const visibleLeads = leads.filter(
    (l) => segment === "all" || l.pipeline === segment
  );

  async function updateLeadStatus(id: string, status: string) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    if (sheetLead?.id === id) setSheetLead({ ...sheetLead, status });

    await fetch(`/api/crm/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function runAiBrief(lead: LeadRow) {
    setAiBusy(true);
    try {
      const res = await fetch(`/api/crm/leads/${lead.id}/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "both" }),
      });
      if (res.ok) {
        const data = await res.json();
        const updated = {
          ...lead,
          aiSummary: data.aiSummary ?? lead.aiSummary,
          aiProposalDraft: data.aiProposalDraft ?? lead.aiProposalDraft,
        };
        setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
        setSheetLead(updated);
      }
    } finally {
      setAiBusy(false);
    }
  }

  const wonCount = leads.filter((l) => l.status === "won" || l.status === "proposal").length;
  const activeRate = leads.length > 0 ? Math.round((wonCount / leads.length) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title + Apple Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4 animate-enter">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            CRM Overview
          </h1>
          <p className="text-xs text-[#6E6E73] mt-0.5">
            Click any lead to inspect, update stage inline, or generate an AI proposal brief.
          </p>
        </div>

        {/* Segmented Control */}
        <div className="inline-flex p-1 rounded-xl bg-[#EFEFF2] border border-black/[0.04]">
          {(
            [
              ["all", "All"],
              ["executive", "Executive"],
              ["partners", "Partners"],
              ["training", "Training"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSegment(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-[background-color,color,box-shadow] duration-150 ${
                segment === key
                  ? "bg-white text-[#1D1D1F] shadow-xs font-semibold"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Clean KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Leads",
            value: leads.length,
            sub: `${leads.filter((l) => l.priority === "high").length} high priority`,
            href: "/admin/leads",
          },
          {
            label: "Pipeline Value",
            value: `$${pipelineValue.toLocaleString("en-US")}`,
            sub: `${activeRate}% in proposal / won`,
            href: "/admin/proposals",
          },
          {
            label: "Active Projects",
            value: projectCount,
            sub: "ESG delivery",
            href: "/admin/projects",
          },
          {
            label: "CMS Services",
            value: `${serviceCount} / 13`,
            sub: "Live on public site",
            href: "/admin/content",
          },
        ].map((kpi, idx) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            style={{ animationDelay: `${idx * 40}ms` }}
            className="animate-enter hover-lift rounded-2xl bg-white border border-black/[0.06] p-5 space-y-1.5"
          >
            <div className="text-xs font-medium text-[#6E6E73]">{kpi.label}</div>
            <div className="text-2xl font-semibold tracking-tight text-[#1D1D1F] tabular-nums">
              {kpi.value}
            </div>
            <div className="text-[11px] text-[#86868B]">{kpi.sub}</div>
          </Link>
        ))}
      </div>

      {/* Main Split: Modular Leads List (8 cols) + Action Queue (4 cols) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Inbound Leads + Active Projects + Alerts & Audit */}
        <div className="lg:col-span-8 space-y-5">
          {/* Modular Leads List with 3px Accent Bar & Inline Stage Editing */}
          <div
            style={{ animationDelay: "160ms" }}
            className="animate-enter bg-white border border-black/[0.06] rounded-2xl overflow-hidden"
          >
          <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1D1D1F]">
              Inbound Leads ({visibleLeads.length})
            </span>
            <Link
              href="/admin/leads"
              className="text-xs font-medium text-[#007AFF] hover:underline inline-flex items-center gap-0.5"
            >
              Full pipeline <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-black/[0.05]">
            {visibleLeads.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#86868B]">
                No leads in this pipeline segment yet.
              </div>
            ) : (
              visibleLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => setSheetLead(lead)}
                  className="group relative flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F5F5F7]/70 transition-colors cursor-pointer"
                >
                  {/* 3px Attio-style semantic accent bar */}
                  <span
                    className={`absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full ${
                      PIPELINE_ACCENT[lead.pipeline] ?? "bg-[#8E8E93]"
                    }`}
                  />

                  <div className="min-w-0 pl-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#1D1D1F] truncate">
                        {lead.contactName}
                      </span>
                      <span className="text-xs text-[#86868B] truncate">
                        · {lead.companyName}
                      </span>
                    </div>
                    <div className="text-xs text-[#6E6E73] truncate mt-0.5">
                      {lead.contactTitle ? `${lead.contactTitle} · ` : ""}
                      {lead.contactEmail}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline-block text-[11px] font-medium text-[#6E6E73] capitalize">
                      {lead.pipeline}
                    </span>

                    {/* Inline Stage Dropdown (stops click propagation) */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] px-2.5 py-1"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          STATUS_DOT[lead.status] ?? "bg-[#8E8E93]"
                        }`}
                      />
                      {canEdit ? (
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                          className="bg-transparent text-[11px] font-medium text-[#1D1D1F] capitalize focus:outline-none cursor-pointer"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[11px] font-medium capitalize">
                          {lead.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

          {/* Active ESG Projects */}
          <div className="bg-white border border-black/[0.06] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1D1D1F]">
                Active ESG Projects ({projects.length})
              </span>
              <Link
                href="/admin/projects"
                className="text-xs font-medium text-[#007AFF] hover:underline inline-flex items-center gap-0.5"
              >
                All projects <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  href="/admin/projects"
                  className="hover-lift rounded-xl bg-[#FBFBFD] border border-black/[0.06] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-semibold text-[#007AFF]">
                      {p.code} · {p.framework}
                    </span>
                    <span className="text-[11px] font-semibold text-[#1D1D1F]">{p.progress}%</span>
                  </div>
                  <div className="text-xs font-semibold text-[#1D1D1F] truncate">{p.name}</div>
                  <div className="text-[11px] text-[#6E6E73] truncate">{p.companyName}</div>
                  <div className="h-1.5 rounded-full bg-[#EFEFF2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007AFF]"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Alerts & Audit Log */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white border border-black/[0.06] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1D1D1F]">
                  Recent Alerts &amp; Outreach
                </span>
                <Link href="/admin/leads" className="text-[11px] font-medium text-[#007AFF] hover:underline">
                  Leads
                </Link>
              </div>
              <div className="divide-y divide-black/[0.05]">
                {recentNotifications.map((n) => (
                  <div key={n.id} className="py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1D1D1F] truncate">{n.subject}</span>
                      <span className="text-[10px] uppercase font-semibold text-[#007AFF] shrink-0">
                        {n.channel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#86868B] truncate">
                      {n.recipient} · {n.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-black/[0.06] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1D1D1F]">Audit Activity</span>
                <Link
                  href="/admin/audit-log"
                  className="text-[11px] font-medium text-[#007AFF] hover:underline"
                >
                  Full log
                </Link>
              </div>
              <div className="divide-y divide-black/[0.05]">
                {recentAudits.map((a) => (
                  <div key={a.id} className="py-2 text-xs">
                    <div className="font-medium text-[#1D1D1F] truncate">{a.summary}</div>
                    <div className="text-[11px] text-[#86868B] truncate">
                      {a.userEmail} · {a.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Action Queue & Quick Access */}
        <div
          style={{ animationDelay: "200ms" }}
          className="animate-enter lg:col-span-4 space-y-4"
        >
          <div className="bg-white border border-black/[0.06] rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#1D1D1F]">Next Actions</h2>
              <Link
                href="/admin/compliance"
                className="text-[11px] font-medium text-[#007AFF] hover:underline"
              >
                Calendar
              </Link>
            </div>

            <div className="space-y-2">
              {actionsQueue.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="hover-lift block rounded-xl bg-[#FBFBFD] border border-black/[0.05] p-3 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#1D1D1F]">
                    {item.urgent ? (
                      <CalendarClock className="w-3.5 h-3.5 text-[#FF9500] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759] shrink-0" />
                    )}
                    <span className="truncate">{item.title}</span>
                  </div>
                  <div className="text-[11px] text-[#86868B] pl-5.5">{item.meta}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white border border-black/[0.06] rounded-2xl p-5 space-y-2.5">
            <div className="text-xs font-semibold text-[#1D1D1F]">Pipeline Color Key</div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-[#6E6E73]">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#007AFF]" /> Executive
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#AF52DE]" /> Partners
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FF9500]" /> Training
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#8E8E93]" /> General
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Apple Slide-Over Inspector Sheet */}
      {sheetLead && (
        <div
          onClick={() => setSheetLead(null)}
          className="fixed inset-0 z-50 bg-black/15 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet w-full max-w-md bg-white/95 backdrop-blur-2xl border-l border-black/[0.08] p-6 flex flex-col justify-between gap-6 shadow-2xl overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#007AFF]">
                    {sheetLead.pipeline} pipeline
                  </span>
                  <h2 className="text-xl font-semibold text-[#1D1D1F] mt-0.5">
                    {sheetLead.contactName}
                  </h2>
                  <p className="text-xs text-[#6E6E73]">
                    {sheetLead.contactTitle ? `${sheetLead.contactTitle} · ` : ""}
                    {sheetLead.companyName}
                  </p>
                  <p className="text-xs font-mono text-[#86868B] mt-0.5">
                    {sheetLead.contactEmail}
                  </p>
                </div>
                <button
                  onClick={() => setSheetLead(null)}
                  className="p-1.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {sheetLead.message && (
                <div className="rounded-xl bg-[#F5F5F7] p-3.5 text-xs text-[#1D1D1F] leading-relaxed">
                  {sheetLead.message}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {sheetLead.interests.map((i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-[11px] font-medium"
                  >
                    {i}
                  </span>
                ))}
              </div>

              {/* Inline AI Summary & Proposal Brief */}
              <div className="rounded-2xl border border-black/[0.06] bg-[#FBFBFD] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                    <Sparkles className="w-3.5 h-3.5 text-[#AF52DE]" />
                    AI Brief &amp; Proposal
                  </span>
                  {canEdit && (
                    <button
                      onClick={() => runAiBrief(sheetLead)}
                      disabled={aiBusy}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white text-[11px] font-medium hover:bg-black disabled:opacity-50"
                    >
                      {aiBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                      {sheetLead.aiSummary ? "Refresh AI" : "Generate"}
                    </button>
                  )}
                </div>

                {sheetLead.aiSummary ? (
                  <p className="text-xs text-[#424245] whitespace-pre-line leading-relaxed">
                    {sheetLead.aiSummary}
                  </p>
                ) : (
                  <p className="text-xs text-[#86868B]">
                    Click Generate to summarize this lead and draft an ESG advisory scope.
                  </p>
                )}

                {sheetLead.aiProposalDraft && (
                  <div className="pt-2 border-t border-black/[0.06] text-[11px] text-[#424245] whitespace-pre-line max-h-40 overflow-y-auto">
                    {sheetLead.aiProposalDraft}
                  </div>
                )}
              </div>
            </div>

            <Link
              href="/admin/leads"
              className="w-full text-center py-2.5 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold transition-colors"
            >
              Open Full Lead Pipeline
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
