import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { LeadsClient } from "@/components/LeadsClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const user = await requireAdminPage();

  const [leads, users] = await Promise.all([
    prisma.lead.findMany({
      include: {
        contact: true,
        company: true,
        assignedOwner: { select: { id: true, name: true, email: true, role: true } },
        tasks: { orderBy: { createdAt: "desc" } },
        notifications: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true, role: true },
    }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Leads & Pipelines"
        subtitle="Auto-routed inbound inquiries across Executive, Partners, Training, and General pipelines"
      />
      <LeadsClient
        initialLeads={JSON.parse(JSON.stringify(leads))}
        users={users}
        canEdit={canManageCrm(user.role)}
      />
    </>
  );
}
