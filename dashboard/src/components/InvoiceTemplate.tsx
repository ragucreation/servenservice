"use client";

import { Printer } from "lucide-react";

export interface InvoiceData {
  id: string;
  number: string;
  title: string;
  status: string;
  amount: number;
  currency: string;
  body: string | null;
  createdAt?: string;
  company: { name: string } | null;
}

export interface CompanyProfile {
  companyName: string;
  legalName: string;
  industry?: string;
  websiteUrl?: string;
  address?: string;
  registeredAddress?: string;
  cin?: string;
  gstin?: string;
  dpiit?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  SGD: "S$",
  AUD: "A$",
  CAD: "C$",
  JPY: "¥",
};

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-[#34C759]/12 text-[#248A3D]",
  sent: "bg-[#007AFF]/10 text-[#007AFF]",
  accepted: "bg-[#AF52DE]/10 text-[#AF52DE]",
  overdue: "bg-[#FF3B30]/10 text-[#D70015]",
  draft: "bg-[#F5F5F7] text-[#6E6E73]",
};

function stripMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^[-*]\s+/gm, "")
    .trim();
}

function parseInvoiceDetails(doc: InvoiceData) {
  const cleanTitle = doc.title.replace(/^Invoice:\s*/i, "").trim();
  const lines = (doc.body ?? "").split("\n").map((l) => l.trim());

  const preparedLine = lines.find((l) => /^Prepared for:/i.test(l));
  const preparedFor = preparedLine
    ? stripMarkdown(preparedLine.replace(/^Prepared for:\s*/i, ""))
    : null;

  const phaseLines = lines
    .filter((l) => /Phase\s+\d+/i.test(l))
    .map((l) => stripMarkdown(l));

  const items =
    phaseLines.length > 0
      ? phaseLines.map((desc, idx) => {
          const share =
            idx === phaseLines.length - 1
              ? doc.amount - Math.floor(doc.amount / phaseLines.length) * (phaseLines.length - 1)
              : Math.floor(doc.amount / phaseLines.length);
          return { description: desc, qty: 1, rate: share };
        })
      : [{ description: cleanTitle, qty: 1, rate: doc.amount }];

  return { cleanTitle, preparedFor, items };
}

