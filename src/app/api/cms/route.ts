import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canEditCms } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import {
  createContentVersion,
  recordAuditLog,
  revalidatePublicSite,
} from "@/lib/audit";

type CmsType =
  | "CmsPage"
  | "Service"
  | "TeamMember"
  | "BlogPost"
  | "FaqItem"
  | "ClientLogo"
  | "Announcement";

export async function GET(req: Request) {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as CmsType | null;

  if (type === "CmsPage") {
    return NextResponse.json({ items: await prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }) });
  }
  if (type === "Service") {
    return NextResponse.json({ items: await prisma.service.findMany({ orderBy: { order: "asc" } }) });
  }
  if (type === "TeamMember") {
    return NextResponse.json({ items: await prisma.teamMember.findMany({ orderBy: { order: "asc" } }) });
  }
  if (type === "BlogPost") {
    return NextResponse.json({ items: await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }) });
  }
  if (type === "FaqItem") {
    return NextResponse.json({ items: await prisma.faqItem.findMany({ orderBy: { order: "asc" } }) });
  }
  if (type === "ClientLogo") {
    return NextResponse.json({ items: await prisma.clientLogo.findMany({ orderBy: { order: "asc" } }) });
  }
  if (type === "Announcement") {
    return NextResponse.json({ items: await prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }) });
  }

  const [pages, services, team, posts, faqs, clients, announcements] = await Promise.all([
    prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
    prisma.service.findMany({ orderBy: { order: "asc" } }),
    prisma.teamMember.findMany({ orderBy: { order: "asc" } }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faqItem.findMany({ orderBy: { order: "asc" } }),
    prisma.clientLogo.findMany({ orderBy: { order: "asc" } }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({
    pages,
    services,
    team,
    posts,
    faqs,
    clients,
    announcements,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const type = body?.type as CmsType;
  const data = body?.data ?? {};
  const id = body?.id ? String(body.id) : null;

  const status = String(data.status ?? "draft");
  const scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
  const publishedAt = status === "published" ? new Date() : data.publishedAt ? new Date(data.publishedAt) : null;

  let record: { id: string; [key: string]: unknown } | null = null;

  if (type === "CmsPage" && id) {
    record = await prisma.cmsPage.update({
      where: { id },
      data: {
        title: String(data.title),
        seoTitle: String(data.seoTitle),
        seoDescription: String(data.seoDescription),
        heroHeadline: String(data.heroHeadline),
        heroSubheadline: String(data.heroSubheadline),
        heroCtaText: String(data.heroCtaText ?? "Speak with an advisor"),
        heroCtaLink: String(data.heroCtaLink ?? "/contact"),
        body: typeof data.body === "string" ? data.body : JSON.stringify(data.body ?? {}),
        status,
        scheduledAt,
        publishedAt,
        updatedById: user.id,
      },
    });
  } else if (type === "Service") {
    const payload = {
      slug: String(data.slug),
      title: String(data.title),
      icon: String(data.icon ?? "Leaf"),
      shortText: String(data.shortText),
      longText: String(data.longText),
      order: Number(data.order ?? 1),
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.service.update({ where: { id }, data: payload })
      : await prisma.service.create({ data: payload });
  } else if (type === "TeamMember") {
    const payload = {
      name: String(data.name),
      roleTitle: String(data.roleTitle),
      bio: String(data.bio),
      avatarUrl: data.avatarUrl ? String(data.avatarUrl) : null,
      linkedinUrl: data.linkedinUrl ? String(data.linkedinUrl) : null,
      order: Number(data.order ?? 1),
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.teamMember.update({ where: { id }, data: payload })
      : await prisma.teamMember.create({ data: payload });
  } else if (type === "BlogPost") {
    const payload = {
      slug: String(data.slug),
      title: String(data.title),
      excerpt: String(data.excerpt),
      content: String(data.content),
      coverImage: data.coverImage ? String(data.coverImage) : null,
      authorName: String(data.authorName ?? user.name),
      category: String(data.category ?? "ESG Strategy"),
      seoTitle: String(data.seoTitle ?? data.title),
      seoDescription: String(data.seoDescription ?? data.excerpt),
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.blogPost.update({ where: { id }, data: payload })
      : await prisma.blogPost.create({ data: payload });
  } else if (type === "FaqItem") {
    const payload = {
      question: String(data.question),
      answer: String(data.answer),
      category: String(data.category ?? "General"),
      order: Number(data.order ?? 1),
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.faqItem.update({ where: { id }, data: payload })
      : await prisma.faqItem.create({ data: payload });
  } else if (type === "ClientLogo") {
    const payload = {
      name: String(data.name),
      kind: String(data.kind ?? "client"),
      logoUrl: data.logoUrl ? String(data.logoUrl) : null,
      websiteUrl: data.websiteUrl ? String(data.websiteUrl) : null,
      order: Number(data.order ?? 1),
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.clientLogo.update({ where: { id }, data: payload })
      : await prisma.clientLogo.create({ data: payload });
  } else if (type === "Announcement") {
    const payload = {
      title: String(data.title),
      message: String(data.message),
      linkText: data.linkText ? String(data.linkText) : null,
      linkUrl: data.linkUrl ? String(data.linkUrl) : null,
      status,
      scheduledAt,
      publishedAt,
      updatedById: user.id,
    };
    record = id
      ? await prisma.announcement.update({ where: { id }, data: payload })
      : await prisma.announcement.create({ data: payload });
  } else {
    return NextResponse.json({ error: "Invalid CMS content type" }, { status: 400 });
  }

  await createContentVersion({
    entityType: type,
    entityId: record.id,
    snapshot: record,
    note: String(body?.note ?? (status === "published" ? "Published update" : "Saved draft")),
    createdById: user.id,
  });

  await recordAuditLog({
    user,
    action: status === "published" ? "publish" : id ? "update" : "create",
    entityType: type,
    entityId: record.id,
    summary: `${status === "published" ? "Published" : "Saved"} ${type} (${String(
      (record as { title?: string; name?: string; question?: string }).title ??
        (record as { name?: string }).name ??
        (record as { question?: string }).question ??
        record.id
    )})`,
  });

  if (status === "published") {
    revalidatePublicSite();
  }

  return NextResponse.json({ record });
}
