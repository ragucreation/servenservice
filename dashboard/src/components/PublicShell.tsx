import Link from "next/link";
import { Leaf, ShieldCheck, ArrowUpRight } from "lucide-react";
import { getSiteShellData } from "@/lib/public-data";

export async function PublicShell({
  children,
  preview = false,
}: {
  children: React.ReactNode;
  preview?: boolean;
}) {
  const { settings, activeAnnouncement } = await getSiteShellData(preview);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#141D19]">
      {preview && (
        <div className="bg-amber-400 text-[#141D19] text-xs font-semibold px-4 py-1.5 text-center">
          CMS Live Preview Mode — Showing draft and scheduled content alongside published items
        </div>
      )}

      {activeAnnouncement && (
        <div className="bg-[#0B1F17] text-[#E6EFEA] text-xs sm:text-sm px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="font-semibold text-emerald-300">
              {activeAnnouncement.title}:
            </span>
            <span>{activeAnnouncement.message}</span>
            {activeAnnouncement.linkText && activeAnnouncement.linkUrl && (
              <Link
                href={activeAnnouncement.linkUrl}
                className="inline-flex items-center gap-1 underline underline-offset-4 text-emerald-300 hover:text-white font-medium"
              >
                {activeAnnouncement.linkText}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-[#F7F8F6]/90 backdrop-blur border-b border-[#DCE4DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="w-8 h-8 rounded-lg bg-[#0E7C5B] text-white flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </span>
            <span className="text-base text-[#0B1F17]">
              {settings?.companyName ?? "Serven Services"}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3B4A43]">
            <Link href="/" className="hover:text-[#0E7C5B] transition-colors">
              Home
            </Link>
            <Link href="/about" className="hover:text-[#0E7C5B] transition-colors">
              About
            </Link>
            <Link href="/about-esg" className="hover:text-[#0E7C5B] transition-colors">
              About ESG
            </Link>
            <Link href="/services" className="hover:text-[#0E7C5B] transition-colors">
              Services
            </Link>
            <Link href="/blog" className="hover:text-[#0E7C5B] transition-colors">
              Insights
            </Link>
            <Link href="/contact" className="hover:text-[#0E7C5B] transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-[#CBD6D0] text-[#2B3933] hover:bg-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#0E7C5B]" />
              Admin Portal
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center text-sm font-medium px-4 py-2 rounded-lg bg-[#0E7C5B] text-white hover:bg-[#0B6349] transition-colors"
            >
              Speak with an advisor
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0B1F17] text-[#CFE0D7] border-t border-[#1C3A2D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 text-white font-semibold">
              <span className="w-7 h-7 rounded-md bg-[#0E7C5B] flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </span>
              <span>{settings?.companyName ?? "Serven Services"}</span>
            </div>
            <p className="text-sm text-[#9FB8AC] max-w-md leading-relaxed">
              {settings?.tagline ?? "ESG and sustainability consulting for responsible business growth."}
            </p>
            <div className="text-xs text-[#8AA598] space-y-1 pt-2">
              <p>{settings?.address}</p>
              <p>
                {settings?.phone} · {settings?.email}
              </p>
              <p>WhatsApp Advisory Desk: {settings?.whatsapp}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Practice</p>
            <ul className="space-y-2 text-[#9FB8AC]">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/about-esg" className="hover:text-white">About ESG</Link></li>
              <li><Link href="/services" className="hover:text-white">All 13 Services</Link></li>
              <li><Link href="/blog" className="hover:text-white">Insights & Blog</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-white">Connect</p>
            <ul className="space-y-2 text-[#9FB8AC]">
              <li><Link href="/contact" className="hover:text-white">Contact & Briefing</Link></li>
              {settings?.linkedinUrl && (
                <li><a href={settings.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a></li>
              )}
              {settings?.twitterUrl && (
                <li><a href={settings.twitterUrl} target="_blank" rel="noreferrer" className="hover:text-white">X / Twitter</a></li>
              )}
              <li><Link href="/admin" className="hover:text-emerald-300">CRM & CMS Admin (/admin)</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#183328] py-4 px-4 text-center text-xs text-[#7E998C]">
          © {new Date().getFullYear()} {settings?.companyName ?? "Serven Services"}. Unified ESG CRM &amp; CMS.
        </div>
      </footer>
    </div>
  );
}
