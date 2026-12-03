import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ServiceIcon } from "@/components/ServiceIcon";
import {
  getCmsPage,
  getPublishedClients,
  getPublishedFaqs,
  getPublishedServices,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("home");
  return {
    title: page?.seoTitle ?? "Serven CRM System",
    description: page?.seoDescription ?? "Enterprise ESG Advisory & Reporting",
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const [page, services, clients, faqs] = await Promise.all([
    getCmsPage("home", preview),
    getPublishedServices(preview),
    getPublishedClients(preview),
    getPublishedFaqs(preview),
  ]);

  let bodyData: {
    stats?: { value: string; label: string }[];
    pillars?: { title: string; text: string }[];
  } = {};
  try {
    bodyData = page?.body ? JSON.parse(page.body) : {};
  } catch {
    bodyData = {};
  }

  return (
    <PublicShell preview={preview}>
      {/* Hero */}
      <section className="bg-[#0B1F17] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
              {page?.heroHeadline ?? "Turn ESG mandates into verifiable operational advantage."}
            </h1>
            <p className="text-lg text-[#B8CEC3] leading-relaxed max-w-2xl">
              {page?.heroSubheadline}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={page?.heroCtaLink ?? "/contact"}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0E7C5B] hover:bg-[#139870] text-white text-sm font-semibold transition-colors"
              >
                {page?.heroCtaText ?? "Book an executive briefing"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#2C5343] text-[#DCEAE3] hover:bg-[#123024] text-sm font-medium transition-colors"
              >
                Explore 13 practices
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid gap-4">
            {(bodyData.stats ?? []).map((st, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#112B21] border border-[#1E4636] p-6 flex items-baseline justify-between gap-4"
              >
                <span className="text-3xl font-semibold text-emerald-300">{st.value}</span>
                <span className="text-sm text-[#B8CEC3] text-right">{st.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {(bodyData.pillars ?? []).map((pillar, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-[#0E7C5B]" />
              <h2 className="text-lg font-semibold text-[#0B1F17]">{pillar.title}</h2>
              <p className="text-sm text-[#4B5B53] leading-relaxed">{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Services */}
      <section className="bg-white border-y border-[#DCE4DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F17]">
                Advisory & Assurance Practices
              </h2>
              <p className="text-sm text-[#4B5B53] mt-1">
                {services.length} specialized ESG capabilities managed directly from our CMS.
              </p>
            </div>
            <Link
              href="/services"
              className="text-sm font-semibold text-[#0E7C5B] hover:underline inline-flex items-center gap-1"
            >
              View all {services.length} services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.slice(0, 6).map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl border border-[#DCE4DF] bg-[#FAFBF9] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] text-[#0E7C5B] flex items-center justify-center">
                  <ServiceIcon name={svc.icon} className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#0B1F17]">{svc.title}</h3>
                <p className="text-sm text-[#4B5B53] leading-relaxed">{svc.shortText}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients & Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-xl font-semibold text-[#0B1F17]">
            Trusted by enterprises, supply chains, and assurance partners
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {clients.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-[#DCE4DF] rounded-xl px-4 py-5 text-center flex flex-col items-center justify-center gap-1"
            >
              <span className="text-sm font-semibold text-[#141D19]">{c.name}</span>
              <span className="text-[11px] text-[#5E6E66] capitalize">{c.kind}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-[#EFF3F0] border-t border-[#DCE4DF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <h2 className="text-2xl font-semibold text-[#0B1F17]">Frequently asked questions</h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-2"
              >
                <h3 className="text-base font-semibold text-[#0B1F17]">{faq.question}</h3>
                <p className="text-sm text-[#4B5B53] leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
