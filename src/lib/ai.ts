interface LeadContext {
  contactName: string;
  contactEmail: string;
  contactTitle?: string | null;
  companyName?: string | null;
  orgSize: string;
  interests: string[];
  pipeline: string;
  message?: string | null;
  utmSource?: string | null;
}

const SIZE_LABELS: Record<string, string> = {
  startup: "Startup (1–50 employees)",
  sme: "SME (51–500 employees)",
  large_enterprise: "Large Enterprise (500+ employees)",
  supply_chain_esg: "Supply Chain / Value-Chain ESG",
};

const INTEREST_LABELS: Record<string, string> = {
  exec_meeting: "Executive Briefing / Meeting",
  training: "Awareness Program / Training",
  partner: "Strategic Partnership",
  more_info: "Additional Information",
};

export function generateLeadSummary(ctx: LeadContext): string {
  const sizeLabel = SIZE_LABELS[ctx.orgSize] ?? ctx.orgSize;
  const interestText = ctx.interests
    .map((i) => INTEREST_LABELS[i] ?? i)
    .join(", ");

  const recommendedServices: string[] = [];
  if (ctx.orgSize === "large_enterprise") {
    recommendedServices.push("BRSR/CSRD Reporting", "ESG Data Assurance Readiness");
  } else if (ctx.orgSize === "supply_chain_esg") {
    recommendedServices.push("Supply Chain ESG & Scope 3 Audits", "Workforce ESG Training");
  } else {
    recommendedServices.push("Double Materiality Assessment", "GHG Scope 1–3 Carbon Accounting");
  }
  if (ctx.interests.includes("training")) {
    recommendedServices.push("Board & Workforce ESG Training");
  }

  return [
    `Lead Profile: ${ctx.contactName}${ctx.contactTitle ? ` (${ctx.contactTitle})` : ""} at ${ctx.companyName || "Unspecified Organisation"}.`,
    `Segment: ${sizeLabel} | Routed Pipeline: ${ctx.pipeline.toUpperCase()}.`,
    `Requested Interests: ${interestText || "General Inquiry"}${ctx.utmSource ? ` (Source UTM: ${ctx.utmSource})` : ""}.`,
    ctx.message ? `Client Context: "${ctx.message.trim()}"` : "No additional message provided.",
    `Recommended Advisory Fit: ${Array.from(new Set(recommendedServices)).join(" • ")}.`,
  ].join("\n");
}

export function generateProposalDraft(ctx: LeadContext): string {
  const company = ctx.companyName || "Client Organisation";
  const isEnterprise = ctx.orgSize === "large_enterprise";
  const isTrainingOnly =
    ctx.interests.includes("training") && !ctx.interests.includes("exec_meeting");

  const baseFee = isEnterprise ? "$42,000" : isTrainingOnly ? "$9,500" : "$18,500";
  const timeline = isEnterprise ? "10–12 weeks" : isTrainingOnly ? "2–3 weeks" : "6–8 weeks";

  return [
    `# ESG Advisory Proposal — ${company}`,
    `Prepared for: ${ctx.contactName}${ctx.contactTitle ? `, ${ctx.contactTitle}` : ""} (${ctx.contactEmail})`,
    ``,
    `## 1. Executive Context`,
    `Following your inquiry regarding ${ctx.interests.map((i) => INTEREST_LABELS[i] ?? i).join(" and ")}, Serven Services proposes a structured ${timeline} engagement tailored for a ${SIZE_LABELS[ctx.orgSize] ?? ctx.orgSize} profile.`,
    ctx.message ? `\n> Client Focus: ${ctx.message}` : "",
    ``,
    `## 2. Proposed Scope of Work`,
    `- **Phase 1 — Baseline & Materiality Diagnostic (Weeks 1–2):** Stakeholder alignment, regulatory gap mapping (BRSR / CSRD / GRI), and data-owner onboarding.`,
    `- **Phase 2 — Carbon & ESG Control Architecture (Weeks 3–6):** Scope 1–3 emissions boundary setup, internal control matrix, and evidence repository.`,
    `- **Phase 3 — Training & Assurance Readiness (Final Weeks):** Executive/team literacy workshop and pre-assurance sign-off package.`,
    ``,
    `## 3. Commercial Investment & Timeline`,
    `- **Estimated Timeline:** ${timeline}`,
    `- **Proposed Fixed Fee:** ${baseFee} USD (milestone-billed: 40% kickoff, 40% draft delivery, 20% final sign-off)`,
  ]
    .filter(Boolean)
    .join("\n");
}
