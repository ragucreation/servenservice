import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const events = await prisma.complianceEvent.findMany({
    include: {
      company: true,
      project: true,
      owner: { select: { id: true, name: true } },
    },
    orderBy: { dueDate: "asc" },
  });
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const title = String(body?.title ?? "").trim();
  const dueDate = body?.dueDate ? new Date(body.dueDate) : null;
  if (!title || !dueDate) {
    return NextResponse.json({ error: "Title and due date are required" }, { status: 400 });
  }

  const event = await prisma.complianceEvent.create({
    data: {
      title,
      framework: String(body?.framework ?? "BRSR"),
      category: String(body?.category ?? "filing"),
      dueDate,
      status: String(body?.status ?? "upcoming"),
      notes: body?.notes ? String(body.notes) : null,
      companyId: body?.companyId || null,
      projectId: body?.projectId || null,
      ownerId: user.id,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "ComplianceEvent",
    entityId: event.id,
    summary: `Scheduled compliance milestone: ${event.title}`,
  });

  return NextResponse.json({ event }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const event = await prisma.complianceEvent.update({
    where: { id },
    data: { status: String(body?.status ?? "completed") },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "ComplianceEvent",
    entityId: id,
    summary: `Marked compliance event "${event.title}" as ${event.status}`,
  });

  return NextResponse.json({ event });
}
