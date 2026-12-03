import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canEditCms } from "@/lib/auth";
import {
  createContentVersion,
  recordAuditLog,
  revalidatePublicSite,
} from "@/lib/audit";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get("entityType");
  const entityId = searchParams.get("entityId");
  if (!entityType || !entityId) {
    return NextResponse.json({ error: "entityType and entityId required" }, { status: 400 });
  }

  const versions = await prisma.contentVersion.findMany({
    where: { entityType, entityId },
    orderBy: { versionNumber: "desc" },
  });

  return NextResponse.json({ versions });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const versionId = String(body?.versionId ?? "");
  if (!versionId) return NextResponse.json({ error: "versionId required" }, { status: 400 });

  const version = await prisma.contentVersion.findUnique({ where: { id: versionId } });
  if (!version) return NextResponse.json({ error: "Version not found" }, { status: 404 });

  const snap = JSON.parse(version.snapshot) as Record<string, unknown>;
  const { id, createdAt, updatedAt, ...fields } = snap;
  void id;
  void createdAt;
  void updatedAt;

  let restored: Record<string, unknown> | null = null;
  if (version.entityType === "CmsPage") {
    restored = await prisma.cmsPage.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "Service") {
    restored = await prisma.service.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "TeamMember") {
    restored = await prisma.teamMember.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "BlogPost") {
    restored = await prisma.blogPost.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "FaqItem") {
    restored = await prisma.faqItem.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "ClientLogo") {
    restored = await prisma.clientLogo.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  } else if (version.entityType === "Announcement") {
    restored = await prisma.announcement.update({
      where: { id: version.entityId },
      data: { ...fields, updatedById: user.id } as never,
    });
  }

  if (restored) {
    await createContentVersion({
      entityType: version.entityType,
      entityId: version.entityId,
      snapshot: restored,
      note: `Rolled back to v${version.versionNumber}`,
      createdById: user.id,
    });
    await recordAuditLog({
      user,
      action: "rollback",
      entityType: version.entityType,
      entityId: version.entityId,
      summary: `Rolled back ${version.entityType} (${version.entityId}) to version ${version.versionNumber}`,
    });
    revalidatePublicSite();
  }

  return NextResponse.json({ record: restored });
}
