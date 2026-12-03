import type { Metadata } from 'next';
import FaqClient from '@/components/FaqClient';

export const metadata: Metadata = {
  title: 'FAQ | Serven Services',
  description:
    'Answers to common questions about ESG, small businesses, Scope 2 emissions reporting, and sustainability frameworks.'
};

export default function FAQPage() {
  return <FaqClient />;
}
