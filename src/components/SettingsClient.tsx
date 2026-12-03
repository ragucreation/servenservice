"use client";

import {
  Globe,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  ExternalLink,
  Plug,
  Cpu,
  GitBranch,
} from "lucide-react";
import { IntegrationsPanel } from "./IntegrationsPanel";
import { DbResetButton } from "./DbResetButton";

interface SettingsData {
  companyName: string;
  legalName: string;
  industry: string;
  foundedYear: string;
  companyType: string;
  tagline: string;
  aboutSummary: string;
  websiteUrl: string;
  address: string;
  registeredAddress: string;
  cin: string;
  gstin: string;
  dpiit: string;
  phone: string;
  email: string;
  whatsapp: string;
  linkedinUrl: string;
  turnstileSiteKey?: string | null;
}

interface MessagingStatus {
  gmailConfigured: boolean;
  whatsappConfigured: boolean;
  gmailEnabled: boolean;
  whatsappEnabled: boolean;
  gmailUser: string;
}

interface SystemStats {
  dbSizeKb: number;
  leadCount: number;
  contactCount: number;
  companyCount: number;
  cmsCount: number;
  versionCount: number;
  auditCount: number;
  emailCount: number;
  waCount: number;
  calCount: number;
}

export function SettingsClient({
  initialSettings,
  messaging,
  stats,
  canEdit = false,
}: {
  initialSettings: SettingsData;
  messaging: MessagingStatus;
  stats: SystemStats;
  canEdit?: boolean;
}) {
  return (
    <div className="max-w-5xl mx-auto animate-enter divide-y divide-black/[0.08]">
      {/* 1. Identity & Overview (Borderless Hero Strip) */}
      <section className="pb-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/serven-logo.svg"
              alt={initialSettings.companyName}
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  {initialSettings.companyName}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0E7C5B] text-[10px] font-semibold">
                  Permanent Profile
                </span>
              </div>
              <p className="text-xs font-medium text-[#424245]">
                {initialSettings.legalName}
              </p>
              <p className="text-xs text-[#6E6E73]">
                {initialSettings.industry} · Founded {initialSettings.foundedYear} ·{" "}
                {initialSettings.companyType}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {initialSettings.websiteUrl && (
              <a
                href={initialSettings.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-xs font-medium text-[#1D1D1F] transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[#007AFF]" />
                servenservices.com
                <ExternalLink className="w-3 h-3 text-[#86868B]" />
              </a>
            )}
            {initialSettings.linkedinUrl && (
              <a
                href={initialSettings.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#007AFF]/10 hover:bg-[#007AFF]/15 text-xs font-semibold text-[#007AFF] transition-colors"
              >
                LinkedIn
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-semibold text-[#007AFF]">
            “{initialSettings.tagline}”
          </div>
          <p className="text-xs text-[#424245] leading-relaxed">
            {initialSettings.aboutSummary}
          </p>
        </div>
      </section>

      {/* 2. Contact & Statutory Registration (2-Column Aligned Apple Grid) */}
      <section className="py-7 grid md:grid-cols-2 gap-x-12 gap-y-6">
        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
            Contact &amp; Offices
          </h3>
          <dl className="divide-y divide-black/[0.06] text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73] flex items-center gap-2 shrink-0">
                <Mail className="w-3.5 h-3.5 text-[#007AFF]" /> Email
              </dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{initialSettings.email}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73] flex items-center gap-2 shrink-0">
                <Phone className="w-3.5 h-3.5 text-[#34C759]" /> Phone &amp; WhatsApp
              </dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{initialSettings.phone}</dd>
            </div>
            <div className="py-2.5 flex items-start justify-between gap-4">
              <dt className="text-[#6E6E73] flex items-center gap-2 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#FF9500]" /> Business Office
              </dt>
              <dd className="text-[#1D1D1F] text-right leading-relaxed max-w-xs">
                {initialSettings.address}
              </dd>
            </div>
            <div className="py-2.5 flex items-start justify-between gap-4">
              <dt className="text-[#6E6E73] flex items-center gap-2 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#8E8E93]" /> Registered (RoC)
              </dt>
              <dd className="text-[#424245] text-right leading-relaxed max-w-xs">
                {initialSettings.registeredAddress}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#007AFF]" />
              Registration &amp; Statutory
            </h3>
            <span className="text-[10px] text-[#86868B]">Synced to Invoices</span>
          </div>
          <dl className="divide-y divide-black/[0.06] text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73]">CIN (RoC Chennai)</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">
                {initialSettings.cin} · <span className="text-[#248A3D] font-semibold">Active</span>
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73]">GSTIN</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{initialSettings.gstin}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73]">DPIIT Recognition</dt>
              <dd className="font-medium text-[#1D1D1F] text-right">{initialSettings.dpiit}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73]">Capital &amp; Incorporation</dt>
              <dd className="text-[#1D1D1F] text-right">
                9 Feb 2024 · ₹10L Auth / ₹24K Paid-up
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-[#6E6E73]">Directors</dt>
              <dd className="text-[#1D1D1F] text-right">
                Ramasubramaniaraja Sridhar Rengaraja · Suguna
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 3. Messaging Integrations (Embedded, Borderless) */}
      <section className="py-7 space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B] flex items-center gap-1.5">
          <Plug className="w-3.5 h-3.5 text-[#0E7C5B]" />
          Messaging Integrations
        </h3>
        <IntegrationsPanel initialStatus={messaging} canEdit={canEdit} embedded />
      </section>

      {/* 4. Lead Auto-Routing & System Health (2-Column Aligned) */}
      <section className="py-7 grid md:grid-cols-2 gap-x-12 gap-y-6">
        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5 text-[#AF52DE]" />
            Active Lead Auto-Routing
          </h3>
          <div className="divide-y divide-black/[0.06] text-xs text-[#1D1D1F]">
            {[
              ["Schedule a meeting", "Exec Task + Invite", "bg-[#007AFF]/10 text-[#007AFF]"],
              ["Become a partner", "Partners Pipeline", "bg-[#AF52DE]/10 text-[#AF52DE]"],
              ["Awareness / training", "Training Pipeline", "bg-[#FF9500]/10 text-[#FF9500]"],
              ["Additional information", "Auto-Reply + Nurture", "bg-[#34C759]/12 text-[#248A3D]"],
            ].map(([trigger, rule, cls]) => (
              <div key={trigger} className="py-2.5 flex items-center justify-between gap-4">
                <span>{trigger}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}>
                  {rule}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#1D1D1F]" />
            Database &amp; System Health
          </h3>
          <dl className="divide-y divide-black/[0.06] text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[#6E6E73]">Engine &amp; Storage</dt>
              <dd className="font-medium text-[#1D1D1F]">
                PostgreSQL · Prisma 6{stats.dbSizeKb > 0 ? ` (${stats.dbSizeKb} KB)` : ""}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[#6E6E73]">CRM (Leads / Contacts / Cos)</dt>
              <dd className="font-semibold text-[#1D1D1F]">
                {stats.leadCount} · {stats.contactCount} · {stats.companyCount}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[#6E6E73]">CMS (Services / Versions / Logs)</dt>
              <dd className="font-semibold text-[#1D1D1F]">
                {stats.cmsCount} · {stats.versionCount} · {stats.auditCount}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[#6E6E73]">Sent (Gmail / WhatsApp / Invites)</dt>
              <dd className="font-semibold text-[#007AFF]">
                {stats.emailCount} · {stats.waCount} · {stats.calCount}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[#6E6E73]">Spam Protection</dt>
              <dd className="font-medium text-[#1D1D1F]">
                {initialSettings.turnstileSiteKey
                  ? "Cloudflare Turnstile Live"
                  : "Turnstile Ready (Dev)"}
              </dd>
            </div>
          </dl>
          <div className="pt-2">
            <DbResetButton canReset={canEdit} />
          </div>
        </div>
      </section>

      {/* 5. Official Links & Directories */}
      <section className="pt-6 space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86868B]">
          Official Pages &amp; Directories
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[
            ["Website", "https://servenservices.com/"],
            ["About", "https://servenservices.com/about"],
            ["Services", "https://servenservices.com/services"],
            ["Team", "https://servenservices.com/team"],
            ["Clients", "https://servenservices.com/clients"],
            ["Blogs", "https://servenservices.com/blogs"],
            ["ESG Info", "https://servenservices.com/esg_about"],
            ["FAQs", "https://servenservices.com/faq"],
            ["Contact", "https://servenservices.com/contact"],
            ["LinkedIn ↗", "https://in.linkedin.com/company/serven-services-pvt-ltd"],
            ["The Org ↗", "https://theorg.com/org/serven-services-pvt-ltd"],
            ["ZaubaCorp ↗", "https://www.zaubacorp.com/SERVEN-SERVICES-PRIVATE-LIMITED-U70200TN2024PTC167422"],
            ["IndiaFilings ↗", "https://www.indiafilings.com/search/serven-services-private-limited-cin-U70200TN2024PTC167422"],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#007AFF]/10 hover:text-[#007AFF] text-[11px] font-medium text-[#1D1D1F] transition-colors"
            >
              {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
