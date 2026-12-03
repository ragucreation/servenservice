import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";
import { getDefaultMilestones } from "@/lib/project-milestones";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    include: {
      company: true,
      owner: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const companyId = String(body?.companyId ?? "").trim();
  if (!name || !companyId) {
    return NextResponse.json({ error: "Project name and company are required" }, { status: 400 });
  }

  const count = await prisma.project.count();
  const code = `PRJ-2026-${String(count + 1).padStart(2, "0")}`;

  const framework = String(body?.framework ?? "BRSR");
  const project = await prisma.project.create({
    data: {
      code,
      name,
      companyId,
      framework,
      status: "discovery",
      progress: 0,
      description: body?.description ? String(body.description) : null,
      ownerId: body?.ownerId || user.id,
      targetDate: body?.targetDate ? new Date(body.targetDate) : null,
      tasks: {
        create: getDefaultMilestones(framework).map((title) => ({
          title,
          status: "open",
          priority: "normal",
          taskType: "general",
          assigneeId: body?.ownerId || user.id,
        })),
      },
    },
    include: {
      company: true,
      owner: { select: { id: true, name: true, email: true } },
      tasks: { orderBy: { createdAt: "asc" } },
      complianceEvents: { orderBy: { dueDate: "asc" } },
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "Project",
    entityId: project.id,
    summary: `Created project ${project.code}: ${project.name}`,
  });

  return NextResponse.json({ project }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(body?.status ? { status: String(body.status) } : {}),
      ...(body?.progress !== undefined ? { progress: Number(body.progress) } : {}),
    },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "Project",
    entityId: id,
    summary: `Updated project ${project.code} (${project.status}, ${project.progress}%)`,
  });

  return NextResponse.json({ project });
}
