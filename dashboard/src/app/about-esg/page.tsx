import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { getCmsPage, getPublishedFaqs } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("about-esg");
  return {
    title: page?.seoTitle ?? "About ESG | Serven CRM System",
    description: page?.seoDescription,
  };
}

export default async function AboutEsgPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const [page, faqs] = await Promise.all([
    getCmsPage("about-esg", preview),
    getPublishedFaqs(preview),
  ]);

  let bodyData: {
    dimensions?: { code: string; name: string; detail: string }[];
  } = {};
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
            {page?.heroHeadline ?? "Understanding ESG"}
          </h1>
          <p className="text-base sm:text-lg text-[#B8CEC3] max-w-3xl leading-relaxed">
            {page?.heroSubheadline}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid md:grid-cols-3 gap-6">
          {(bodyData.dimensions ?? []).map((dim) => (
            <div
              key={dim.code}
              className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-3"
            >
              <span className="inline-flex w-9 h-9 rounded-lg bg-[#0E7C5B] text-white font-semibold items-center justify-center">
                {dim.code}
              </span>
              <h2 className="text-lg font-semibold text-[#0B1F17]">{dim.name}</h2>
              <p className="text-sm text-[#4B5B53] leading-relaxed">{dim.detail}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#0B1F17]">ESG Readiness FAQs</h2>
          {faqs.map((faq) => (
            <div key={faq.id} className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-2">
              <h3 className="text-base font-semibold text-[#0B1F17]">{faq.question}</h3>
              <p className="text-sm text-[#4B5B53] leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#0E7C5B] text-white rounded-2xl p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold">Ready to benchmark your ESG maturity?</h3>
            <p className="text-sm text-emerald-100 mt-1">
              Request an executive briefing or workforce training session.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-5 py-2.5 rounded-xl bg-white text-[#0B1F17] text-sm font-semibold hover:bg-emerald-50"
          >
            {page?.heroCtaText ?? "Assess your readiness"}
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
