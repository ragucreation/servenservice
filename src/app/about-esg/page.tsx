import type { Metadata } from 'next';
import AboutEsgClient from '@/components/AboutEsgClient';

export const metadata: Metadata = {
  title: 'About ESG | Serven Services',
  description:
    'Explore Environmental (E), Social (S), and Governance (G) factors that drive mandatory corporate sustainability, compliance, and long-term resilience.'
};

export default function AboutEsgPage() {
  return <AboutEsgClient />;
}
