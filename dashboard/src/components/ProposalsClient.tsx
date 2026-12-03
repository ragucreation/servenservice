"use client";

import { useMemo, useState } from "react";
import { Plus, FileText, Receipt, X, ArrowRightLeft, Search } from "lucide-react";
import { InvoiceTemplate, type CompanyProfile } from "./InvoiceTemplate";
import { ProposalTemplate } from "./ProposalTemplate";

interface ProposalItem {
  id: string;
  number: string;
  kind: string;
  title: string;
  status: string;
  amount: number;
  currency: string;
  body: string | null;
  createdAt?: string;
  company: { name: string } | null;
}

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "AED", symbol: "AED ", label: "AED" },
  { code: "SGD", symbol: "S$", label: "SGD (S$)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "CAD", symbol: "C$", label: "CAD (C$)" },
  { code: "JPY", symbol: "¥", label: "JPY (¥)" },
];

const CURRENCY_SYMBOL: Record<string, string> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c.symbol])
);

const STATUS_DOT: Record<string, string> = {
  draft: "bg-[#8E8E93]",
  sent: "bg-[#007AFF]",
  accepted: "bg-[#AF52DE]",
  paid: "bg-[#34C759]",
  overdue: "bg-[#FF3B30]",
};

export function ProposalsClient({
  initialProposals,
  companies,
  companyProfile,
  canEdit,
}: {
  initialProposals: ProposalItem[];
  companies: { id: string; name: string }[];
  companyProfile?: CompanyProfile | null;
  canEdit: boolean;
}) {
  const [proposals, setProposals] = useState(initialProposals);
  const [filterKind, setFilterKind] = useState<"all" | "proposal" | "invoice" | "paid">("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [kind, setKind] = useState("proposal");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("18500");
  const [currency, setCurrency] = useState("USD");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ProposalItem | null>(null);

  const counts = useMemo(
    () => ({
      all: proposals.length,
      proposal: proposals.filter((p) => p.kind === "proposal").length,
      invoice: proposals.filter((p) => p.kind === "invoice").length,
      paid: proposals.filter((p) => p.status === "paid").length,
    }),
    [proposals]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return proposals.filter((p) => {
      if (filterKind === "paid" && p.status !== "paid") return false;
      if ((filterKind === "proposal" || filterKind === "invoice") && p.kind !== filterKind) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.number.toLowerCase().includes(q) ||
        (p.company?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [proposals, filterKind, search]);

  async function createDoc(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/crm/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          title,
          amount: Number(amount),
          currency,
          companyId,
        }),
      });
      if (res.ok) {
        const { proposal } = await res.json();
        setProposals((prev) => [
          { ...proposal, company: companies.find((c) => c.id === companyId) ?? null },
          ...prev,
        ]);
        setTitle("");
        setIsModalOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function updateField(id: string, patch: { status?: string; currency?: string }) {
    const res = await fetch("/api/crm/proposals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setProposals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
    }
  }

  async function convertToInvoice(prop: ProposalItem) {
    const res = await fetch("/api/crm/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "invoice",
        title: `Invoice: ${prop.title}`,
        amount: prop.amount,
        currency: prop.currency,
        body: prop.body,
      }),
    });
    if (res.ok) {
      const { proposal } = await res.json();
      setProposals((prev) => [{ ...proposal, company: prop.company }, ...prev]);
    }
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Apple Segmented Filter + Search + New Document Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              ["all", "All", counts.all],
              ["proposal", "Proposals", counts.proposal],
              ["invoice", "Invoices", counts.invoice],
              ["paid", "Paid", counts.paid],
            ] as const
          ).map(([k, label, count]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilterKind(k)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                filterKind === k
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
              placeholder="Filter by title, number, company..."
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
              New Document
            </button>
          )}
        </div>
      </div>

      {/* Apple-Style Grouped Inset List */}
      <div className="bg-white border border-[#E5EAE7] rounded-2xl overflow-hidden shadow-2xs divide-y divide-[#F0F3F1]">
        {visible.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6B7B73]">
            No proposals or invoices match your filter.
          </div>
        ) : (
          visible.map((p) => {
            const sym = CURRENCY_SYMBOL[p.currency] ?? `${p.currency} `;
            const isInvoice = p.kind === "invoice";
            return (
              <div
                key={p.id}
                onClick={() => setPreviewDoc(p)}
                className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
                    isInvoice ? "bg-[#34C759]" : "bg-[#007AFF]"
                  }`}
                />

                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isInvoice
                        ? "bg-emerald-50 text-[#0E7C5B]"
                        : "bg-sky-50 text-[#007AFF]"
                    }`}
                  >
                    {isInvoice ? (
                      <Receipt className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold text-[#0B1F17] tracking-tight truncate">
                        {p.title}
                      </span>
                      <span className="text-xs text-[#7A8B82]">
                        · {p.company?.name ?? "Independent"}
                      </span>
                    </div>
                    <div className="text-xs text-[#6B7B73]">
                      {p.number} · {isInvoice ? "Invoice" : "Proposal"}
                    </div>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-wrap items-center gap-2.5 shrink-0"
                >
                  <span className="text-sm font-semibold text-[#0B1F17] tabular-nums">
                    {sym}
                    {p.amount.toLocaleString("en-US")}{" "}
                    <span className="text-xs font-normal text-[#7A8B82]">{p.currency}</span>
                  </span>

                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F3] px-3 py-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        STATUS_DOT[p.status] ?? "bg-[#8E8E93]"
                      }`}
                    />
                    {canEdit ? (
                      <select
                        value={p.status}
                        onChange={(e) => updateField(p.id, { status: e.target.value })}
                        className="bg-transparent text-[11px] font-medium capitalize text-[#0B1F17] focus:outline-none"
                      >
                        <option value="draft">draft</option>
                        <option value="sent">sent</option>
                        <option value="accepted">accepted</option>
                        <option value="paid">paid</option>
                        <option value="overdue">overdue</option>
                      </select>
                    ) : (
                      <span className="text-[11px] font-medium capitalize text-[#0B1F17]">
                        {p.status}
                      </span>
                    )}
                  </div>

                  {canEdit && p.kind === "proposal" && (
                    <button
                      type="button"
                      onClick={() => convertToInvoice(p)}
                      title="Convert to Invoice"
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-[#007AFF] text-[11px] font-semibold transition-colors"
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      Convert
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Proposal / Invoice Modal */}
      {canEdit && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-doc-title"
        >
          <div className="w-full max-w-md bg-white border border-[#DCE4DF] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EEF2EF]">
              <h2 id="new-doc-title" className="text-sm font-semibold text-[#0B1F17]">
                New Proposal or Invoice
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
            <form onSubmit={createDoc} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm bg-white"
                  >
                    <option value="proposal">Proposal</option>
                    <option value="invoice">Invoice</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Company</label>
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
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Title</label>
                <input
                  required
                  suppressHydrationWarning
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Scope 3 Supply-Chain Audit"
                  className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm bg-white"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Amount ({currency})
                  </label>
                  <input
                    type="number"
                    required
                    suppressHydrationWarning
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                  />
                </div>
              </div>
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
                  {submitting ? "Creating..." : "Create Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Sheet */}
      {previewDoc && (
        <div
          onClick={() => setPreviewDoc(null)}
          className="fixed inset-0 z-50 bg-black/20 backdrop-blur-xs flex justify-end print:bg-white print:block"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet w-full max-w-2xl bg-[#FAF8F4] border-l border-black/[0.08] p-6 space-y-4 shadow-2xl overflow-y-auto print:max-w-none print:border-0 print:shadow-none print:bg-white"
          >
            <div className="flex items-start justify-between gap-2 print:hidden">
              <span className="text-[11px] font-semibold text-[#007AFF]">
                {previewDoc.number} · {previewDoc.kind.toUpperCase()}
              </span>
              <button
                onClick={() => setPreviewDoc(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-full bg-white border border-[#E5EAE7] text-[#6E6E73] hover:text-[#0B1F17]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {previewDoc.kind === "invoice" ? (
              <InvoiceTemplate invoice={previewDoc} companyProfile={companyProfile} />
            ) : (
              <ProposalTemplate proposal={previewDoc} companyProfile={companyProfile} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
