"use client";

import { useMemo, useState } from "react";
import { Building2, Search } from "lucide-react";

interface CompanyItem {
  id: string;
  name: string;
  size: string;
  industry: string | null;
  _count: {
    contacts: number;
    leads: number;
    projects: number;
  };
}

const SIZE_META: Record<string, { label: string; badgeClass: string; accentClass: string }> = {
  large_enterprise: {
    label: "Large Enterprise",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    accentClass: "bg-[#007AFF]",
  },
  supply_chain_esg: {
    label: "Supply Chain ESG",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
    accentClass: "bg-[#FF9500]",
  },
  sme: {
    label: "SME",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accentClass: "bg-[#0E7C5B]",
  },
  startup: {
    label: "Startup",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    accentClass: "bg-[#AF52DE]",
  },
};

export function CompaniesClient({ initialCompanies }: { initialCompanies: CompanyItem[] }) {
  const [segment, setSegment] = useState<string>("all");
  const [search, setSearch] = useState("");

  const counts = useMemo(
    () => ({
      all: initialCompanies.length,
      large_enterprise: initialCompanies.filter((c) => c.size === "large_enterprise").length,
      sme: initialCompanies.filter((c) => c.size === "sme").length,
      supply_chain_esg: initialCompanies.filter((c) => c.size === "supply_chain_esg").length,
      startup: initialCompanies.filter((c) => c.size === "startup").length,
    }),
    [initialCompanies]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialCompanies.filter((c) => {
      if (segment !== "all" && c.size !== segment) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.industry ?? "").toLowerCase().includes(q) ||
        c.size.toLowerCase().includes(q)
      );
    });
  }, [initialCompanies, segment, search]);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              ["all", "All", counts.all],
              ["large_enterprise", "Enterprise", counts.large_enterprise],
              ["sme", "SME", counts.sme],
              ["supply_chain_esg", "Supply Chain", counts.supply_chain_esg],
              ["startup", "Startup", counts.startup],
            ] as const
          ).map(([k, label, count]) => (
            <button
              key={k}
              type="button"
              onClick={() => setSegment(k)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                segment === k
                  ? "bg-white text-[#0B1F17] font-semibold shadow-xs"
                  : "text-[#5E6E66] hover:text-[#0B1F17] font-medium"
              }`}
            >
              <span>{label}</span>
              <span className="text-[11px] text-[#7A8B82] font-normal">({count})</span>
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
            placeholder="Filter by organisation or industry..."
            className="w-64 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#0B1F17] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5EAE7] rounded-2xl overflow-hidden shadow-2xs divide-y divide-[#F0F3F1]">
        {visible.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6B7B73]">
            No companies match your filter.
          </div>
        ) : (
          visible.map((c) => {
            const meta = SIZE_META[c.size] ?? {
              label: c.size,
              badgeClass: "bg-[#F1F5F3] text-[#4B5B53] border-[#DCE4DF]",
              accentClass: "bg-[#8E8E93]",
            };
            return (
              <div
                key={c.id}
                className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${meta.accentClass}`}
                />

                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#F4F7F5] text-[#0E7C5B] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[15px] font-semibold text-[#0B1F17] tracking-tight truncate">
                      {c.name}
                    </div>
                    <div className="text-xs text-[#6B7B73]">
                      {c.industry || "General ESG Advisory"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full border text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#0B1F17]">
                    {c._count.contacts} {c._count.contacts === 1 ? "contact" : "contacts"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#0B1F17]">
                    {c._count.leads} {c._count.leads === 1 ? "lead" : "leads"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#0B1F17]">
                    {c._count.projects} {c._count.projects === 1 ? "project" : "projects"}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
