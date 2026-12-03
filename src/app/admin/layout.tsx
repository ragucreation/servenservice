import "./admin.css";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { AdminShell } from "@/components/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureSeeded();
  const user = await getSessionUser();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <AdminShell user={user} title="">
      {children}
    </AdminShell>
  );
}
