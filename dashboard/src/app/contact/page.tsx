import type { Metadata } from "next";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import {
  getActiveFormOptions,
  getCmsPage,
  getSiteShellData,
} from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("contact");
  return {
    title: page?.seoTitle ?? "Contact | Serven CRM System",
    description: page?.seoDescription,
  };
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const [page, { settings }, { orgSizes, esgInterests }] = await Promise.all([
    getCmsPage("contact", preview),
    getSiteShellData(preview),
    getActiveFormOptions(),
  ]);

  return (
    <PublicShell preview={preview}>
      <section className="bg-[#0B1F17] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {page?.heroHeadline ?? "Start a conversation with our advisory desk."}
          </h1>
          <p className="text-base text-[#B8CEC3] max-w-2xl">
            {page?.heroSubheadline}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8">
          <ContactForm
            orgSizes={orgSizes}
            esgInterests={esgInterests}
            turnstileSiteKey={settings?.turnstileSiteKey}
          />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#DCE4DF] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0B1F17]">Advisory Desk</h2>
            <div className="space-y-3 text-sm text-[#3B4A43]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0E7C5B] mt-0.5 shrink-0" />
                <span>{settings?.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#0E7C5B] shrink-0" />
                <span>{settings?.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#0E7C5B] shrink-0" />
                <span>{settings?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-[#0E7C5B] shrink-0" />
                <span>WhatsApp: {settings?.whatsapp}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#E6EFEA] border border-[#CBE0D5] rounded-2xl p-6 space-y-2">
            <h3 className="text-sm font-semibold text-[#0B1F17]">Automated Lead Routing</h3>
            <ul className="text-xs text-[#2D3E36] space-y-1.5 leading-relaxed">
              <li>â€¢ <strong>Schedule a meeting:</strong> High-priority executive task + calendar invite</li>
              <li>â€¢ <strong>Become a partner:</strong> Routed to Partners pipeline</li>
              <li>â€¢ <strong>Awareness / training:</strong> Routed to Training pipeline</li>
              <li>â€¢ <strong>Additional info:</strong> Auto-reply email + Day-3 nurture follow-up</li>
            </ul>
          </div>
        </aside>
      </section>
    </PublicShell>
  );
}
