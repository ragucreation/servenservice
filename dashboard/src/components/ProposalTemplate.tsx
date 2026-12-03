"use client";

import { Printer } from "lucide-react";
import type { CompanyProfile, InvoiceData } from "./InvoiceTemplate";

const CURRENCY_SYMBOL: Record<string, string> = {
  USD: "$",
  INR: "â‚¹",
  EUR: "â‚¬",
  GBP: "Â£",
  AED: "AED ",
  SGD: "S$",
  AUD: "A$",
  CAD: "C$",
  JPY: "Â¥",
};

const STATUS_STYLE: Record<string, string> = {
  accepted: "bg-[#AF52DE]/10 text-[#AF52DE]",
  paid: "bg-[#34C759]/12 text-[#248A3D]",
  sent: "bg-[#007AFF]/10 text-[#007AFF]",
  overdue: "bg-[#FF3B30]/10 text-[#D70015]",
  draft: "bg-[#F5F5F7] text-[#6E6E73]",
};

function formatMoney(amount: number, currency: string) {
  const sym = CURRENCY_SYMBOL[currency] ?? `${currency} `;
  return `${sym}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function parseProposalSections(body: string | null, senderName: string) {
  if (!body) {
    return {
      preparedFor: null as string | null,
      sections: [] as { heading: string; blocks: { label?: string; text: string }[] }[],
    };
  }

  const normalized = body.replace(/Serven CRM System/gi, senderName);
  const lines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);

  let preparedFor: string | null = null;
  const sections: { heading: string; blocks: { label?: string; text: string }[] }[] = [];
  let current: { heading: string; blocks: { label?: string; text: string }[] } | null = null;

  for (const line of lines) {
    if (/^#\s+/.test(line)) {
      continue;
    }
    if (/^Prepared for:/i.test(line)) {
      preparedFor = line.replace(/^Prepared for:\s*/i, "").trim();
      continue;
    }
    if (/^##\s+/.test(line)) {
      current = { heading: line.replace(/^##\s+/, "").trim(), blocks: [] };
      sections.push(current);
      continue;
    }

    if (!current) {
      current = { heading: "Overview", blocks: [] };
      sections.push(current);
    }

    const bulletMatch = line.match(/^[-*]\s+\*\*(.+?)\*\*\s*(.*)$/);
    if (bulletMatch) {
      current.blocks.push({
        label: bulletMatch[1].replace(/:$/, "").trim(),
        text: bulletMatch[2].replace(/\*\*(.*?)\*\*/g, "$1").trim(),
      });
    } else {
      const cleaned = line
        .replace(/^[-*]\s+/, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .trim();
      if (cleaned) {
        current.blocks.push({ text: cleaned });
      }
    }
  }

  return { preparedFor, sections };
}

export function ProposalTemplate({
  proposal,
  companyProfile,
}: {
  proposal: InvoiceData;
  companyProfile?: CompanyProfile | null;
}) {
  const senderName = companyProfile?.companyName || "Serven Services";
  const senderLegal = companyProfile?.legalName || "";
  const senderAddress = companyProfile?.address || companyProfile?.registeredAddress || "";
  const senderEmail = companyProfile?.email || "";
  const senderPhone = companyProfile?.phone || "";
  const senderWebsite = companyProfile?.websiteUrl || "";
  const gstin = companyProfile?.gstin || "";
  const cin = companyProfile?.cin || "";
  const dpiit = companyProfile?.dpiit || "";

  const issueDate = proposal.createdAt ? new Date(proposal.createdAt) : new Date();
  const validUntil = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const { preparedFor, sections } = parseProposalSections(proposal.body, senderName);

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

      {/* Single Clean Apple Document Sheet â€” No Nested Boxes */}
      <div className="bg-white border border-black/[0.06] rounded-2xl p-7 sm:p-8 text-[#1D1D1F] shadow-2xs divide-y divide-black/[0.06]">
        {/* 1. Header: Company Left, Proposal Number Right */}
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
                  .join(" Â· ")}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#86868B]">
              Proposal
            </div>
            <div className="text-base font-semibold tracking-tight text-[#1D1D1F] mt-0.5">
              {proposal.number}
            </div>
            <span
              className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                STATUS_STYLE[proposal.status] ?? STATUS_STYLE.draft
              }`}
            >
              {proposal.status}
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

        {/* 3. Prepared For & Key Dates */}
        <div className="py-5 grid sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
              Prepared For
            </div>
            <div className="text-sm font-semibold text-[#1D1D1F]">
              {proposal.company?.name ?? "Independent Client"}
            </div>
            {preparedFor && <div className="text-[#424245]">{preparedFor}</div>}
            <div className="text-[#6E6E73]">{proposal.title}</div>
          </div>

          <div className="sm:text-right space-y-1.5">
            <div>
              <span className="text-[#86868B]">Proposal Date: </span>
              <span className="font-medium text-[#1D1D1F]">{fmtDate(issueDate)}</span>
            </div>
            <div>
              <span className="text-[#86868B]">Valid Until: </span>
              <span className="font-medium text-[#1D1D1F]">{fmtDate(validUntil)}</span>
            </div>
            <div>
              <span className="text-[#86868B]">Investment: </span>
              <span className="font-semibold text-[#007AFF] tabular-nums">
                {formatMoney(proposal.amount, proposal.currency)} {proposal.currency}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Structured Proposal Sections (Clean Typography, No Inner Boxes) */}
        {sections.length > 0 ? (
          sections.map((sec, idx) => (
            <div key={idx} className="py-5 space-y-2.5">
              <div className="text-xs font-semibold text-[#1D1D1F] tracking-tight">
                {sec.heading}
              </div>
              <div className="space-y-2 text-xs text-[#424245] leading-relaxed">
                {sec.blocks.map((b, bIdx) =>
                  b.label ? (
                    <div key={bIdx}>
                      <span className="font-medium text-[#1D1D1F]">{b.label}: </span>
                      <span>{b.text}</span>
                    </div>
                  ) : (
                    <p key={bIdx}>{b.text}</p>
                  )
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-5 text-xs text-[#6E6E73] leading-relaxed">
            Commercial proposal prepared by {senderName}. Generate an AI Proposal Draft from any
            Lead to populate detailed scope milestones.
          </div>
        )}

        {/* 5. Acceptance Footer */}
        <div className="pt-5 text-[11px] text-[#6E6E73] space-y-1 leading-relaxed">
          <div className="font-semibold text-[#1D1D1F]">Acceptance &amp; Next Steps</div>
          <p>
            Prepared by <span className="font-medium text-[#1D1D1F]">{senderLegal || senderName}</span>.
            Upon acceptance, milestone invoices will be issued under reference{" "}
            <span className="font-medium text-[#1D1D1F]">{proposal.number}</span>.
          </p>
          {senderEmail && (
            <p>
              Questions or scope adjustments? Contact {senderEmail}
              {senderPhone ? ` Â· ${senderPhone}` : ""}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
