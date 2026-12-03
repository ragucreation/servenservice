import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "./auth";
import { ensureSeeded } from "./seed";

export async function requireAdminPage(): Promise<SessionUser> {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}
