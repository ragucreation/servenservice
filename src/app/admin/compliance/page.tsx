import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { ComplianceClient } from "@/components/ComplianceClient";

export const dynamic = "force-dynamic";

export default async function AdminCompliancePage() {
  const user = await requireAdminPage();
  const [events, companies] = await Promise.all([
    prisma.complianceEvent.findMany({
      include: { company: true },
      orderBy: { dueDate: "asc" },
    }),
    prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Compliance Calendar"
        subtitle="Regulatory filing deadlines, pre-assurance freezes, and training cohorts"
      />
      <ComplianceClient
        initialEvents={JSON.parse(JSON.stringify(events))}
        companies={companies}
        canEdit={canManageCrm(user.role)}
      />
    </>
  );
}
