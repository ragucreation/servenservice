import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { generateLeadSummary, generateProposalDraft } from "@/lib/ai";
import { recordAuditLog } from "@/lib/audit";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const mode = String(body?.mode ?? "both"); // summary | proposal | both

  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { contact: true, company: true },
  });

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  let interests: string[] = [];
  try {
    interests = JSON.parse(lead.interests);
  } catch {
    interests = [];
  }

  const ctx = {
    contactName: lead.contact.name,
    contactEmail: lead.contact.email,
    contactTitle: lead.contact.title,
    companyName: lead.company?.name,
    orgSize: lead.orgSize,
    interests,
    pipeline: lead.pipeline,
    message: lead.message,
    utmSource: lead.utmSource,
  };

  const aiSummary =
    mode === "summary" || mode === "both" ? generateLeadSummary(ctx) : lead.aiSummary;
  const aiProposalDraft =
    mode === "proposal" || mode === "both"
      ? generateProposalDraft(ctx)
      : lead.aiProposalDraft;

  const updated = await prisma.lead.update({
    where: { id },
    data: { aiSummary, aiProposalDraft },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "Lead",
    entityId: id,
    summary: `Generated AI ${mode} for lead ${lead.contact.name}`,
  });

  return NextResponse.json({
    aiSummary: updated.aiSummary,
    aiProposalDraft: updated.aiProposalDraft,
  });
}
