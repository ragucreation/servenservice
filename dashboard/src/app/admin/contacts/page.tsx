import { requireAdminPage } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { ContactsClient } from "@/components/ContactsClient";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  await requireAdminPage();
  const contacts = await prisma.contact.findMany({
    include: {
      company: true,
      _count: { select: { leads: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <AdminPageHeader
        title="Contacts"
        subtitle="Deduplicated by email address and linked to Company records"
      />
      <ContactsClient initialContacts={contacts} />
    </>
  );
}
