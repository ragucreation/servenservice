import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDefaultMilestones } from "@/lib/project-milestones";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { ProjectsClient } from "@/components/ProjectsClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const user = await requireAdminPage();

  // Ensure every project has framework milestones so auto-progress works immediately
  const existingProjects = await prisma.project.findMany({
    include: { _count: { select: { tasks: true } }, complianceEvents: true },
  });

  for (const proj of existingProjects) {
    if (proj._count.tasks === 0) {
      const titles = getDefaultMilestones(proj.framework);
      await prisma.task.createMany({
        data: titles.map((title, idx) => ({
          title,
          projectId: proj.id,
          status: idx === 0 && proj.progress >= 25 ? "done" : "open",
          priority: "normal",
          taskType: "general",
          assigneeId: proj.ownerId,
        })),
      });
      const allTasks = await prisma.task.findMany({ where: { projectId: proj.id } });
      const total = allTasks.length + proj.complianceEvents.length;
      const done =
        allTasks.filter((t) => t.status === "done").length +
        proj.complianceEvents.filter((e) => e.status === "completed").length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      await prisma.project.update({
        where: { id: proj.id },
        data: { progress: pct, status: pct === 100 ? "completed" : pct > 0 ? "in_progress" : "discovery" },
      });
    }
  }

  const [projects, companies] = await Promise.all([
    prisma.project.findMany({
      include: {
        company: true,
        owner: { select: { id: true, name: true } },
        tasks: { orderBy: { createdAt: "asc" } },
        complianceEvents: { orderBy: { dueDate: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Projects"
        subtitle="Milestone-driven ESG advisory, reporting, and training delivery"
      />
      <ProjectsClient
        initialProjects={JSON.parse(JSON.stringify(projects))}
        companies={companies}
        canEdit={canManageCrm(user.role)}
      />
    </>
  );
}
