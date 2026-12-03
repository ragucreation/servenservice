import type { Metadata } from 'next';
import BlogClient from '../../components/BlogClient';

export const metadata: Metadata = {
  title: 'Blog | Serven Services',
  description:
    'Sustainability, ESG, carbon accounting, and Scope 2 climate strategy insights from Serven Services.'
};

export default function BlogPage() {
  return <BlogClient />;
}
