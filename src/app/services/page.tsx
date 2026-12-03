import type { Metadata } from 'next';
import ServicesClient from '@/components/ServicesClient';

export const metadata: Metadata = {
  title: 'Services | Serven Services',
  description:
    'Where Strategy, Sustainability, and Innovation Come Together — explore Serven Services across ESG strategy, decarbonisation, circular economy, reporting, and sustainable financing.'
};

export default function ServicesPage() {
  return <ServicesClient />;
}
