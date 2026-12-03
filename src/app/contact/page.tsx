import type { Metadata } from 'next';
import ContactClient from '@/components/ContactClient';

export const metadata: Metadata = {
  title: 'Contact | Serven Services',
  description:
    'Contact Serven Services Pvt Ltd in Chennai for ESG advisory, decarbonisation, sustainability reporting (BRSR & GRI), circular economy, and EPR compliance.'
};

export default function ContactPage() {
  return <ContactClient />;
}
