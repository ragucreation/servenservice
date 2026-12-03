import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureSeeded();
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return {
    title: post?.seoTitle ?? post?.title ?? "Insights | Serven CRM System",
    description: post?.seoDescription ?? post?.excerpt,
  };
}

export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || (!preview && post.status !== "published")) {
    notFound();
  }

  return (
    <PublicShell preview={preview}>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <Link href="/blog" className="text-sm font-medium text-[#0E7C5B] hover:underline">
          ← Back to Insights
        </Link>
        <div className="space-y-3">
          <p className="text-xs font-semibold text-[#0E7C5B]">{post.category}</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#0B1F17] leading-tight">
            {post.title}
          </h1>
          <p className="text-sm text-[#5E6E66]">By {post.authorName}</p>
        </div>
        <div className="bg-white border border-[#DCE4DF] rounded-2xl p-6 sm:p-8 text-base text-[#24322B] leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </article>
    </PublicShell>
  );
}
