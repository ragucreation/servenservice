import { requireAdminPage } from "@/lib/require-admin";
import { canManageUsers } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { UsersClient } from "@/components/UsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await requireAdminPage();
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, title: true, active: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <>
      <AdminPageHeader
        title="Users and Roles"
        subtitle="Role-based permissions for Admin, Editor, and Consultant teams"
      />
      <UsersClient
        initialUsers={users}
        canManage={canManageUsers(user.role)}
        currentUserId={user.id}
      />
    </>
  );
}
