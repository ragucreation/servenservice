import type { Metadata } from 'next';
import TeamClient from '@/components/TeamClient';

export const metadata: Metadata = {
  title: 'Team | Serven Services',
  description:
    'Meet the leadership and ESG practitioners at Serven Services — combining 33+ years of financial rigor, sustainability advisory, decarbonisation, and social impact.'
};

export default function TeamPage() {
  return <TeamClient />;
}
