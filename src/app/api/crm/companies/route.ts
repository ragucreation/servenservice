import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const companies = await prisma.company.findMany({
    include: {
      _count: { select: { contacts: true, leads: true, projects: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ companies });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Company name is required" }, { status: 400 });

  const company = await prisma.company.create({
    data: {
      name,
      size: String(body?.size ?? "sme"),
      industry: body?.industry ? String(body.industry) : null,
      country: body?.country ? String(body.country) : null,
      website: body?.website ? String(body.website) : null,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "Company",
    entityId: company.id,
    summary: `Created company ${company.name}`,
  });

  return NextResponse.json({ company }, { status: 201 });
}
