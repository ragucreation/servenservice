import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageUsers } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog, revalidatePublicSite } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) {
    return NextResponse.json({ error: "Only Admins can update site settings" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const settings = await prisma.siteSetting.update({
    where: { id: "default" },
    data: {
      companyName: String(body?.companyName ?? "Serven Services"),
      legalName: String(body?.legalName ?? "Serven Services Private Limited"),
      industry: String(body?.industry ?? "Business Consulting → ESG & Sustainability"),
      foundedYear: String(body?.foundedYear ?? "2024"),
      companyType: String(body?.companyType ?? "Privately held · 2–10 employees"),
      tagline: String(body?.tagline ?? ""),
      aboutSummary: String(body?.aboutSummary ?? ""),
      websiteUrl: String(body?.websiteUrl ?? "https://servenservices.com"),
      address: String(body?.address ?? ""),
      registeredAddress: String(body?.registeredAddress ?? ""),
      cin: String(body?.cin ?? ""),
      gstin: String(body?.gstin ?? ""),
      dpiit: String(body?.dpiit ?? ""),
      phone: String(body?.phone ?? ""),
      email: String(body?.email ?? ""),
      whatsapp: String(body?.whatsapp ?? ""),
      linkedinUrl: String(body?.linkedinUrl ?? ""),
      twitterUrl: String(body?.twitterUrl ?? ""),
      youtubeUrl: String(body?.youtubeUrl ?? ""),
      turnstileSiteKey: String(body?.turnstileSiteKey ?? ""),
    },
  });

  await recordAuditLog({
    user,
    action: "update",
    entityType: "SiteSetting",
    entityId: "default",
    summary: `Updated global site settings`,
  });
  revalidatePublicSite();

  return NextResponse.json({ settings });
}
