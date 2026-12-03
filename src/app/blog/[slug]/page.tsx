import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogDetailClient from '@/components/BlogDetailClient';
import { BLOG_CARDS } from '@/data/blogData';

type ArticlePageProps = { params: { slug: string } };

export function generateStaticParams() {
  return BLOG_CARDS.map(({ id }) => ({ slug: id }));
}

export function generateMetadata({ params }: ArticlePageProps): Metadata {
  const post = BLOG_CARDS.find(({ id }) => id === params.slug);
  return post ? { title: `${post.title} | Serven Services`, description: post.cardExcerpt } : {};
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const post = BLOG_CARDS.find(({ id }) => id === params.slug);
  if (!post) notFound();

  return <BlogDetailClient slug={post.id} />;
}
