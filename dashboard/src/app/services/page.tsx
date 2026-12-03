import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { ServiceIcon } from "@/components/ServiceIcon";
import { getPublishedServices } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";
  const services = await getPublishedServices(preview);

  return (
    <PublicShell preview={preview}>
      <section className="bg-[#0B1F17] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {services.length} Specialized ESG Practices
          </h1>
          <p className="text-base text-[#B8CEC3] max-w-2xl">
            Every practice is editable, versioned, and published from the unified CMS at /admin.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((svc) => (
          <article
            key={svc.id}
            id={svc.slug}
            className="bg-white border border-[#DCE4DF] rounded-2xl p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] text-[#0E7C5B] flex items-center justify-center">
                  <ServiceIcon name={svc.icon} className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-[#6B7C73]">#{svc.order}</span>
              </div>
              <h2 className="text-lg font-semibold text-[#0B1F17]">{svc.title}</h2>
              <p className="text-sm font-medium text-[#2A3B33]">{svc.shortText}</p>
              <p className="text-sm text-[#4B5B53] leading-relaxed">{svc.longText}</p>
            </div>
            <Link
              href={`/contact?service=${encodeURIComponent(svc.slug)}`}
              className="text-sm font-semibold text-[#0E7C5B] hover:underline pt-2"
            >
              Request proposal for this practice
            </Link>
          </article>
        ))}
      </section>
    </PublicShell>
  );
}
