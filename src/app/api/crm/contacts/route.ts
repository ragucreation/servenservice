import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contacts = await prisma.contact.findMany({
    include: {
      company: true,
      _count: { select: { leads: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ contacts });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!name || !email) {
    return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
  }

  const contact = await prisma.contact.upsert({
    where: { email },
    update: {
      name,
      title: body?.title ? String(body.title) : undefined,
      phone: body?.phone ? String(body.phone) : undefined,
      companyId: body?.companyId || undefined,
    },
    create: {
      name,
      email,
      title: body?.title ? String(body.title) : null,
      phone: body?.phone ? String(body.phone) : null,
      companyId: body?.companyId || null,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "Contact",
    entityId: contact.id,
    summary: `Upserted contact ${contact.name} (${contact.email})`,
  });

  return NextResponse.json({ contact }, { status: 201 });
}
