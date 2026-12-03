import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageUsers, hashPassword } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      title: true,
      active: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const rawPassword = body?.password !== undefined ? String(body.password) : "";
  const password = rawPassword.trim() || "Welcome@123";
  if (rawPassword.trim() && rawPassword.trim().length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }
  const role = ["admin", "editor", "consultant"].includes(String(body?.role))
    ? String(body.role)
    : "consultant";

  if (!name || !email) {
    return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "A user with this email already exists." },
      { status: 409 }
    );
  }

  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      title: String(body?.title ?? "ESG Consultant"),
    },
    select: { id: true, name: true, email: true, role: true, title: true, active: true },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "User",
    entityId: created.id,
    summary: `Created user ${created.email} with role ${created.role}`,
  });

  return NextResponse.json({ user: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (body?.active === false && (target.role === "admin" || target.id === user.id)) {
    return NextResponse.json(
      { error: "Admin accounts cannot be disabled." },
      { status: 400 }
    );
  }

  const newPassword = body?.password !== undefined ? String(body.password).trim() : "";
  if (body?.password !== undefined && newPassword.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(body?.role ? { role: String(body.role) } : {}),
      ...(body?.active !== undefined ? { active: Boolean(body.active) } : {}),
      ...(body?.title ? { title: String(body.title) } : {}),
      ...(newPassword ? { passwordHash: hashPassword(newPassword) } : {}),
    },
    select: { id: true, name: true, email: true, role: true, title: true, active: true },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "User",
    entityId: id,
    summary: newPassword
      ? `Updated user ${updated.email} (password changed)`
      : `Updated user ${updated.email} (role: ${updated.role}, active: ${updated.active})`,
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });

  if (id === user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own logged-in account." },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await prisma.user.delete({ where: { id } });

  await recordAuditLog({
    user,
    action: "delete",
    entityType: "User",
    entityId: id,
    summary: `Deleted user ${target.email}`,
  });

  return NextResponse.json({ ok: true });
}
