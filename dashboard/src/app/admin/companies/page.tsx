import { requireAdminPage } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { CompaniesClient } from "@/components/CompaniesClient";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  await requireAdminPage();
  const companies = await prisma.company.findMany({
    include: {
      _count: { select: { contacts: true, leads: true, projects: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <AdminPageHeader
        title="Companies"
        subtitle="Organisations linked to inbound leads, contacts, and ESG engagements"
      />
      <CompaniesClient initialCompanies={companies} />
    </>
  );
}
