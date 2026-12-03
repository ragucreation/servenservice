import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const proposals = await prisma.proposalInvoice.findMany({
    include: {
      company: true,
      lead: { include: { contact: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ proposals });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const title = String(body?.title ?? "").trim();
  const kind = body?.kind === "invoice" ? "invoice" : "proposal";
  if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });

  const count = await prisma.proposalInvoice.count({ where: { kind } });
  const prefix = kind === "invoice" ? "INV" : "PROP";
  const number = `${prefix}-2026-${String(count + 1).padStart(3, "0")}`;

  const proposal = await prisma.proposalInvoice.create({
    data: {
      number,
      kind,
      title,
      status: String(body?.status ?? "draft"),
      amount: Number(body?.amount ?? 0),
      currency: String(body?.currency ?? "USD"),
      items: JSON.stringify(body?.items ?? []),
      body: body?.body ? String(body.body) : null,
      leadId: body?.leadId || null,
      companyId: body?.companyId || null,
      dueDate: body?.dueDate ? new Date(body.dueDate) : null,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "ProposalInvoice",
    entityId: proposal.id,
    summary: `Created ${kind} ${proposal.number}: ${proposal.title}`,
  });

  return NextResponse.json({ proposal }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const proposal = await prisma.proposalInvoice.update({
    where: { id },
    data: {
      ...(body?.status ? { status: String(body.status) } : {}),
      ...(body?.currency ? { currency: String(body.currency) } : {}),
    },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "ProposalInvoice",
    entityId: id,
    summary: `Updated ${proposal.number} status to ${proposal.status}`,
  });

  return NextResponse.json({ proposal });
}
