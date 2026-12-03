import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans } from 'next/font/google';
import PageLoader from '@/components/PageLoader';
import RouteTransitionLoader from '@/components/RouteTransitionLoader';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display'
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body'
});

export const metadata: Metadata = {
  title: 'Serven Services — Shaping a Sustainable Future with Purpose and Innovation',
  description:
    'Serven Services Private Limited helps businesses integrate ESG, decarbonisation, circular economy, and sustainability reporting into everyday decisions.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${instrumentSans.variable}`}>
      <body id="top">
        <PageLoader />
        <RouteTransitionLoader />
        {children}
      </body>
    </html>
  );
}
