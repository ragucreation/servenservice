import type { Metadata } from 'next';
import AboutClient from '@/components/AboutClient';

export const metadata: Metadata = {
  title: 'About Us | Serven Services',
  description:
    'Your Bottom Line Depends on Our Lifeline – Go Carbon Neutral! Learn about Serven Services’ vision, mission, and ESG advisory.'
};

export default function AboutPage() {
  return <AboutClient />;
}
