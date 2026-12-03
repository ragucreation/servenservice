import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { getCmsPage, getPublishedTeam } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("about");
  return {
    title: page?.seoTitle ?? "About Us | Serven CRM System",
    description: page?.seoDescription,
  };
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const [page, team] = await Promise.all([
    getCmsPage("about", preview),
    getPublishedTeam(preview),
  ]);

  let bodyData: { story?: string; values?: string[] } = {};
  try {
    bodyData = page?.body ? JSON.parse(page.body) : {};
  } catch {
    bodyData = {};
  }

  return (
    <PublicShell preview={preview}>
      <section className="bg-[#0B1F17] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {page?.heroHeadline ?? "Built by assurance leads and climate engineers."}
          </h1>
          <p className="text-base sm:text-lg text-[#B8CEC3] max-w-3xl leading-relaxed">
            {page?.heroSubheadline}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="bg-white border border-[#DCE4DF] rounded-2xl p-8 space-y-4">
          <h2 className="text-xl font-semibold text-[#0B1F17]">Our Mission</h2>
          <p className="text-sm sm:text-base text-[#3B4A43] leading-relaxed">
            {bodyData.story}
          </p>
          {bodyData.values && (
            <ul className="space-y-2 pt-2 text-sm text-[#24322B]">
              {bodyData.values.map((v, idx) => (
                <li key={idx}>â€¢ {v}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-[#0B1F17]">Leadership & Practice Leads</h2>
            <Link href="/contact" className="text-sm font-semibold text-[#0E7C5B] hover:underline">
              Work with our team
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {team.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-2"
              >
                <div className="w-11 h-11 rounded-full bg-[#E6EFEA] text-[#0E7C5B] font-semibold flex items-center justify-center">
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <h3 className="text-base font-semibold text-[#0B1F17] pt-1">{member.name}</h3>
                <p className="text-xs font-medium text-[#0E7C5B]">{member.roleTitle}</p>
                <p className="text-sm text-[#4B5B53] leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
