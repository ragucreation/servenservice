import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requireAdminPage();

  const [
    allLeads,
    projects,
    serviceCount,
    proposals,
    openTasks,
    upcomingCompliance,
    recentNotifications,
    recentAudits,
  ] = await Promise.all([
    prisma.lead.findMany({
      include: { contact: true, company: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      include: { company: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    prisma.service.count({ where: { status: "published" } }),
    prisma.proposalInvoice.findMany({ select: { amount: true } }),
    prisma.task.findMany({
      where: { status: { not: "done" } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.complianceEvent.findMany({
      where: { status: { not: "completed" } },
      orderBy: { dueDate: "asc" },
      take: 2,
    }),
    prisma.notificationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  const pipelineValue = proposals.reduce((acc, p) => acc + p.amount, 0);

  const initialLeads = allLeads.map((l) => {
    let ints: string[] = [];
    try {
      ints = JSON.parse(l.interests);
    } catch {
      ints = [];
    }
    return {
      id: l.id,
      contactName: l.contact.name,
      contactEmail: l.contact.email,
      contactTitle: l.contact.title ?? "",
      companyName: l.company?.name ?? "Independent",
      orgSize: l.orgSize,
      pipeline: l.pipeline,
      status: l.status,
      priority: l.priority,
      interests: ints,
      message: l.message,
      aiSummary: l.aiSummary,
      aiProposalDraft: l.aiProposalDraft,
    };
  });

  const actionsQueue = [
    ...upcomingCompliance.map((ev) => ({
      id: ev.id,
      title: ev.title,
      meta: `${ev.framework} · Due ${new Date(ev.dueDate).toISOString().slice(0, 10)}`,
      href: "/admin/compliance",
      urgent: true,
    })),
    ...openTasks.map((t) => ({
      id: t.id,
      title: t.title,
      meta: `Task · ${t.priority} priority`,
      href: "/admin/leads",
      urgent: t.priority === "high",
    })),
  ].slice(0, 5);

  return (
      <AdminDashboardClient
        initialLeads={initialLeads}
        pipelineValue={pipelineValue}
        projectCount={projects.length}
        serviceCount={serviceCount}
        actionsQueue={actionsQueue}
        projects={projects.map((p) => ({
          id: p.id,
          code: p.code,
          name: p.name,
          framework: p.framework,
          progress: p.progress,
          companyName: p.company.name,
        }))}
        recentNotifications={recentNotifications.map((n) => ({
          id: n.id,
          channel: n.channel,
          subject: n.subject,
          recipient: n.recipient,
          status: n.status,
        }))}
        recentAudits={recentAudits.map((a) => ({
          id: a.id,
          summary: a.summary,
          action: a.action,
          userEmail: a.userEmail,
        }))}
        canEdit={canManageCrm(user.role)}
      />
  );
}
