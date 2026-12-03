"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  FilePlus2,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Calendar,
  Send,
  Loader2,
  Copy,
  Check,
} from "lucide-react";

interface LeadDetailRecord {
  id: string;
  orgSize: string;
  interests: string;
  pipeline: string;
  status: string;
  priority: string;
  source: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
  message: string | null;
  aiSummary: string | null;
  aiProposalDraft: string | null;
  createdAt: string;
  updatedAt: string;
  contact: {
    id: string;
    name: string;
    email: string;
    title: string | null;
    phone: string | null;
  };
  company: {
    id: string;
    name: string;
    size: string;
    industry: string | null;
    country: string | null;
    website: string | null;
  } | null;
  assignedOwner: { id: string; name: string; email: string; role: string } | null;
  tasks: { id: string; title: string; priority: string; status: string; taskType: string }[];
  notifications: {
    id: string;
    channel: string;
    subject: string;
    body: string;
    status: string;
    recipient: string;
    createdAt: string;
  }[];
}

const ORG_SIZE_LABELS: Record<string, string> = {
  startup: "Startup (1â€“50 employees)",
  sme: "SME (51â€“500 employees)",
  large_enterprise: "Large Enterprise (500+ employees)",
  supply_chain_esg: "Supply Chain / Value-Chain ESG",
};

const INTEREST_LABELS: Record<string, string> = {
  exec_meeting: "Schedule a Meeting (Executive Briefing)",
  training: "Awareness Program / Training",
  partner: "Become a Partner",
  more_info: "Additional Information",
};

interface UserOption {
  id: string;
  name: string;
  role: string;
}

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost"];

