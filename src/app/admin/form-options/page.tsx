import { requireAdminPage } from "@/lib/require-admin";
import { canEditCms } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { FormOptionsClient } from "@/components/FormOptionsClient";

export const dynamic = "force-dynamic";

export default async function AdminFormOptionsPage() {
  const user = await requireAdminPage();
  const options = await prisma.formOption.findMany({
    orderBy: [{ group: "asc" }, { order: "asc" }],
  });

  return (
    <>
      <AdminPageHeader
        title="Form Options"
        subtitle="Edit contact form Organisation Size radio buttons and ESG Interest checkboxes without code"
      />
      <FormOptionsClient
        initialOptions={JSON.parse(JSON.stringify(options))}
        canEdit={canEditCms(user.role)}
      />
    </>
  );
}
