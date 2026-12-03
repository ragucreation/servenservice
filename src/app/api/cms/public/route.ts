import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };

  if (type === "Announcement") {
    const items = await prisma.announcement.findMany({
      where: { status: "published" },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items }, { headers });
  }

  if (type === "FaqItem") {
    const items = await prisma.faqItem.findMany({
      where: { status: "published" },
      orderBy: { order: "asc" },
    });
    return NextResponse.json({ items }, { headers });
  }

  if (type === "BlogPost") {
    const items = await prisma.blogPost.findMany({
      where: { status: "published" },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items }, { headers });
  }

  const [announcements, faqs, services, posts, team, clients] = await Promise.all([
    prisma.announcement.findMany({ where: { status: "published" }, orderBy: { createdAt: "desc" } }),
    prisma.faqItem.findMany({ where: { status: "published" }, orderBy: { order: "asc" } }),
    prisma.service.findMany({ where: { status: "published" }, orderBy: { order: "asc" } }),
    prisma.blogPost.findMany({ where: { status: "published" }, orderBy: { createdAt: "desc" } }),
    prisma.teamMember.findMany({ where: { status: "published" }, orderBy: { order: "asc" } }),
    prisma.clientLogo.findMany({ where: { status: "published" }, orderBy: { order: "asc" } }),
  ]);

  return NextResponse.json(
    { announcements, faqs, services, posts, team, clients },
    { headers }
  );
}
