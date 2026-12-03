'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Linkedin,
  Link2,
  Mail,
  Check
} from 'lucide-react';
import { configureGsap, initBidirectionalReveals } from '@/lib/gsapReveals';
import { BLOG_CARDS } from '@/data/blogData';
import BlogArticleContent from './BlogArticleContent';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';

gsap.registerPlugin(ScrollTrigger);

const COVERS: Record<string, string> = {
  'carbon-accounting-software': '/blog-carbon-accounting-hero.jpg',
  'scope-2-dilemma': '/blog-scope2-hero.jpg'
};

const TAKEAWAYS: Record<string, string[]> = {
  'carbon-accounting-software': [
    'Global carbon accounting software valuation reached USD $12.73B in 2022',
    'Projected to grow from $15.31B (2023) to $64.39B by 2030 at 22.8% CAGR',
    'Tracks Scope 1, 2 & 3 GHG emissions across operations and value chains',
    'Supports net-zero target setting and climate regulation risk mitigation',
    'Combines specialist advisory with software for verifiable ESG reporting'
  ],
  'scope-2-dilemma': [
    'Balances local grid “physical reality” with green energy “contractual reality”',
    'GHG Protocol requires Dual Reporting: location-based & market-based figures',
    'Location-based data reflects regional grid carbon intensity',
    'Market-based data highlights renewable energy procurement investments',
    'Prevents accidental greenwashing with transparent, defensible climate data'
  ]
};

const FIGURE_CAPTIONS: Record<string, string> = {
  'carbon-accounting-software':
    'Carbon Neutral framework: quantifying, managing, and reducing organizational GHG emissions.',
  'scope-2-dilemma':
    'GHG Scope 1, Scope 2, and Scope 3 emissions breakdown across operations and energy procurement.'
};

export default function BlogDetailClient({ slug }: { slug: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const post = BLOG_CARDS.find((item) => item.id === slug) ?? BLOG_CARDS[0];
  const otherPost = BLOG_CARDS.find((item) => item.id !== post.id);
  const takeaways = TAKEAWAYS[post.id] ?? [];
  const coverImage = COVERS[post.id] ?? '/blog-carbon-accounting-hero.jpg';
  const figureCaption = FIGURE_CAPTIONS[post.id] ?? post.imageAlt;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    configureGsap();
    const cleanupReveals = initBidirectionalReveals(rootRef.current);

    const ctx = gsap.context(() => {
      gsap.from('.bl-detail-cover', {
        y: 26,
        scale: 0.98,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity'
      });

      gsap.from('.bl-detail-head-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity'
      });
    }, rootRef);

    return () => {
      cleanupReveals();
      ctx.revert();
    };
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  return (
    <div ref={rootRef} className="bl-page bl-detail-page">
      <Navbar />

      <main className="bl-detail">
        {/* Top Muted Olive-Forest Masthead with Overlapping Hero Image (Reference UI 2) */}
        <div className="bl-detail-masthead">
          <div className="bl-detail-cover">
            <img src={coverImage} alt={post.title} />
          </div>
        </div>

        {/* Main Editorial Container with Left Sticky Share Rail */}
        <div className="bl-detail-shell">
          <aside className="bl-detail-rail" aria-label="Article actions">
            <Link href="/blog" className="bl-rail-btn" title="Back to all articles">
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
            <a
              href="https://www.linkedin.com/company/serven-services/"
              target="_blank"
              rel="noopener noreferrer"
              className="bl-rail-btn"
              title="Share on LinkedIn"
              aria-label="Serven Services on LinkedIn"
            >
              <Linkedin size={16} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="bl-rail-btn"
              onClick={handleCopyLink}
              title={copied ? 'Link copied' : 'Copy article link'}
              aria-label="Copy article link"
            >
              {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
            </button>
            <Link href="/contact" className="bl-rail-btn" title="Contact our team">
              <Mail size={16} aria-hidden="true" />
            </Link>
          </aside>

          <article className="bl-detail-reading">
            <header className="bl-detail-header">
              <div className="bl-detail-meta bl-detail-head-stagger">
                <span className="bl-detail-cat-pill">{post.category}</span>
                <span className="bl-detail-date">
                  CLIMATE INSIGHTS &bull; {post.readTime.toUpperCase()}
                </span>
              </div>

              <InViewTitle as="h1" text={post.title} variant="word" />

              <p className="bl-detail-lead bl-detail-head-stagger">{post.cardExcerpt}</p>
            </header>

            {takeaways.length > 0 && (
              <ul className="bl-detail-checklist" aria-label="Key takeaways">
                {takeaways.map((point) => (
                  <li key={point} data-gsap="item">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="bl-detail-copy">
              <BlogArticleContent id={post.id} />

              <figure className="bl-detail-figure" data-gsap="media">
                <img src={post.image} alt={post.imageAlt} loading="lazy" />
                <figcaption>{figureCaption}</figcaption>
              </figure>
            </div>

            {/* Minimal Author / Editorial Card (Reference UI 2) */}
            <div className="bl-author-card" data-gsap="card">
              <div className="bl-author-card-left">
                <div className="bl-author-card-avatar">
                  <img src="/squirrel.svg" alt="Serven Services" />
                </div>
                <div>
                  <strong>Serven ESG Desk</strong>
                  <span>Sustainability &amp; Climate Advisory</span>
                </div>
              </div>
              <p className="bl-author-card-bio">
                Helping organizations translate ESG standards, GHG accounting, and Scope 2 dual
                reporting into measurable, defensible climate action.
              </p>
            </div>

            <nav className="bl-detail-bottom" aria-label="Article navigation">
              <Link href="/blog" className="bl-detail-nav-link">
                <ArrowLeft size={15} aria-hidden="true" /> All articles
              </Link>
              {otherPost && (
                <Link href={`/blog/${otherPost.id}`} className="bl-detail-nav-link">
                  Next: {otherPost.title} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </nav>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
