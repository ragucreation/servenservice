import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { LeadDetailClient } from "@/components/LeadDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdminPage();
  const { id } = await params;

  const [lead, users] = await Promise.all([
    prisma.lead.findUnique({
      where: { id },
      include: {
        contact: true,
        company: true,
        assignedOwner: { select: { id: true, name: true, email: true, role: true } },
        tasks: { orderBy: { createdAt: "desc" } },
        notifications: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true, role: true },
    }),
  ]);

  if (!lead) {
    notFound();
  }

  return (
    <>
      <AdminPageHeader
        title={lead.contact.name}
        subtitle={`Lead Record · ${lead.company?.name ?? "Independent"}`}
      />
      <LeadDetailClient
        initialLead={JSON.parse(JSON.stringify(lead))}
        users={users}
        canEdit={canManageCrm(user.role)}
      />
    </>
  );
}
