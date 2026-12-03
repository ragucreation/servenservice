"use client";

import { useMemo, useState } from "react";
import { Plus, CheckCircle2, Search, CalendarClock, X } from "lucide-react";

interface ComplianceItem {
  id: string;
  title: string;
  framework: string;
  category: string;
  dueDate: string;
  status: string;
  notes: string | null;
  company: { name: string } | null;
}

export function ComplianceClient({
  initialEvents,
  companies,
  canEdit,
}: {
  initialEvents: ComplianceItem[];
  companies: { id: string; name: string }[];
  canEdit: boolean;
}) {
  const [events, setEvents] = useState(initialEvents);
  const [filterStatus, setFilterStatus] = useState<"all" | "upcoming" | "completed">("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [framework, setFramework] = useState("BRSR");
  const [dueDate, setDueDate] = useState("");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);

  const counts = useMemo(
    () => ({
      all: events.length,
      upcoming: events.filter((ev) => ev.status !== "completed").length,
      completed: events.filter((ev) => ev.status === "completed").length,
    }),
    [events]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const isDone = ev.status === "completed";
      if (filterStatus === "upcoming" && isDone) return false;
      if (filterStatus === "completed" && !isDone) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.framework.toLowerCase().includes(q) ||
        (ev.company?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, filterStatus, search]);

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/crm/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, framework, dueDate, companyId }),
      });
      if (res.ok) {
        const { event } = await res.json();
        setEvents((prev) => [
          ...prev,
          {
            ...event,
            company: companies.find((c) => c.id === companyId) ?? null,
          },
        ]);
        setTitle("");
        setDueDate("");
        setIsModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function markComplete(id: string) {
    const res = await fetch("/api/crm/compliance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "completed" }),
    });
    if (res.ok) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? { ...ev, status: "completed" } : ev))
      );
    }
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Apple Segmented Filter + Search + Add Deadline */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              ["all", "All", counts.all],
              ["upcoming", "Upcoming", counts.upcoming],
              ["completed", "Completed", counts.completed],
            ] as const
          ).map(([k, label, count]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilterStatus(k)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                filterStatus === k
                  ? "bg-white text-[#0B1F17] font-semibold shadow-xs"
                  : "text-[#5E6E66] hover:text-[#0B1F17] font-medium"
              }`}
            >
              <span>{label}</span>
              <span className="text-[11px] text-[#7A8B82] font-normal">({count})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              suppressHydrationWarning
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by milestone, framework, client..."
              className="w-64 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#0B1F17] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Deadline
            </button>
          )}
        </div>
      </div>

      {/* Apple-Style Grouped Inset List */}
      <div className="bg-white border border-[#E5EAE7] rounded-2xl overflow-hidden shadow-2xs divide-y divide-[#F0F3F1]">
        {visible.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6B7B73]">
            No compliance deadlines match your filter.
          </div>
        ) : (
          visible.map((ev) => {
            const isCompleted = ev.status === "completed";
            return (
              <div
                key={ev.id}
                className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
                    isCompleted ? "bg-[#34C759]" : "bg-[#FF9500]"
                  }`}
                />

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-[#0B1F17] tracking-tight">
                      {ev.title}
                    </span>
                    <span className="text-xs text-[#7A8B82]">
                      · {ev.company?.name ?? "All Clients"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#6B7B73]">
                    <CalendarClock className="w-3.5 h-3.5 text-[#7A8B82]" />
                    <span>Due {new Date(ev.dueDate).toISOString().slice(0, 10)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0E7C5B] text-[11px] font-semibold">
                    {ev.framework}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium capitalize ${
                      isCompleted
                        ? "bg-[#F1F5F3] text-[#0B1F17]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isCompleted ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {ev.status}
                  </span>

                  {canEdit && !isCompleted && (
                    <button
                      type="button"
                      onClick={() => markComplete(ev.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFF6F2] hover:bg-emerald-100 text-[#0E7C5B] text-[11px] font-semibold transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Deadline Modal */}
      {canEdit && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-deadline-title"
        >
          <div className="w-full max-w-md bg-white border border-[#DCE4DF] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EEF2EF]">
              <h2 id="new-deadline-title" className="text-sm font-semibold text-[#0B1F17]">
                Add Compliance Deadline
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-[#5E6E66] hover:bg-[#F3F6F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={addEvent} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Compliance Milestone</label>
                <input
                  required
                  suppressHydrationWarning
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Q2 Scope 1-2 Assurance Sign-off"
                  className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Framework</label>
                  <select
                    value={framework}
                    onChange={(e) => setFramework(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm bg-white"
                  >
                    <option value="BRSR">BRSR</option>
                    <option value="CSRD">CSRD</option>
                    <option value="GRI">GRI</option>
                    <option value="ISO 14064">ISO 14064</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    suppressHydrationWarning
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {companies.length > 0 && (
                <div>
                  <label className="block text-xs font-medium mb-1">Client Company</label>
                  <select
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm bg-white"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD6D0] text-xs font-medium text-[#4B5B53] hover:bg-[#F7F9F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E7C5B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  {submitting ? "Adding..." : "Add Deadline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
