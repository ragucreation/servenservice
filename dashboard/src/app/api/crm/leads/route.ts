import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const pipeline = searchParams.get("pipeline");
  const status = searchParams.get("status");

  const leads = await prisma.lead.findMany({
    where: {
      ...(pipeline && pipeline !== "all" ? { pipeline } : {}),
      ...(status && status !== "all" ? { status } : {}),
    },
    include: {
      contact: true,
      company: true,
      assignedOwner: { select: { id: true, name: true, email: true, role: true } },
      tasks: { orderBy: { createdAt: "desc" } },
      notifications: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ leads });
}
