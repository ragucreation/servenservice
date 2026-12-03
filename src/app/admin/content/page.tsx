import { requireAdminPage } from "@/lib/require-admin";
import { canEditCms } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { ContentHubClient } from "@/components/ContentHubClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const user = await requireAdminPage();

  const [pages, services, team, posts, faqs, clients, announcements] =
    await Promise.all([
      prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
      prisma.service.findMany({ orderBy: { order: "asc" } }),
      prisma.teamMember.findMany({ orderBy: { order: "asc" } }),
      prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.faqItem.findMany({ orderBy: { order: "asc" } }),
      prisma.clientLogo.findMany({ orderBy: { order: "asc" } }),
      prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }),
    ]);

  return (
    <>
      <AdminPageHeader
        title="Content Management (CMS)"
        subtitle="Pages, 13 Services, Team, Blog, FAQ, Clients, Announcements — with Draft, Schedule, Versions & Live Preview"
      />
      <ContentHubClient
        initialData={JSON.parse(
          JSON.stringify({ pages, services, team, posts, faqs, clients, announcements })
        )}
        canEdit={canEditCms(user.role)}
      />
    </>
  );
}
