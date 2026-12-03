"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

interface LeadRecord {
  id: string;
  orgSize: string;
  interests: string;
  pipeline: string;
  status: string;
  priority: string;
  contact: { id: string; name: string; email: string; title: string | null };
  company: { id: string; name: string; size: string } | null;
  assignedOwner: { id: string; name: string } | null;
  tasks: { id: string }[];
  notifications: { id: string }[];
}

const PIPELINES = ["all", "executive", "partners", "training", "general"];

const PIPELINE_ACCENT: Record<string, string> = {
  executive: "bg-[#007AFF]",
  partners: "bg-[#AF52DE]",
  training: "bg-[#FF9500]",
  general: "bg-[#8E8E93]",
};

export function LeadsClient({
  initialLeads,
}: {
  initialLeads: LeadRecord[];
  users?: unknown[];
  canEdit?: boolean;
}) {
  const [pipeline, setPipeline] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = initialLeads.filter((l) => {
    const matchesPipeline = pipeline === "all" || l.pipeline === pipeline;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      l.contact.name.toLowerCase().includes(q) ||
      l.contact.email.toLowerCase().includes(q) ||
      (l.company?.name ?? "").toLowerCase().includes(q);
    return matchesPipeline && matchesQuery;
  });

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Apple Segmented Pipeline Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-enter">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#EFEFF2] border border-black/[0.05]">
          {PIPELINES.map((p) => {
            const count =
              p === "all"
                ? initialLeads.length
                : initialLeads.filter((l) => l.pipeline === p).length;
            return (
              <button
                key={p}
                onClick={() => setPipeline(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] ${
                  pipeline === p
                    ? "bg-white text-[#1D1D1F] shadow-xs font-semibold"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                {p} <span className="text-[#86868B] font-normal">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, email, company..."
            className="w-full rounded-xl border border-black/[0.08] bg-white pl-8 pr-3 py-2 text-xs text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/25"
          />
        </div>
      </div>

      {/* Full-Width Lead List */}
      <div className="bg-white border border-black/[0.06] rounded-2xl divide-y divide-black/[0.05] overflow-hidden animate-enter">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#86868B]">
            No leads match your filter.
          </div>
        ) : (
          filtered.map((lead, idx) => {
            let ints: string[] = [];
            try {
              ints = JSON.parse(lead.interests);
            } catch {
              ints = [];
            }

            return (
              <Link
                key={lead.id}
                href={`/admin/leads/${lead.id}`}
                style={{ animationDelay: `${idx * 30}ms` }}
                className="animate-enter group relative flex items-center justify-between gap-4 px-6 py-4 hover:bg-[#F5F5F7]/70 transition-colors duration-150"
              >
                <span
                  className={`absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full ${
                    PIPELINE_ACCENT[lead.pipeline] ?? "bg-[#8E8E93]"
                  }`}
                />

                <div className="min-w-0 pl-1.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#1D1D1F] group-hover:text-[#007AFF] transition-colors truncate">
                      {lead.contact.name}
                    </span>
                    <span className="text-xs text-[#6E6E73] truncate">
                      · {lead.company?.name ?? "Independent"}
                    </span>
                  </div>
                  <div className="text-xs text-[#86868B] truncate">
                    {lead.contact.email}
                    {lead.contact.title ? ` · ${lead.contact.title}` : ""} ·{" "}
                    {lead.orgSize}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden md:flex items-center gap-1.5">
                    {ints.map((i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[10px] font-medium text-[#424245]"
                      >
                        {i}
                      </span>
                    ))}
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      lead.priority === "high"
                        ? "bg-[#FF3B30]/10 text-[#FF3B30]"
                        : "bg-[#007AFF]/10 text-[#007AFF]"
                    }`}
                  >
                    {lead.pipeline}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-medium text-[#1D1D1F] capitalize">
                    {lead.status}
                  </span>

                  <ChevronRight className="w-4 h-4 text-[#86868B] group-hover:text-[#007AFF] group-hover:translate-x-0.5 transition-[transform,color] duration-150" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
