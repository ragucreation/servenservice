import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Serven CRM System",
  description:
    "Audit-ready ESG strategy, Scope 1-3 carbon accounting, BRSR & CSRD reporting, and executive training.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[#F7F8F6] text-[#141D19] font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
