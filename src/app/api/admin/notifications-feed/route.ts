import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [newUsers, newCompanies, recentLeads, recentAudits] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.company.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, size: true, createdAt: true },
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        contact: { select: { name: true, email: true } },
        company: { select: { name: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const items = [
    ...newUsers.map((u) => ({
      id: `user-${u.id}`,
      kind: "New User",
      title: `${u.name} (${u.role})`,
      subtitle: u.email,
      href: "/admin/users",
      createdAt: u.createdAt,
    })),
    ...newCompanies.map((c) => ({
      id: `company-${c.id}`,
      kind: "New Company",
      title: c.name,
      subtitle: `Size: ${c.size}`,
      href: "/admin/companies",
      createdAt: c.createdAt,
    })),
    ...recentLeads.map((l) => ({
      id: `lead-${l.id}`,
      kind: "New Lead",
      title: `${l.contact.name} · ${l.company?.name ?? "Independent"}`,
      subtitle: `Pipeline: ${l.pipeline}`,
      href: `/admin/leads/${l.id}`,
      createdAt: l.createdAt,
    })),
    ...recentAudits.map((a) => ({
      id: `audit-${a.id}`,
      kind: "System Activity",
      title: a.summary,
      subtitle: `${a.userEmail} · ${a.action}`,
      href: "/admin/audit-log",
      createdAt: a.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 15);

  return NextResponse.json({ items });
}
