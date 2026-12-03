import { prisma } from "./prisma";
import { ensureSeeded } from "./seed";

function isLive(status: string, scheduledAt: Date | null, preview: boolean) {
  if (preview) return true;
  if (status === "published") return true;
  if (status === "scheduled" && scheduledAt && scheduledAt <= new Date()) {
    return true;
  }
  return false;
}

export async function getSiteShellData(preview = false) {
  await ensureSeeded();
  const [settings, announcements] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  const activeAnnouncement =
    announcements.find((a) => isLive(a.status, a.scheduledAt, preview)) ?? null;

  return { settings, activeAnnouncement };
}

export async function getCmsPage(slug: string, preview = false) {
  await ensureSeeded();
  const page = await prisma.cmsPage.findUnique({ where: { slug } });
  if (!page) return null;
  if (!isLive(page.status, page.scheduledAt, preview) && !preview) {
    return null;
  }
  return page;
}

export async function getPublishedServices(preview = false) {
  await ensureSeeded();
  const all = await prisma.service.findMany({ orderBy: { order: "asc" } });
  return all.filter((s) => isLive(s.status, s.scheduledAt, preview));
}

export async function getPublishedTeam(preview = false) {
  await ensureSeeded();
  const all = await prisma.teamMember.findMany({ orderBy: { order: "asc" } });
  return all.filter((t) => isLive(t.status, t.scheduledAt, preview));
}

export async function getPublishedBlogPosts(preview = false) {
  await ensureSeeded();
  const all = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });
  return all.filter((b) => isLive(b.status, b.scheduledAt, preview));
}

export async function getPublishedFaqs(preview = false) {
  await ensureSeeded();
  const all = await prisma.faqItem.findMany({ orderBy: { order: "asc" } });
  return all.filter((f) => isLive(f.status, f.scheduledAt, preview));
}

export async function getPublishedClients(preview = false) {
  await ensureSeeded();
  const all = await prisma.clientLogo.findMany({ orderBy: { order: "asc" } });
  return all.filter((c) => isLive(c.status, c.scheduledAt, preview));
}

export async function getActiveFormOptions() {
  await ensureSeeded();
  const options = await prisma.formOption.findMany({
    where: { active: true },
    orderBy: [{ group: "asc" }, { order: "asc" }],
  });
  return {
    orgSizes: options.filter((o) => o.group === "org_size"),
    esgInterests: options.filter((o) => o.group === "esg_interest"),
  };
}
