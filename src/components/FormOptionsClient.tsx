"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";

interface FormOpt {
  id: string;
  group: string;
  value: string;
  label: string;
  description: string | null;
  order: number;
  active: boolean;
}

export function FormOptionsClient({
  initialOptions,
  canEdit,
}: {
  initialOptions: FormOpt[];
  canEdit: boolean;
}) {
  const [options, setOptions] = useState(initialOptions);
  const [tab, setTab] = useState<"all" | "org_size" | "esg_interest">("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [group, setGroup] = useState("org_size");
  const [value, setValue] = useState("");
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const counts = useMemo(
    () => ({
      all: options.length,
      org_size: options.filter((o) => o.group === "org_size").length,
      esg_interest: options.filter((o) => o.group === "esg_interest").length,
    }),
    [options]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return options.filter((o) => {
      if (tab !== "all" && o.group !== tab) return false;
      if (!q) return true;
      return (
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [options, tab, search]);

  async function saveOption(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/form-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group,
          value,
          label,
          description,
          order: options.length + 1,
        }),
      });
      if (res.ok) {
        const { option } = await res.json();
        setOptions((prev) => [...prev.filter((o) => o.id !== option.id), option]);
        setValue("");
        setLabel("");
        setDescription("");
        setIsModalOpen(false);
      }
    } finally {
      setSaving(false);
    }
  }

  async function removeOption(id: string) {
    const res = await fetch(`/api/admin/form-options?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setOptions((prev) => prev.filter((o) => o.id !== id));
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Apple Segmented Tabs + Search + Add */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-enter">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              ["all", "All", counts.all],
              ["org_size", "Org Size", counts.org_size],
              ["esg_interest", "ESG Interests", counts.esg_interest],
            ] as const
          ).map(([k, lbl, count]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                tab === k
                  ? "bg-white text-[#1D1D1F] font-semibold shadow-xs"
                  : "text-[#5E6E66] hover:text-[#1D1D1F] font-medium"
              }`}
            >
              <span>{lbl}</span>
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
              placeholder="Filter options..."
              className="w-56 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#1D1D1F] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              New Option
            </button>
          )}
        </div>
      </div>

      {/* Grouped Inset List */}
      <div className="bg-white border border-black/[0.06] rounded-2xl overflow-hidden shadow-2xs divide-y divide-black/[0.05] animate-enter">
        {visible.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6E6E73]">
            No form options match your filter.
          </div>
        ) : (
          visible.map((opt) => {
            const isOrg = opt.group === "org_size";
            return (
              <div
                key={opt.id}
                className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
                    isOrg ? "bg-[#007AFF]" : "bg-[#0E7C5B]"
                  }`}
                />

                <div className="min-w-0 space-y-0.5">
                  <div className="text-[15px] font-semibold text-[#1D1D1F] tracking-tight">
                    {opt.label}
                  </div>
                  <div className="text-xs text-[#6E6E73]">
                    {opt.description || "Shown on public contact form"}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-medium ${
                      isOrg
                        ? "bg-sky-50 text-[#007AFF]"
                        : "bg-emerald-50 text-[#0E7C5B]"
                    }`}
                  >
                    {isOrg ? "Org Size" : "ESG Interest"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#F5F5F7] text-[11px] font-mono text-[#424245]">
                    {opt.value}
                  </span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeOption(opt.id)}
                      aria-label={`Delete ${opt.label}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Option Modal */}
      {canEdit && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-option-title"
        >
          <div className="w-full max-w-md bg-white border border-black/[0.08] rounded-2xl shadow-xl overflow-hidden animate-enter">
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.06]">
              <h2 id="new-option-title" className="text-sm font-semibold text-[#1D1D1F]">
                New Form Option
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-[#6E6E73] hover:bg-[#F5F5F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveOption} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Field Group
                </label>
                <select
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm bg-white"
                >
                  <option value="org_size">Org Size (Radio)</option>
                  <option value="esg_interest">ESG Interest (Multi-select)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Key / Value
                </label>
                <input
                  required
                  suppressHydrationWarning
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. public_sector"
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Display Label
                </label>
                <input
                  required
                  suppressHydrationWarning
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Public Sector / Municipality"
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Helper Text
                </label>
                <input
                  suppressHydrationWarning
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.1] text-xs font-medium text-[#424245] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E7C5B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {saving ? "Saving..." : "Save Option"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
