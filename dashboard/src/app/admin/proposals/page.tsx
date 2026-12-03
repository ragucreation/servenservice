import { requireAdminPage } from "@/lib/require-admin";
import { canManageCrm } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { ProposalsClient } from "@/components/ProposalsClient";

export const dynamic = "force-dynamic";

export default async function AdminProposalsPage() {
  const user = await requireAdminPage();
  const [proposals, companies, siteSetting] = await Promise.all([
    prisma.proposalInvoice.findMany({
      include: { company: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Proposals & Invoices"
        subtitle="Commercial proposals, AI-generated drafts, and milestone invoices"
      />
      <ProposalsClient
        initialProposals={JSON.parse(JSON.stringify(proposals))}
        companies={companies}
        companyProfile={siteSetting ? JSON.parse(JSON.stringify(siteSetting)) : null}
        canEdit={canManageCrm(user.role)}
      />
    </>
  );
}
