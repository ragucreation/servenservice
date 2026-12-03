import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canEditCms } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog, revalidatePublicSite } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const options = await prisma.formOption.findMany({
    orderBy: [{ group: "asc" }, { order: "asc" }],
  });
  return NextResponse.json({ options });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const group = body?.group === "esg_interest" ? "esg_interest" : "org_size";
  const value = String(body?.value ?? "").trim().toLowerCase().replace(/\s+/g, "_");
  const label = String(body?.label ?? "").trim();

  if (!value || !label) {
    return NextResponse.json({ error: "Value and label are required" }, { status: 400 });
  }

  const option = await prisma.formOption.upsert({
    where: { group_value: { group, value } },
    update: {
      label,
      description: body?.description ? String(body.description) : null,
      order: Number(body?.order ?? 1),
      active: body?.active !== false,
    },
    create: {
      group,
      value,
      label,
      description: body?.description ? String(body.description) : null,
      order: Number(body?.order ?? 1),
      active: body?.active !== false,
    },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "FormOption",
    entityId: option.id,
    summary: `Saved form option ${group}:${value} (${label})`,
  });
  revalidatePublicSite();

  return NextResponse.json({ option });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await prisma.formOption.delete({ where: { id } });
  await recordAuditLog({
    user,
    action: "delete",
    entityType: "FormOption",
    entityId: id,
    summary: `Removed form option ${id}`,
  });
  revalidatePublicSite();

  return NextResponse.json({ ok: true });
}