export function LeadDetailClient({
  initialLead,
  users,
  canEdit,
}: {
  initialLead: LeadDetailRecord;
  users: UserOption[];
  canEdit: boolean;
}) {
  const [lead, setLead] = useState<LeadDetailRecord>(initialLead);
  const [aiLoading, setAiLoading] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [proposalSavedMsg, setProposalSavedMsg] = useState<string | null>(null);

  const [msgChannel, setMsgChannel] = useState<"email" | "whatsapp">("email");
  const [msgRecipient, setMsgRecipient] = useState(initialLead.contact.email);
  const [msgSubject, setMsgSubject] = useState("Follow-up from Serven CRM System");
  const [msgBody, setMsgBody] = useState("");
  const [msgStatus, setMsgStatus] = useState<string | null>(null);
  const [msgSending, setMsgSending] = useState(false);

  let interests: string[] = [];
  try {
    interests = JSON.parse(lead.interests);
  } catch {
    interests = [];
  }

  async function updateLead(patch: Record<string, unknown>) {
    const res = await fetch(`/api/crm/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { lead: updated } = await res.json();
      setLead(updated);
    }
  }

  async function generateAi() {
    setAiLoading(true);
    try {
      const res = await fetch(`/api/crm/leads/${lead.id}/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "both" }),
      });
      if (res.ok) {
        const data = await res.json();
        setLead((prev) => ({
          ...prev,
          aiSummary: data.aiSummary ?? prev.aiSummary,
          aiProposalDraft: data.aiProposalDraft ?? prev.aiProposalDraft,
        }));
      }
    } finally {
      setAiLoading(false);
    }
  }

  async function createProposalFromDraft() {
    setProposalSavedMsg(null);
    const res = await fetch("/api/crm/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "proposal",
        title: `ESG Advisory Proposal â€” ${lead.company?.name ?? lead.contact.name}`,
        leadId: lead.id,
        companyId: lead.company?.id,
        amount: lead.orgSize === "large_enterprise" ? 42000 : 18500,
        body: lead.aiProposalDraft || lead.aiSummary || "",
      }),
    });
    if (res.ok) {
      setProposalSavedMsg("Saved to Proposals & Invoices");
    }
  }

  async function sendDirectMessage(e: React.FormEvent) {
    e.preventDefault();
    const recipientToSend =
      msgRecipient.trim() || (msgChannel === "email" ? lead.contact.email : "");
    if (!recipientToSend) {
      setMsgStatus("Please enter a recipient.");
      return;
    }
    setMsgStatus(null);
    setMsgSending(true);
    try {
      const res = await fetch("/api/crm/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: msgChannel,
          recipient: recipientToSend,
          subject: msgSubject,
          message: msgBody,
          leadId: lead.id,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setMsgStatus(`Sent via ${msgChannel === "email" ? "Gmail" : "WhatsApp"} (${data.mode})`);
        setMsgBody("");
        setLead((prev) => ({
          ...prev,
          notifications: [data.log, ...prev.notifications],
        }));
      } else {
        setMsgStatus(data.error || "Failed to send");
      }
    } finally {
      setMsgSending(false);
    }
  }

  function renderFormattedProposal(raw: string) {
    const lines = raw.split("\n").filter((l) => l.trim().length > 0);
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("# ")) {
        return (
          <h4 key={idx} className="text-sm font-bold text-[#1D1D1F] pt-1">
            {trimmed.slice(2)}
          </h4>
        );
      }
      if (trimmed.startsWith("## ")) {
        return (
          <h5
            key={idx}
            className="text-xs font-semibold uppercase tracking-wider text-[#007AFF] pt-2.5"
          >
            {trimmed.slice(3)}
          </h5>
        );
      }
      if (trimmed.startsWith("> ")) {
        return (
          <div
            key={idx}
            className="border-l-2 border-[#007AFF] bg-[#F5F5F7] px-3 py-1.5 rounded-r-lg text-xs text-[#424245] italic"
          >
            {trimmed.slice(2)}
          </div>
        );
      }
      if (trimmed.startsWith("- ")) {
        const content = trimmed.slice(2);
        const boldMatch = content.match(/^\*\*(.+?)\*\*\s*(.*)$/);
        return (
          <div key={idx} className="flex items-start gap-2 text-xs text-[#2C2C2E] leading-relaxed">
            <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] mt-1.5 shrink-0" />
            <span>
              {boldMatch ? (
                <>
                  <strong className="font-semibold text-[#1D1D1F]">{boldMatch[1]}</strong>{" "}
                  {boldMatch[2]}
                </>
              ) : (
                content.replace(/\*\*/g, "")
              )}
            </span>
          </div>
        );
      }
      return (
        <p key={idx} className="text-xs text-[#424245] leading-relaxed">
          {trimmed.replace(/\*\*/g, "")}
        </p>
      );
    });
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-enter">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-black/[0.06] rounded-2xl px-6 py-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-xs font-medium text-[#1D1D1F] transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Leads
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-[#1D1D1F] truncate">
                {lead.contact.name}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-[10px] font-semibold uppercase">
                {lead.pipeline}
              </span>
            </div>
            <p className="text-xs text-[#6E6E73] truncate">
              {lead.contact.email} Â· {lead.contact.title || "Contact"} Â·{" "}
              {lead.company?.name ?? "Independent"}
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={lead.status}
              onChange={(e) => updateLead({ status: e.target.value })}
              className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
            <select
              value={lead.assignedOwner?.id ?? ""}
              onChange={(e) => updateLead({ assignedOwnerId: e.target.value })}
              className="rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] focus:outline-none"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  Owner: {u.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 2-Column Split: Left = Lead Details & AI | Right = WhatsApp/Gmail + History (matched height) */}
      <div className="grid lg:grid-cols-12 gap-6 lg:items-stretch">
        {/* LEFT SIDE: Full Lead Details & AI Intelligence */}
        <div className="lg:col-span-7 min-w-0 space-y-5">
          <div className="bg-white border border-black/[0.08] rounded-2xl p-6 space-y-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black/[0.06]">
              <h3 className="text-sm font-semibold text-[#1D1D1F]">
                Lead Profile &amp; Attribution
              </h3>
              <span className="text-[11px] font-mono text-[#86868B]">
                ID: {lead.id.slice(0, 12)} Â·{" "}
                {new Date(lead.createdAt).toISOString().replace("T", " ").slice(0, 16)} UTC
              </span>
            </div>

            <dl className="divide-y divide-black/[0.06] text-xs">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Primary Contact</dt>
                <dd className="text-right font-medium text-[#1D1D1F]">
                  {lead.contact.name}{" "}
                  <span className="font-mono text-[#6E6E73] font-normal">
                    ({lead.contact.email})
                  </span>
                </dd>
              </div>

              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Role / Designation</dt>
                <dd className="text-right font-medium text-[#1D1D1F]">
                  {lead.contact.title || "Not specified"}
                </dd>
              </div>

              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Company &amp; Size</dt>
                <dd className="text-right font-medium text-[#1D1D1F]">
                  {lead.company?.name ?? "Independent"} Â·{" "}
                  <span className="text-[#6E6E73] font-normal">
                    {ORG_SIZE_LABELS[lead.orgSize] ?? lead.orgSize}
                  </span>
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Pipeline &amp; Priority</dt>
                <dd className="flex items-center gap-2 font-medium text-[#1D1D1F] capitalize">
                  <span>{lead.pipeline}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      lead.priority === "high"
                        ? "bg-[#FF3B30]/10 text-[#FF3B30]"
                        : "bg-[#007AFF]/10 text-[#007AFF]"
                    }`}
                  >
                    {lead.priority}
                  </span>
                </dd>
              </div>

              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Assigned Owner</dt>
                <dd className="text-right font-medium text-[#1D1D1F]">
                  {lead.assignedOwner?.name ?? "Unassigned"}
                </dd>
              </div>

              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">Source &amp; UTM</dt>
                <dd className="text-right font-mono text-[#424245]">
                  {lead.source} Â·{" "}
                  {[lead.utmSource, lead.utmMedium, lead.utmCampaign]
                    .filter(Boolean)
                    .join(" / ") || "Direct / Organic"}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#6E6E73] shrink-0">ESG Interests</dt>
                <dd className="flex flex-wrap justify-end gap-1.5">
                  {interests.map((i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-[11px] font-semibold"
                    >
                      {INTEREST_LABELS[i] ?? i}
                    </span>
                  ))}
                </dd>
              </div>

              <div className="pt-3 flex flex-col gap-1">
                <dt className="text-[#6E6E73]">Inbound Message</dt>
                <dd className="text-[#1D1D1F] leading-relaxed">
                  {lead.message ? (
                    lead.message
                  ) : (
                    <span className="text-[#86868B] italic">
                      No additional message was submitted with this inquiry.
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* AI Lead Intelligence & Proposal Generator */}
          <div className="rounded-2xl border border-black/[0.06] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1D1D1F]">
                <Sparkles className="w-4 h-4 text-[#AF52DE]" />
                AI Lead Intelligence &amp; Proposal Generator
              </div>
              {canEdit && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={generateAi}
                    disabled={aiLoading}
                    className="px-3.5 py-1.5 rounded-full bg-[#1D1D1F] text-white text-xs font-medium hover:bg-black transition-[background-color,transform] duration-150 active:scale-[0.97] disabled:opacity-60"
                  >
                    {aiLoading ? "Generating..." : "Generate Summary & Proposal"}
                  </button>
                  {lead.aiProposalDraft && (
                    <button
                      onClick={createProposalFromDraft}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#007AFF] text-[#007AFF] bg-white text-xs font-semibold hover:bg-[#007AFF]/5"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      Save as Proposal
                    </button>
                  )}
                </div>
              )}
            </div>

            {lead.aiSummary && (
              <div className="bg-[#FBFBFD] rounded-xl p-4 border border-black/[0.06] space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF]">
                  AI Lead Summary
                </div>
                <div className="space-y-1 text-xs text-[#2C2C2E] leading-relaxed">
                  {lead.aiSummary.split("\n").map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            )}

            {lead.aiProposalDraft && (
              <div className="bg-[#FBFBFD] rounded-xl p-4 border border-black/[0.06] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black/[0.06]">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF]">
                    Formatted Proposal Draft
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          lead.aiProposalDraft!.replace(/[#*]/g, "")
                        );
                        setCopiedDraft(true);
                        setTimeout(() => setCopiedDraft(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[11px] font-medium text-[#1D1D1F]"
                    >
                      {copiedDraft ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedDraft ? "Copied" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMsgChannel("email");
                        setMsgRecipient(lead.contact.email);
                        setMsgSubject(
                          `ESG Advisory Proposal â€” ${lead.company?.name ?? lead.contact.name}`
                        );
                        setMsgBody(
                          lead.aiProposalDraft!.replace(/^#+\s*/gm, "").replace(/\*\*/g, "")
                        );
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#007AFF]/10 hover:bg-[#007AFF]/20 text-[11px] font-semibold text-[#007AFF]"
                    >
                      <Mail className="w-3 h-3" />
                      Use in Gmail
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {renderFormattedProposal(lead.aiProposalDraft)}
                </div>

                {proposalSavedMsg && (
                  <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {proposalSavedMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: WhatsApp / Gmail Composer + Scrollable History matched to Left height */}
        <div className="lg:col-span-5 min-w-0 lg:relative">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-5">
            {canEdit && (
              <form
                onSubmit={sendDirectMessage}
                className="shrink-0 rounded-2xl border border-black/[0.08] bg-white p-5 space-y-4 shadow-[0_4px_20px_rgba(15,23,42,0.03)]"
              >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                      msgChannel === "email"
                        ? "bg-[#007AFF]/10 text-[#007AFF]"
                        : "bg-[#25D366]/15 text-[#128C7E]"
                    }`}
                  >
                    {msgChannel === "email" ? (
                      <Mail className="w-4 h-4" />
                    ) : (
                      <MessageSquare className="w-4 h-4" />
                    )}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#1D1D1F]">
                      Direct Outreach
                    </div>
                    <div className="text-[11px] text-[#6E6E73]">
                      {msgChannel === "email" ? "Gmail SMTP" : "WhatsApp Cloud API"}
                    </div>
                  </div>
                </div>

                {/* Sliding Segmented Pill */}
                <div className="relative grid grid-cols-2 w-40 p-1 rounded-xl bg-[#EFEFF2] border border-black/[0.05]">
                  <span
                    aria-hidden
                    style={{
                      transform:
                        msgChannel === "email" ? "translateX(0%)" : "translateX(100%)",
                      transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
                    }}
                    className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg shadow-sm transition-transform duration-200 ${
                      msgChannel === "email" ? "bg-[#007AFF]" : "bg-[#128C7E]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMsgChannel("email");
                      setMsgRecipient(lead.contact.email);
                      setMsgStatus(null);
                    }}
                    className={`relative z-10 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 ${
                      msgChannel === "email" ? "text-white" : "text-[#424245]"
                    }`}
                  >
                    Gmail
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMsgChannel("whatsapp");
                      setMsgRecipient("");
                      setMsgStatus(null);
                    }}
                    className={`relative z-10 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 ${
                      msgChannel === "whatsapp" ? "text-white" : "text-[#424245]"
                    }`}
                  >
                    WhatsApp
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  {
                    label: "Executive Briefing",
                    text: `Hi ${lead.contact.name}, we would love to schedule a 30-min executive ESG briefing for ${lead.company?.name ?? "your team"}.`,
                  },
                  {
                    label: "BRSR / CSRD Guide",
                    text: `Hi ${lead.contact.name}, sharing our 2026 BRSR & CSRD assurance readiness checklist ahead of our call.`,
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setMsgBody(tpl.text)}
                    className="px-2.5 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[11px] font-medium text-[#424245] transition-[background-color,transform] duration-150 active:scale-[0.96]"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                <input
                  required
                  suppressHydrationWarning
                  value={
                    msgRecipient || (msgChannel === "email" ? lead.contact.email : "")
                  }
                  onChange={(e) => setMsgRecipient(e.target.value)}
                  placeholder={
                    msgChannel === "email"
                      ? "Recipient email"
                      : "WhatsApp number (e.g. +919876543210)"
                  }
                  className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
                {msgChannel === "email" && (
                  <input
                    suppressHydrationWarning
                    value={msgSubject}
                    onChange={(e) => setMsgSubject(e.target.value)}
                    placeholder="Email subject"
                    className="w-full animate-enter rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                  />
                )}
                <textarea
                  rows={3}
                  required
                  suppressHydrationWarning
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder={`Write a ${msgChannel === "email" ? "Gmail" : "WhatsApp"} message...`}
                  className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="min-h-[24px] flex items-center">
                  {msgStatus && (
                    <span className="animate-enter inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {msgStatus}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={msgSending}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-sm transition-[background-color,transform] duration-150 active:scale-[0.97] disabled:opacity-60 ${
                    msgChannel === "email"
                      ? "bg-[#007AFF] hover:bg-[#0066D6]"
                      : "bg-[#128C7E] hover:bg-[#0E7468]"
                  }`}
                >
                  {msgSending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {msgSending
                    ? "Sending..."
                    : `Send via ${msgChannel === "email" ? "Gmail" : "WhatsApp"}`}
                </button>
              </div>
            </form>
          )}

          {/* Right Bottom: Communication & Activity History */}
          <div className="bg-white border border-black/[0.06] rounded-2xl p-5 flex flex-col gap-3 flex-1 min-h-[260px] lg:min-h-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73] shrink-0">
              Outreach &amp; Routing History ({lead.notifications.length + lead.tasks.length})
            </h3>

            <div className="space-y-2.5 flex-1 min-h-0 overflow-y-auto pr-1">
              {lead.notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.05] text-xs flex items-start gap-2.5"
                >
                  {n.channel === "whatsapp" ? (
                    <MessageSquare className="w-4 h-4 text-[#128C7E] mt-0.5 shrink-0" />
                  ) : n.channel === "calendar_invite" ? (
                    <Calendar className="w-4 h-4 text-[#AF52DE] mt-0.5 shrink-0" />
                  ) : (
                    <Mail className="w-4 h-4 text-[#007AFF] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1D1D1F] truncate">{n.subject}</span>
                      <span className="px-1.5 py-0.5 rounded bg-black/[0.05] text-[10px] font-medium capitalize shrink-0">
                        {n.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6E6E73] truncate mt-0.5">
                      To: {n.recipient}
                    </div>
                    <p className="text-[11px] text-[#424245] mt-1 line-clamp-2">{n.body}</p>
                  </div>
                </div>
              ))}

              {lead.tasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-[#FBFBFD] border border-black/[0.05] text-xs flex items-start gap-2.5"
                >
                  {t.status === "done" ? (
                    <CheckCircle2 className="w-4 h-4 text-[#34C759] mt-0.5 shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-[#FF9500] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1D1D1F]">{t.title}</div>
                    <div className="text-[11px] text-[#6E6E73]">
                      Task Â· {t.priority} priority Â· {t.taskType}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
