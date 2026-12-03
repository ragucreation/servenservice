"use client";

import { useMemo, useState } from "react";
import { Building2, Mail, Search } from "lucide-react";

interface ContactItem {
  id: string;
  name: string;
  email: string;
  title: string | null;
  company: { name: string } | null;
  _count: {
    leads: number;
  };
}

export function ContactsClient({ initialContacts }: { initialContacts: ContactItem[] }) {
  const [filter, setFilter] = useState<"all" | "linked" | "multi">("all");
  const [search, setSearch] = useState("");

  const counts = useMemo(
    () => ({
      all: initialContacts.length,
      linked: initialContacts.filter((c) => Boolean(c.company)).length,
      multi: initialContacts.filter((c) => c._count.leads > 1).length,
    }),
    [initialContacts]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialContacts.filter((c) => {
      if (filter === "linked" && !c.company) return false;
      if (filter === "multi" && c._count.leads <= 1) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.title ?? "").toLowerCase().includes(q) ||
        (c.company?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [initialContacts, filter, search]);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              ["all", "All", counts.all],
              ["linked", "With Company", counts.linked],
              ["multi", "Repeat Leads", counts.multi],
            ] as const
          ).map(([k, label, count]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                filter === k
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
            placeholder="Filter by name, email, company..."
            className="w-64 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#0B1F17] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5EAE7] rounded-2xl overflow-hidden shadow-2xs divide-y divide-[#F0F3F1]">
        {visible.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6B7B73]">
            No contacts match your filter.
          </div>
        ) : (
          visible.map((c) => (
            <div
              key={c.id}
              className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors"
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
                  c.company ? "bg-[#0E7C5B]" : "bg-[#8E8E93]"
                }`}
              />

              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-semibold text-[#0B1F17] tracking-tight">
                    {c.name}
                  </span>
                  {c.title && <span className="text-xs text-[#7A8B82]">· {c.title}</span>}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#6B7B73]">
                  <Mail className="w-3.5 h-3.5 text-[#7A8B82]" />
                  <span>{c.email}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0E7C5B] text-[11px] font-medium">
                  <Building2 className="w-3 h-3" />
                  {c.company?.name || "Independent"}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F1F5F3] text-[11px] font-medium text-[#0B1F17]">
                  {c._count.leads} {c._count.leads === 1 ? "lead" : "leads"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
