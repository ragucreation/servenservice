import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import type { SessionUser } from "./auth";

export async function recordAuditLog(params: {
  user?: Pick<SessionUser, "id" | "email" | "role"> | null;
  userEmail?: string;
  userRole?: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.user?.id ?? null,
      userEmail: params.user?.email ?? params.userEmail ?? "system@serven.com",
      userRole: params.user?.role ?? params.userRole ?? "system",
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    },
  });
}

export async function createContentVersion(params: {
  entityType: string;
  entityId: string;
  snapshot: unknown;
  note?: string;
  createdById?: string;
}) {
  const latest = await prisma.contentVersion.findFirst({
    where: { entityType: params.entityType, entityId: params.entityId },
    orderBy: { versionNumber: "desc" },
    select: { versionNumber: true },
  });

  const nextVersion = (latest?.versionNumber ?? 0) + 1;

  return prisma.contentVersion.create({
    data: {
      entityType: params.entityType,
      entityId: params.entityId,
      versionNumber: nextVersion,
      snapshot: JSON.stringify(params.snapshot),
      note: params.note ?? `Version ${nextVersion}`,
      createdById: params.createdById ?? null,
    },
  });
}

export function revalidatePublicSite() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/about-esg");
    revalidatePath("/services");
    revalidatePath("/blog");
    revalidatePath("/contact");
  } catch {
    // Ignore when called outside Next.js request context (e.g. seed script)
  }
}
