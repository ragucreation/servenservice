import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

async function recalculateProjectProgress(projectId: string) {
  const [tasks, events] = await Promise.all([
    prisma.task.findMany({ where: { projectId }, select: { status: true } }),
    prisma.complianceEvent.findMany({ where: { projectId }, select: { status: true } }),
  ]);

  const total = tasks.length + events.length;
  if (total === 0) return null;

  const done =
    tasks.filter((t) => t.status === "done").length +
    events.filter((e) => e.status === "completed").length;

  const progress = Math.round((done / total) * 100);
  const status = progress === 100 ? "completed" : progress > 0 ? "in_progress" : "discovery";

  return prisma.project.update({
    where: { id: projectId },
    data: { progress, status },
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const projectId = String(body?.projectId ?? "").trim();
  const title = String(body?.title ?? "").trim();
  if (!projectId || !title) {
    return NextResponse.json({ error: "projectId and title are required" }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      title,
      projectId,
      priority: String(body?.priority ?? "normal"),
      status: "open",
      taskType: "general",
      assigneeId: user.id,
    },
  });

  const updatedProject = await recalculateProjectProgress(projectId);

  await recordAuditLog({
    user,
    action: "create",
    entityType: "Task",
    entityId: task.id,
    summary: `Added project milestone "${task.title}"`,
  });

  return NextResponse.json({ task, project: updatedProject }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const kind = body?.kind === "compliance" ? "compliance" : "task";
  const id = String(body?.id ?? "");
  const projectId = String(body?.projectId ?? "");
  const done = Boolean(body?.done);

  if (!id || !projectId) {
    return NextResponse.json({ error: "id and projectId are required" }, { status: 400 });
  }

  if (kind === "compliance") {
    await prisma.complianceEvent.update({
      where: { id },
      data: { status: done ? "completed" : "upcoming" },
    });
  } else {
    await prisma.task.update({
      where: { id },
      data: { status: done ? "done" : "open" },
    });
  }

  const updatedProject = await recalculateProjectProgress(projectId);

  await recordAuditLog({
    user,
    action: "update",
    entityType: kind === "compliance" ? "ComplianceEvent" : "Task",
    entityId: id,
    summary: `Marked project ${kind} as ${done ? "completed" : "open"}`,
  });

  return NextResponse.json({ project: updatedProject });
}
