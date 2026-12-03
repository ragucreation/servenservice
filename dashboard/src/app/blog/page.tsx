import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { getPublishedBlogPosts } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";
  const posts = await getPublishedBlogPosts(preview);

  return (
    <PublicShell preview={preview}>
      <section className="bg-[#0B1F17] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            ESG Insights & Regulatory Briefings
          </h1>
          <p className="text-base text-[#B8CEC3]">
            Practical guidance on CSRD, BRSR Core, Scope 3, and assurance readiness.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 grid gap-6">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}${preview ? "?preview=1" : ""}`}
            className="bg-white border border-[#DCE4DF] hover:border-[#0E7C5B] rounded-2xl p-6 sm:p-8 transition-colors space-y-2.5"
          >
            <div className="flex items-center gap-3 text-xs text-[#5E6E66]">
              <span className="font-semibold text-[#0E7C5B]">{post.category}</span>
              <span>•</span>
              <span>By {post.authorName}</span>
            </div>
            <h2 className="text-xl font-semibold text-[#0B1F17]">{post.title}</h2>
            <p className="text-sm text-[#4B5B53] leading-relaxed">{post.excerpt}</p>
          </Link>
        ))}
      </section>
    </PublicShell>
  );
}
