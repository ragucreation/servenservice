'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { configureGsap } from '@/lib/gsapReveals';
import { BLOG_CARDS } from '@/data/blogData';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';

gsap.registerPlugin(ScrollTrigger);

export default function BlogClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BLOG_CARDS;
    return BLOG_CARDS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.cardExcerpt.toLowerCase().includes(q) ||
        p.searchKeywords.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    configureGsap();
    const ctx = gsap.context(() => {
      gsap.from('.bl-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity'
      });

      gsap.to('.bl-ribbon-1', {
        xPercent: 3,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.bl-showcase',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      });

      gsap.to('.bl-ribbon-2', {
        xPercent: -3,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.bl-showcase',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="bl-page">
      <Navbar />

      <main className="bl-main">
        {/* Minimal Light-Green Showcase (Reference UI 1) */}
        <section className="bl-showcase" id="blog-insights" aria-labelledby="blog-title">
          <div className="bl-ribbons" aria-hidden="true">
            <span className="bl-ribbon bl-ribbon-1" />
            <span className="bl-ribbon bl-ribbon-2" />
            <span className="bl-ribbon bl-ribbon-3" />
          </div>

          <div className="bl-showcase-inner">
            <header className="bl-header">
              <span className="bl-pill bl-hero-stagger">Our blog</span>
              <InViewTitle
                as="h1"
                id="blog-title"
                className="bl-hero-title"
                text="Resources and insights"
                variant="blur"
              />
              <p className="bl-hero-sub bl-hero-stagger">
                The latest sustainability insights, climate data strategies, and ESG resources.
              </p>

              <div className="bl-search-wrap bl-hero-stagger">
                <Search size={16} className="bl-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="bl-search-input"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search blog articles"
                />
                {query && (
                  <button
                    type="button"
                    className="bl-search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </header>

            <div className="bl-cards-grid">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post, idx) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.04 }}
                    transition={{ duration: 0.48, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -6 }}
                  >
                    <Link href={`/blog/${post.id}`} className="bl-card">
                      <div className="bl-card-media">
                        <img
                          src={
                            post.id === 'carbon-accounting-software'
                              ? '/blog-carbon-accounting-hero.jpg'
                              : '/blog-scope2-hero.jpg'
                          }
                          alt={post.imageAlt}
                        />
                      </div>
                      <div className="bl-card-body">
                        <span className="bl-card-cat">{post.category}</span>
                        <div className="bl-card-title-row">
                          <h2>{post.title}</h2>
                          <ArrowUpRight size={19} className="bl-card-arrow" aria-hidden="true" />
                        </div>
                        <p className="bl-card-excerpt">{post.cardExcerpt}</p>
                        <div className="bl-card-footer">
                          <div className="bl-author-chip">
                            <span className="bl-author-dot" aria-hidden="true">
                              <img src="/squirrel.svg" alt="" />
                            </span>
                            <div>
                              <strong>Serven ESG Desk</strong>
                              <span>{post.readTime}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              ) : (
                <div className="bl-empty">
                  <p>No articles matched &ldquo;{query}&rdquo;.</p>
                  <button type="button" className="bl-reset-btn" onClick={() => setQuery('')}>
                    Show all articles
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
