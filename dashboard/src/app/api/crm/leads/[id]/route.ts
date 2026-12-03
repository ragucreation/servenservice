import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...(body?.status ? { status: String(body.status) } : {}),
      ...(body?.pipeline ? { pipeline: String(body.pipeline) } : {}),
      ...(body?.priority ? { priority: String(body.priority) } : {}),
      ...(body?.assignedOwnerId !== undefined
        ? { assignedOwnerId: body.assignedOwnerId || null }
        : {}),
    },
    include: {
      contact: true,
      company: true,
      assignedOwner: { select: { id: true, name: true, email: true, role: true } },
      tasks: true,
      notifications: true,
    },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "Lead",
    entityId: id,
    summary: `Updated lead ${updated.contact.name} (status: ${updated.status}, pipeline: ${updated.pipeline})`,
  });

  return NextResponse.json({ lead: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Only Admins can delete leads" }, { status: 403 });
  }

  const { id } = await params;
  await prisma.lead.delete({ where: { id } });

  await recordAuditLog({
    user,
    action: "delete",
    entityType: "Lead",
    entityId: id,
    summary: `Deleted lead ${id}`,
  });

  return NextResponse.json({ ok: true });
}
