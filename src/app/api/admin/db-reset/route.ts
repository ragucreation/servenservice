import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getSessionUser,
  canManageUsers,
  SESSION_COOKIE_NAME,
  signSessionToken,
  type UserRole,
} from "@/lib/auth";
import { resetAndReseedDatabase } from "@/lib/seed";
import { recordAuditLog, revalidatePublicSite } from "@/lib/audit";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) {
    return NextResponse.json({ error: "Only Admins can reset the database" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (String(body?.confirm ?? "").trim() !== "RESET") {
    return NextResponse.json(
      { error: "Type RESET to confirm database reset." },
      { status: 400 }
    );
  }

  await resetAndReseedDatabase();
  revalidatePublicSite();

  // Re-bind session cookie to the freshly seeded admin account
  const freshAdmin = await prisma.user.findFirst({
    where: { role: "admin", active: true },
  });

  if (freshAdmin) {
    await recordAuditLog({
      user: {
        id: freshAdmin.id,
        email: freshAdmin.email,
        role: freshAdmin.role as UserRole,
      },
      action: "delete",
      entityType: "Database",
      entityId: "dev.db",
      summary: "Reset and re-seeded database to initial demo state",
    });
  }

  const res = NextResponse.json({ ok: true });
  if (freshAdmin) {
    const token = signSessionToken(freshAdmin.id, freshAdmin.role as UserRole);
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return res;
}