function formatMoney(amount: number, currency: string) {
  const sym = CURRENCY_SYMBOL[currency] ?? `${currency} `;
  return `${sym}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function InvoiceTemplate({
  invoice,
  companyProfile,
}: {
  invoice: InvoiceData;
  companyProfile?: CompanyProfile | null;
}) {
  const { cleanTitle, preparedFor, items } = parseInvoiceDetails(invoice);
  const issueDate = invoice.createdAt ? new Date(invoice.createdAt) : new Date();
  const dueDate = new Date(issueDate.getTime() + 15 * 24 * 60 * 60 * 1000);

  const fmtDate = (d: Date) =>
    d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const senderName = companyProfile?.companyName || "Serven Services";
  const senderLegal = companyProfile?.legalName || "";
  const senderAddress = companyProfile?.address || companyProfile?.registeredAddress || "";
  const senderEmail = companyProfile?.email || "";
  const senderPhone = companyProfile?.phone || "";
  const senderWebsite = companyProfile?.websiteUrl || "";
  const gstin = companyProfile?.gstin || "";
  const cin = companyProfile?.cin || "";
  const dpiit = companyProfile?.dpiit || "";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-xs font-medium transition-colors"
        >
          <Printer className="w-3.5 h-3.5" />
          Print / Save PDF
        </button>
      </div>

      {/* Single Clean Apple Document Sheet — No Nested Boxes */}
      <div className="bg-white border border-black/[0.06] rounded-2xl p-7 sm:p-8 text-[#1D1D1F] shadow-2xs divide-y divide-black/[0.06]">
        {/* 1. Header: Company Left, Invoice Number Right */}
        <div className="flex items-start justify-between gap-6 pb-6">
          <div className="flex items-start gap-3.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/serven-logo.svg"
              alt={senderName}
              className="w-10 h-10 object-contain shrink-0 mt-0.5"
            />
            <div className="space-y-0.5 min-w-0">
              <div className="text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
                {senderName}
              </div>
              {senderLegal && (
                <div className="text-xs text-[#424245]">{senderLegal}</div>
              )}
              {senderAddress && (
                <div className="text-[11px] text-[#6E6E73] leading-relaxed">
                  {senderAddress}
                </div>
              )}
              <div className="text-[11px] text-[#6E6E73]">
                {[senderEmail, senderPhone, senderWebsite?.replace(/^https?:\/\//, "")]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#86868B]">
              Tax Invoice
            </div>
            <div className="text-base font-semibold tracking-tight text-[#1D1D1F] mt-0.5">
              {invoice.number}
            </div>
            <span
              className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                STATUS_STYLE[invoice.status] ?? STATUS_STYLE.draft
              }`}
            >
              {invoice.status}
            </span>
          </div>
        </div>

        {/* 2. Statutory Metadata (Borderless Inline Strip) */}
        {(gstin || cin || dpiit) && (
          <div className="py-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-[#6E6E73]">
            {gstin && (
              <span>
                GSTIN <span className="text-[#1D1D1F] font-medium">{gstin}</span>
              </span>
            )}
            {cin && (
              <span>
                CIN <span className="text-[#1D1D1F] font-medium">{cin}</span>
              </span>
            )}
            {dpiit && (
              <span>
                DPIIT <span className="text-[#1D1D1F] font-medium">{dpiit}</span>
              </span>
            )}
          </div>
        )}

        {/* 3. Bill To & Dates */}
        <div className="py-5 grid sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
              Bill To
            </div>
            <div className="text-sm font-semibold text-[#1D1D1F]">
              {invoice.company?.name ?? "Independent Client"}
            </div>
            {preparedFor && <div className="text-[#424245]">{preparedFor}</div>}
            <div className="text-[#6E6E73]">{cleanTitle}</div>
          </div>

          <div className="sm:text-right space-y-1.5">
            <div>
              <span className="text-[#86868B]">Issue Date: </span>
              <span className="font-medium text-[#1D1D1F]">{fmtDate(issueDate)}</span>
            </div>
            <div>
              <span className="text-[#86868B]">Due Date: </span>
              <span className="font-medium text-[#1D1D1F]">{fmtDate(dueDate)} (Net 15)</span>
            </div>
            <div>
              <span className="text-[#86868B]">Currency: </span>
              <span className="font-medium text-[#1D1D1F]">{invoice.currency}</span>
            </div>
          </div>
        </div>

        {/* 4. Line Items (Borderless Clean Table) */}
        <div className="py-5">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-black/[0.06] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
              <tr>
                <th className="pb-2.5">Description</th>
                <th className="pb-2.5 text-right w-14">Qty</th>
                <th className="pb-2.5 text-right w-28">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 pr-4 text-[#1D1D1F] leading-relaxed">
                    {item.description}
                  </td>
                  <td className="py-3 text-right text-[#6E6E73] tabular-nums">
                    {item.qty}
                  </td>
                  <td className="py-3 text-right font-medium text-[#1D1D1F] tabular-nums">
                    {formatMoney(item.rate, invoice.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 5. Totals */}
        <div className="py-5 flex justify-end">
          <div className="w-full sm:w-64 space-y-2 text-xs">
            <div className="flex justify-between text-[#6E6E73]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatMoney(invoice.amount, invoice.currency)}</span>
            </div>
            <div className="flex justify-between text-[#6E6E73]">
              <span>GST / Tax (0%)</span>
              <span className="tabular-nums">{formatMoney(0, invoice.currency)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-black/[0.06] text-sm font-semibold text-[#1D1D1F]">
              <span>Total Due</span>
              <span className="tabular-nums text-[#248A3D]">
                {formatMoney(invoice.amount, invoice.currency)} {invoice.currency}
              </span>
            </div>
          </div>
        </div>

        {/* 6. Payment Terms Footer */}
        <div className="pt-5 text-[11px] text-[#6E6E73] space-y-1 leading-relaxed">
          <div className="font-semibold text-[#1D1D1F]">Payment Instructions &amp; Terms</div>
          <p>
            Please remit payment within 15 days of issue to{" "}
            <span className="font-medium text-[#1D1D1F]">{senderLegal || senderName}</span> and
            quote reference <span className="font-medium text-[#1D1D1F]">{invoice.number}</span>.
          </p>
          {companyProfile?.registeredAddress &&
            companyProfile.registeredAddress !== senderAddress && (
              <p>Registered Office: {companyProfile.registeredAddress}</p>
            )}
          {senderEmail && (
            <p>
              Questions about this invoice? Contact {senderEmail}
              {senderPhone ? ` · ${senderPhone}` : ""}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
