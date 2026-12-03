import { requireAdminPage } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { AuditLogClient } from "@/components/AuditLogClient";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogPage() {
  await requireAdminPage();
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  return (
    <>
      <AdminPageHeader
        title="Audit Log"
        subtitle="Immutable chronological record of CRM lead routing, CMS publishing, rollbacks, and access events"
      />
      <AuditLogClient initialLogs={JSON.parse(JSON.stringify(logs))} />
    </>
  );
}
