import { requireAdminPage } from "@/lib/require-admin";
import { canEditCms } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { MediaClient } from "@/components/MediaClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const user = await requireAdminPage();
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <AdminPageHeader
        title="Media Library"
        subtitle="Images, videos, PDFs, Docs, and Presentations for CMS pages and resources"
      />
      <MediaClient
        initialAssets={JSON.parse(JSON.stringify(assets))}
        canEdit={canEditCms(user.role)}
      />
    </>
  );
}
