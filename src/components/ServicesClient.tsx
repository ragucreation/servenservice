'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';
import ServiceShowcase3D from './ServiceShowcase3D';
import { CATEGORIES, SERVICES_DATA, type CategoryKey, type ServiceItem } from '@/data/servicesData';

gsap.registerPlugin(ScrollTrigger);

export default function ServicesClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const fvScrollRef = useRef<HTMLDivElement>(null);
  const [activeCat, setActiveCat] = useState<CategoryKey>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [fvProgress, setFvProgress] = useState(0);

  const fvScrollY = useMotionValue(0);
  const heroImgY = useTransform(fvScrollY, [0, 360], [0, 85]);
  const heroImgScale = useTransform(fvScrollY, [0, 360], [1, 1.1]);
  const heroContentY = useTransform(fvScrollY, [0, 300], [0, -38]);
  const heroContentOpacity = useTransform(fvScrollY, [0, 280], [1, 0.15]);

  const filteredServices =
    activeCat === 'all' ? SERVICES_DATA : SERVICES_DATA.filter((s) => s.category === activeCat);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.to('.sv-hero-bg', {
        yPercent: 22,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.sv-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      gsap.to('.sv-hero-content', {
        y: -80,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.sv-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const openBySlug = (slug: string | null) => {
      if (!slug) return;
      const match = SERVICES_DATA.find((s) => s.id === slug);
      if (match) setSelectedService(match);
    };

    openBySlug(new URLSearchParams(window.location.search).get('service'));

    const onOpenService = (e: Event) => {
      openBySlug((e as CustomEvent<string>).detail ?? null);
    };

    window.addEventListener('serven:open-service', onOpenService);
    return () => window.removeEventListener('serven:open-service', onOpenService);
  }, []);

  // Lock body scroll when full-view window is open & reset scroll/progress on switch
  useEffect(() => {
    if (selectedService) {
      document.body.style.overflow = 'hidden';
      setOpenFaq(0);
      setFvProgress(0);
      fvScrollY.set(0);
      if (fvScrollRef.current) {
        fvScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedService, fvScrollY]);

  const handleFvScroll = () => {
    const el = fvScrollRef.current;
    if (!el) return;
    fvScrollY.set(el.scrollTop);
    const max = el.scrollHeight - el.clientHeight;
    setFvProgress(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 0);
  };

  const jumpToFvSection = (id: string) => {
    const container = fvScrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const stepSelected = (dir: -1 | 1) => {
    if (!selectedService) return;
    const idx = SERVICES_DATA.findIndex((s) => s.id === selectedService.id);
    const next = (idx + dir + SERVICES_DATA.length) % SERVICES_DATA.length;
    setSelectedService(SERVICES_DATA[next]);
  };

  return (
    <div ref={rootRef}>
      <Navbar />
      <main>
        {/* 1. Parallax Forest Road Hero */}
        <div className="sv-hero-wrap">
          <section className="sv-hero" aria-label="Services Hero">
            <div className="sv-hero-bg" aria-hidden="true">
              <img src="/footer-landscape.jpg" alt="" />
              <div className="sv-hero-scrim" />
            </div>
            <div className="sv-hero-content">
              <motion.div
                className="sv-hero-eyebrow"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
              >
                SERVEN SERVICES · PRACTITIONER-LED ESG
              </motion.div>
              <motion.h1
                className="sv-hero-title"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                Where Strategy, Sustainability, and Innovation Come Together
              </motion.h1>
              <motion.p
                className="sv-hero-sub"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                13 integrated practices connecting carbon reduction, compliance, circularity, supply chains, and
                sustainable finance.
              </motion.p>
            </div>
            <a className="scroll-cue" href="#our-services-grid" aria-label="Scroll to Our Services">
              <span className="scroll-cue-mouse" aria-hidden="true" />
              <span className="scroll-cue-arrow" aria-hidden="true" />
            </a>
          </section>
        </div>

        {/* 2. Interactive Editorial Bento Services Section */}
        <section className="sv-section" id="our-services-grid">
          <div className="ab-container">
            <motion.div
              className="sv-head-editorial"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="sv-eyebrow">OUR SERVICES</div>
              <InViewTitle
                className="sv-editorial-heading"
                text="Practical capabilities, built for action."
                variant="wipe"
              />
              <p className="sv-editorial-lead">
                Explore all 13 advisory and implementation practices. Select any card to open its full methodology.
              </p>
            </motion.div>

            {/* Sleek Underline Tab Bar */}
            <div className="sv-underline-tabs" role="tablist" aria-label="Filter services by category">
              {CATEGORIES.map((cat) => {
                const active = activeCat === cat.key;
                const count =
                  cat.key === 'all'
                    ? SERVICES_DATA.length
                    : SERVICES_DATA.filter((s) => s.category === cat.key).length;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`sv-utab ${active ? 'is-active' : ''}`}
                    onClick={() => setActiveCat(cat.key)}
                  >
                    <span>
                      {cat.label} <small>{count}</small>
                    </span>
                    {active && (
                      <motion.span
                        className="sv-utab-line"
                        layoutId="svUnderlineBar"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {(() => {
              const ordered =
                activeCat === 'all'
                  ? [
                      SERVICES_DATA.find((s) => s.id === 'decarbonisation-services')!,
                      SERVICES_DATA.find((s) => s.id === 'sustainability-esg')!,
                      SERVICES_DATA.find((s) => s.id === 'circular-economy')!,
                      ...SERVICES_DATA.filter(
                        (s) =>
                          s.id !== 'decarbonisation-services' &&
                          s.id !== 'sustainability-esg' &&
                          s.id !== 'circular-economy'
                      )
                    ]
                  : filteredServices;

              const renderBentoCard = (
                service: ServiceItem,
                variant: 'hero' | 'side' | 'horizontal' | 'emerald' | 'compact',
                motionInit: { x?: number; y?: number; delay?: number }
              ) => {
                const Icon = service.icon;
                return (
                  <motion.article
                    key={service.id}
                    id={`details-${service.id}`}
                    className={`sv-bento-card sv-bento-${variant}`}
                    initial={{
                      opacity: 0,
                      x: motionInit.x ?? 0,
                      y: motionInit.y ?? 28,
                      scale: 0.97
                    }}
                    whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.16 }}
                    whileHover={{ y: -6 }}
                    transition={{
                      duration: 0.65,
                      delay: motionInit.delay ?? 0,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                    onClick={() => setSelectedService(service)}
                  >
                    <div className="sv-bento-img-wrap">
                      <img src={service.image} alt={service.title} />
                      <span className="sv-bento-badge">{service.categoryLabel}</span>
                      <span className="sv-bento-icon-pill">
                        <Icon size={15} strokeWidth={1.9} />
                        <span>{service.num}</span>
                      </span>
                    </div>
                    <div className="sv-bento-body">
                      <div>
                        <h3>{service.title}</h3>
                        {variant !== 'side' && <p>{service.shortDesc}</p>}
                      </div>
                      <span className="sv-bento-arrow" aria-hidden="true">
                        <ArrowRight size={20} />
                      </span>
                    </div>
                  </motion.article>
                );
              };

              const blocks: React.ReactNode[] = [];
              let cursor = 0;
              let pattern = 0;

              while (cursor < ordered.length) {
                const remaining = ordered.length - cursor;

                if (remaining >= 3 && pattern % 4 === 0) {
                  const [a, b, c] = ordered.slice(cursor, cursor + 3);
                  blocks.push(
                    <div className="sv-bento-top" key={`blk-${cursor}`}>
                      {renderBentoCard(a, 'hero', { x: -24, y: 20 })}
                      <div className="sv-bento-stack">
                        {renderBentoCard(b, 'side', { x: 26, y: 12, delay: 0.08 })}
                        {renderBentoCard(c, 'side', { x: 26, y: 12, delay: 0.16 })}
                      </div>
                    </div>
                  );
                  cursor += 3;
                } else if (remaining >= 3 && pattern % 4 === 1) {
                  const [a, b, c] = ordered.slice(cursor, cursor + 3);
                  blocks.push(
                    <div className="sv-bento-mirrored" key={`blk-${cursor}`}>
                      <div className="sv-bento-stack">
                        {renderBentoCard(a, 'side', { x: -26, y: 12, delay: 0.06 })}
                        {renderBentoCard(b, 'side', { x: -26, y: 12, delay: 0.14 })}
                      </div>
                      {renderBentoCard(c, 'hero', { x: 24, y: 20, delay: 0.1 })}
                    </div>
                  );
                  cursor += 3;
                } else if (remaining >= 2 && pattern % 4 === 2) {
                  const [a, b] = ordered.slice(cursor, cursor + 2);
                  blocks.push(
                    <div className="sv-bento-pair sv-bento-pair-wide-left" key={`blk-${cursor}`}>
                      {renderBentoCard(a, 'horizontal', { x: -24, y: 22 })}
                      {renderBentoCard(b, 'emerald', { x: 24, y: 22, delay: 0.1 })}
                    </div>
                  );
                  cursor += 2;
                } else if (remaining >= 2) {
                  const [a, b] = ordered.slice(cursor, cursor + 2);
                  blocks.push(
                    <div className="sv-bento-pair sv-bento-pair-wide-right" key={`blk-${cursor}`}>
                      {renderBentoCard(a, 'compact', { x: -24, y: 22 })}
                      {renderBentoCard(b, 'horizontal', { x: 24, y: 22, delay: 0.1 })}
                    </div>
                  );
                  cursor += 2;
                } else {
                  const [a] = ordered.slice(cursor, cursor + 1);
                  blocks.push(
                    <div className="sv-bento-single" key={`blk-${cursor}`}>
                      {renderBentoCard(a, 'horizontal', { y: 24 })}
                    </div>
                  );
                  cursor += 1;
                }
                pattern += 1;
              }

              return (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCat}
                    className="sv-bento-mosaic"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {blocks}
                  </motion.div>
                </AnimatePresence>
              );
            })()}
          </div>
        </section>
      </main>

      {/* Apple-Style Full-Wide Service Page Window */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            className="sv-fv-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <motion.div
              className="sv-fv-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sv-fv-title"
              initial={{ opacity: 0, y: 56 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Full-Width Frosted Glass Sticky Top Bar */}
              <div className="sv-fv-topbar">
                <div className="sv-fv-topbar-inner">
                  <div className="sv-fv-brand">
                    <img src="/squirrel.svg" alt="" aria-hidden="true" />
                    <span>{selectedService.title}</span>
                    <span className="sv-fv-count">
                      {selectedService.num} / {String(SERVICES_DATA.length).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="sv-fv-controls">
                    <button type="button" className="sv-fv-step-btn" onClick={() => stepSelected(-1)}>
                      <ChevronLeft size={16} /> Prev
                    </button>
                    <button type="button" className="sv-fv-step-btn" onClick={() => stepSelected(1)}>
                      Next <ChevronRight size={16} />
                    </button>
                    <button
                      type="button"
                      className="sv-fv-close"
                      onClick={() => setSelectedService(null)}
                      aria-label="Close full view"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <div className="sv-fv-progress-track" aria-hidden="true">
                  <div className="sv-fv-progress-bar" style={{ width: `${fvProgress}%` }} />
                </div>
              </div>

              <div className="sv-fv-scroll" ref={fvScrollRef} onScroll={handleFvScroll}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedService.id}
                    className="sv-fv-inner"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {/* Full-Bleed Apple-Style Parallax Hero Banner */}
                    <div className="sv-fv-apple-hero">
                      <motion.img
                        src={selectedService.image}
                        alt={selectedService.title}
                        initial={{ scale: 1.07 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        style={{ y: heroImgY, scale: heroImgScale }}
                      />
                      <div className="sv-fv-apple-hero-scrim" />
                      <motion.div
                        className="sv-fv-apple-hero-content"
                        style={{ y: heroContentY, opacity: heroContentOpacity }}
                      >
                        <motion.span
                          className="sv-fv-pill"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.45, delay: 0.05 }}
                        >
                          SERVICE {selectedService.num} · {selectedService.categoryLabel.toUpperCase()}
                        </motion.span>
                        <motion.h2
                          id="sv-fv-title"
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {selectedService.title}
                        </motion.h2>
                        <motion.p
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.55, delay: 0.18 }}
                        >
                          {selectedService.shortDesc}
                        </motion.p>
                      </motion.div>
                    </div>

                    {/* Interactive Section Jump Strip */}
                    <nav className="sv-fv-jumpbar" aria-label="Service sections">
                      <div className="sv-fv-jumpbar-inner">
                        <button type="button" onClick={() => jumpToFvSection('sv-fv-overview')}>
                          Overview
                        </button>
                        <button type="button" onClick={() => jumpToFvSection('sv-fv-approach')}>
                          Our Approach
                        </button>
                        {selectedService.faqs && (
                          <button type="button" onClick={() => jumpToFvSection('sv-fv-faq')}>
                            FAQ
                          </button>
                        )}
                        <button type="button" onClick={() => jumpToFvSection('sv-fv-frameworks')}>
                          Frameworks &amp; CTA
                        </button>
                      </div>
                    </nav>

                    {/* Wide Overview / Definitions Band */}
                    <div id="sv-fv-overview" className="sv-fv-wide-band">
                      <div className="sv-fv-wide-container">
                        {selectedService.definitions ? (
                          <div className="sv-fv-defs-wide">
                            {selectedService.definitions.map((def) => (
                              <div className="sv-fv-def-card" key={def.label}>
                                <h4>{def.label}</h4>
                                <p>{def.text}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="sv-fv-overview-wide">
                            <div className="sv-fv-overview-label">OVERVIEW</div>
                            <div className="sv-fv-overview-paras">
                              {selectedService.introParagraphs.map((para, i) => (
                                <p key={i}>{para}</p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive 3D & Theme-Specific Spatial Showcase */}
                    <ServiceShowcase3D service={selectedService} />

                    {/* OUR APPROACH Wide Tinted Band */}
                    <div id="sv-fv-approach" className="sv-fv-wide-band sv-fv-wide-tinted">
                      <div className="sv-fv-wide-container">
                        <div className="sv-fv-section-head">OUR APPROACH</div>

                      {selectedService.approachLayout === 'grid' && (
                        <div className="sv-fv-grid-cards">
                          {selectedService.approachItems.map((item, idx) => (
                            <motion.div
                              className="sv-fv-approach-card"
                              key={item.title}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.45, delay: idx * 0.04 }}
                              whileHover={{ y: -4 }}
                            >
                              <div className="sv-fv-card-dot" />
                              <h5>{item.title}</h5>
                              <p>{item.desc}</p>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {selectedService.approachLayout === 'steps' && (
                        <div className="sv-fv-steps-grid">
                          {selectedService.approachItems.map((item, idx) => (
                            <motion.div
                              className="sv-fv-step-box"
                              key={item.title}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.45, delay: idx * 0.07 }}
                              whileHover={{ y: -4 }}
                            >
                              {item.num && <span className="sv-fv-step-badge">{item.num}</span>}
                              <h5>{item.title}</h5>
                              <p>{item.desc}</p>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {selectedService.approachLayout === 'rows' && (
                        <div className="sv-fv-rows">
                          {selectedService.approachItems.map((item, idx) => (
                            <motion.div
                              className="sv-fv-row-item"
                              key={item.title}
                              initial={{ opacity: 0, x: -16 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.45, delay: idx * 0.06 }}
                            >
                              <span className="sv-fv-row-icon">
                                <CheckCircle2 size={20} strokeWidth={1.9} />
                              </span>
                              <div>
                                <h5>{item.title}</h5>
                                <p>{item.desc}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {selectedService.approachLayout === 'timeline' && (
                        <div className="sv-fv-timeline">
                          {selectedService.approachItems.map((item, idx) => (
                            <motion.div
                              className="sv-fv-tl-item"
                              key={item.title}
                              initial={{ opacity: 0, x: -18 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.45, delay: idx * 0.06 }}
                            >
                              <div className="sv-fv-tl-num">{item.num || `0${idx + 1}`}</div>
                              <div className="sv-fv-tl-body">
                                <h5>{item.title}</h5>
                                <p>{item.desc}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                    </div>

                    {/* Optional Scope 1, 2, 3 GHG Breakdown (Decarbonisation Services) */}
                    {selectedService.scopes && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-fv-section-head">GREENHOUSE GAS (GHG) EMISSIONS MEASUREMENT</div>
                          <div className="sv-fv-scopes-grid">
                            {selectedService.scopes.map((sc, idx) => (
                              <motion.div
                                className="sv-fv-scope-card"
                                key={sc.scope}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45, delay: idx * 0.08 }}
                              >
                                <span className="sv-fv-scope-share">{sc.share}</span>
                                <h5>{sc.scope}</h5>
                                <p>{sc.desc}</p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Optional SERVICES OFFERED Grid (ESG for SMEs) */}
                    {selectedService.servicesOffered && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-fv-section-head">SERVICES OFFERED</div>
                          <div className="sv-fv-grid-cards">
                            {selectedService.servicesOffered.map((off, idx) => (
                              <motion.div
                                className="sv-fv-offered-card"
                                key={off.title}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45, delay: idx * 0.05 }}
                                whileHover={{ y: -4 }}
                              >
                                <h5>{off.title}</h5>
                                <p>{off.desc}</p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Nested Comparison & Forces (Responsible & Green Supply Chain) */}
                    {selectedService.nestedComparison && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-head">
                            <h3>{selectedService.nestedComparison.title}</h3>
                            <p>{selectedService.nestedComparison.subtitle}</p>
                          </div>
                          <div className="sv-deep-comp-grid">
                            <div className="sv-deep-outer-box">
                              <h4>{selectedService.nestedComparison.outerTitle}</h4>
                              <p>{selectedService.nestedComparison.outerText}</p>
                              <div className="sv-deep-inner-box">
                                <h5>{selectedService.nestedComparison.innerTitle}</h5>
                                <p>{selectedService.nestedComparison.innerText}</p>
                              </div>
                            </div>
                            <div className="sv-deep-comp-side">
                              <p>{selectedService.nestedComparison.sideText}</p>
                              <div className="sv-deep-quote-bar">
                                {selectedService.nestedComparison.callout}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedService.forces && (
                      <div className="sv-fv-wide-band sv-fv-wide-tinted">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-head">
                            <h3>{selectedService.forces.title}</h3>
                            <p>{selectedService.forces.subtitle}</p>
                          </div>
                          <div className="sv-fv-grid-cards">
                            {selectedService.forces.items.map((item) => (
                              <div className="sv-fv-approach-card" key={item.title}>
                                <h5>{item.title}</h5>
                                <p>{item.desc}</p>
                              </div>
                            ))}
                          </div>
                          {selectedService.supplyChainDetail && (
                            <div className="sv-fv-grid-cards" style={{ marginTop: '1rem' }}>
                              {selectedService.supplyChainDetail.extraForces.map((ef) => (
                                <div className="sv-fv-approach-card" key={ef.title}>
                                  <h5>{ef.title}</h5>
                                  <p>{ef.desc}</p>
                                </div>
                              ))}
                              <div className="sv-fv-scope-card" style={{ display: 'flex', alignItems: 'center' }}>
                                <p style={{ fontSize: '1rem', fontWeight: 500, color: '#ffffff' }}>
                                  {selectedService.supplyChainDetail.forcesQuote}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Supply Chain Full Journey, Protocol, Deliverables, Sectors & Expectations */}
                    {selectedService.supplyChainDetail && (
                      <>
                        <div className="sv-fv-wide-band">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>We own the whole journey, not just the report</h3>
                              <p>Many programmes end with a document or a toolkit and a handshake. We take responsibility for the complete engagement, so what is recommended actually gets done.</p>
                            </div>
                            <div className="sv-deep-5grid">
                              {selectedService.supplyChainDetail.journeySteps.map((js) => (
                                <div className="sv-deep-proj-card" key={js.num}>
                                  <span className="sv-deep-circle" style={{ marginBottom: '0.75rem' }}>{js.num}</span>
                                  <h5>{js.title}</h5>
                                  <p>{js.desc}</p>
                                </div>
                              ))}
                            </div>
                            <div className="sv-deep-streams-bar" style={{ background: '#edf5ec', justifyContent: 'center', marginTop: '1.35rem' }}>
                              <span style={{ color: '#154c2b' }}>{selectedService.supplyChainDetail.journeyBanner}</span>
                            </div>

                            <div className="sv-deep-subhead">A clear path from where you are to where buyers expect you to be</div>
                            <div className="sv-deep-numbered-list">
                              {selectedService.supplyChainDetail.protocolSteps.map((ps) => (
                                <div className="sv-deep-protocol-row" key={ps.num}>
                                  <div className="sv-deep-num-row">
                                    <span className="sv-deep-circle">{ps.num}</span>
                                    <div>
                                      <h5>{ps.title}</h5>
                                      <p>{ps.desc}</p>
                                    </div>
                                  </div>
                                  <div className="sv-deep-receive-box">
                                    <span>You receive</span>
                                    <strong>{ps.receive}</strong>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="sv-fv-wide-band sv-fv-wide-tinted">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>What you actually receive</h3>
                              <p>Practical tools and documents your teams can use from day one.</p>
                            </div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.supplyChainDetail.receivables.map((rc) => (
                                <div className="sv-deep-mint-card" key={rc.title}>
                                  <h5>{rc.title}</h5>
                                  <p>{rc.desc}</p>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-subhead">Built for manufacturers of every size and sector</div>
                            <div className="sv-fv-defs-wide">
                              <div>
                                <div className="sv-modal-tags">
                                  {selectedService.supplyChainDetail.sectors.map((sec) => (
                                    <span key={sec}>{sec}</span>
                                  ))}
                                </div>
                                <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#465349' }}>
                                  We work with procurement, operations, sustainability and leadership teams.
                                </p>
                              </div>
                              <div className="sv-fv-approach-card">
                                <h5>It is especially relevant if you</h5>
                                <ul className="sv-deep-bullets">
                                  {selectedService.supplyChainDetail.relevanceBullets.map((rb) => (
                                    <li key={rb}>{rb}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="sv-deep-subhead">Practical sustainability, delivered end to end</div>
                            <div className="sv-fv-defs-wide">
                              {selectedService.supplyChainDetail.deliveryCards.map((dc) => (
                                <div className="sv-fv-approach-card" key={dc.title}>
                                  <h5>{dc.title}</h5>
                                  <p>{dc.desc}</p>
                                </div>
                              ))}
                            </div>
                            <div className="sv-deep-green-banner">{selectedService.supplyChainDetail.connectedBanner}</div>

                            <div className="sv-deep-subhead">What you can expect</div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.supplyChainDetail.expectations.map((ex) => (
                                <div className="sv-deep-leftbar-card" key={ex.title}>
                                  <h5>{ex.title}</h5>
                                  <p>{ex.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* CSR Compliance Duty, Funding Gap Chart & Full CSR Cycle */}
                    {selectedService.csrCompliance && (
                      <>
                        <div className="sv-fv-wide-band">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>{selectedService.csrCompliance.heading}</h3>
                              <p>{selectedService.csrCompliance.intro}</p>
                            </div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.csrCompliance.pillars.map((pl) => (
                                <div className="sv-fv-approach-card" key={pl.title}>
                                  <h5>{pl.title}</h5>
                                  <p>{pl.subtitle}</p>
                                  <ul className="sv-deep-bullets">
                                    {pl.bullets.map((b) => (
                                      <li key={b}>{b}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-mint-card" style={{ marginTop: '2rem', padding: '2rem' }}>
                              <div className="sv-fv-defs-wide" style={{ alignItems: 'center' }}>
                                <div>
                                  <h5 style={{ color: '#6b2416', fontSize: '1.35rem', marginBottom: '0.85rem' }}>
                                    {selectedService.csrCompliance.gapTitle}
                                  </h5>
                                  {selectedService.csrCompliance.gapParas.map((gp, i) => (
                                    <p key={i} style={{ marginBottom: '0.75rem' }}>{gp}</p>
                                  ))}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#18291d', marginBottom: '0.85rem' }}>
                                    {selectedService.csrCompliance.allocationTitle}
                                  </div>
                                  <div className="sv-deep-alloc-list">
                                    {selectedService.csrCompliance.allocationBars.map((bar) => (
                                      <div className="sv-deep-alloc-row" key={bar.label}>
                                        <span className={`sv-deep-alloc-label ${bar.highlight ? 'is-hi' : ''}`}>
                                          {bar.label}
                                        </span>
                                        <div className="sv-deep-alloc-track">
                                          <div
                                            className={`sv-deep-alloc-fill ${bar.highlight ? 'is-hi' : ''}`}
                                            style={{ width: `${bar.width}%` }}
                                          />
                                        </div>
                                        <span className="sv-deep-alloc-pct">{bar.pct}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#465349' }}>
                                    {selectedService.csrCompliance.allocationNote}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="sv-fv-wide-band sv-fv-wide-tinted">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-eyebrow">COMPLETE LIFECYCLE SUPPORT</div>
                            <div className="sv-deep-head">
                              <h3>{selectedService.csrCompliance.cycleTitle}</h3>
                              <p>{selectedService.csrCompliance.cycleSubtitle}</p>
                            </div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.csrCompliance.cycleCards.map((cc) => (
                                <div className="sv-fv-approach-card" key={cc.title}>
                                  <h5>{cc.title}</h5>
                                  <ul className="sv-deep-bullets">
                                    {cc.bullets.map((b) => (
                                      <li key={b}>{b}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                            <div className="sv-deep-quote-bar" style={{ marginTop: '1.5rem' }}>
                              {selectedService.csrCompliance.advantage}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* CSR Deep Sections */}
                    {selectedService.csrProjects && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-head">
                            <h3>Environment-focused projects</h3>
                            <p>Our ESG specialization steers CSR budgets toward initiatives whose ecological and community results can be counted, verified, and sustained.</p>
                          </div>
                          <div className="sv-deep-5grid">
                            {selectedService.csrProjects.items.map((proj) => (
                              <div className="sv-deep-proj-card" key={proj.title}>
                                <h5>{proj.title}</h5>
                                <p>{proj.desc}</p>
                                <div className="sv-deep-outcome">
                                  <span>Typical outcomes:</span> {proj.outcome}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="sv-deep-note-bar">{selectedService.csrProjects.note}</div>
                        </div>
                      </div>
                    )}

                    {selectedService.sixStage && (
                      <div className="sv-fv-wide-band sv-fv-wide-tinted">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-eyebrow">STRUCTURED EXECUTION</div>
                          <div className="sv-deep-head">
                            <h3>Our Six-Stage Advisory Methodology</h3>
                            <p>A disciplined framework that keeps compliance, field execution, and impact reporting in one clear line of sight.</p>
                          </div>
                          <div className="sv-deep-numbered-list">
                            {selectedService.sixStage.map((st) => (
                              <div className="sv-deep-num-row" key={st.num}>
                                <span className="sv-deep-circle">{st.num}</span>
                                <div>
                                  <h5>{st.title}</h5>
                                  <p>{st.desc}</p>
                                  <span className="sv-deep-deliv">Deliverable: {st.deliverable}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedService.partners && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-eyebrow">NON EXECUTION NETWORK</div>
                          <div className="sv-deep-head">
                            <h3>Non-Profit Partner Network &amp; Due Diligence</h3>
                            <p>Serven Services acts as your central advisory and monitoring authority. On-ground project execution is carried out by thoroughly screened, legally compliant non-profit partners.</p>
                          </div>
                          <div className="sv-fv-scopes-grid">
                            {selectedService.partners.items.map((pt) => (
                              <div className="sv-fv-scope-card" key={pt.name}>
                                <h5>{pt.name}</h5>
                                <span className="sv-fv-scope-share">{pt.sector}</span>
                                <p>{pt.desc}</p>
                                <div className="sv-deep-partner-focus">Focus: {pt.focus}</div>
                              </div>
                            ))}
                          </div>
                          <div className="sv-deep-subhead">Our 4-point NGO Screening &amp; Due Diligence Protocol</div>
                          <div className="sv-deep-4cols">
                            {selectedService.partners.screening.map((sc) => (
                              <div className="sv-deep-leftbar-card" key={sc.title}>
                                <h5>{sc.title}</h5>
                                <p>{sc.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedService.trainingTracks && (
                      <div className="sv-fv-wide-band sv-fv-wide-tinted">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-eyebrow">CAPABILITY DEVELOPMENT</div>
                          <div className="sv-deep-head">
                            <h3>Training &amp; Engagement Programs</h3>
                            <p>Capacity-building initiatives that leave corporate leadership and employee teams confident long after engagement completion.</p>
                          </div>
                          <div className="sv-fv-defs-wide">
                            {selectedService.trainingTracks.map((tr) => (
                              <div className="sv-fv-approach-card" key={tr.title}>
                                <h5>{tr.title}</h5>
                                <ul className="sv-deep-bullets">
                                  {tr.items.map((it) => (
                                    <li key={it}>{it}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedService.benefits && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-eyebrow">VALUE DELIVERED</div>
                          <div className="sv-deep-head">
                            <h3>Key Benefits to Your Organization</h3>
                          </div>
                          <div className="sv-fv-grid-cards">
                            {selectedService.benefits.map((bf) => (
                              <div className="sv-deep-leftbar-card" key={bf.title}>
                                <h5>{bf.title}</h5>
                                <p>{bf.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* EPR Full Compliance Breakdown */}
                    {selectedService.eprDetail && (
                      <>
                        <div className="sv-fv-wide-band">
                          <div className="sv-fv-wide-container">
                            <div className="sv-fv-defs-wide">
                              <div className="sv-deep-mint-card">
                                <h5>{selectedService.eprDetail.legalTitle}</h5>
                                {selectedService.eprDetail.legalText.map((t, i) => (
                                  <p key={i}>{t}</p>
                                ))}
                              </div>
                              <div className="sv-deep-quote-bar">{selectedService.eprDetail.whyExists}</div>
                            </div>

                            <div className="sv-deep-subhead">How EPR in India evolved</div>
                            <div className="sv-deep-4cols">
                              {selectedService.eprDetail.evolution.map((ev) => (
                                <div className="sv-deep-evol-card" key={ev.year}>
                                  <span className="sv-deep-evol-year">{ev.year}</span>
                                  <p>{ev.text}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="sv-fv-wide-band sv-fv-wide-tinted">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>Plastic waste</h3>
                              <p>Every business touching plastic packaging falls into one of three roles.</p>
                            </div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.eprDetail.plasticRoles.map((pr) => (
                                <div className="sv-fv-approach-card" key={pr.role}>
                                  <h5>{pr.role}</h5>
                                  <div className="sv-deep-role-sub">{pr.sub}</div>
                                  <ul className="sv-deep-bullets">
                                    {pr.bullets.map((b) => (
                                      <li key={b}>{b}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-subhead">Packaging categories I to IV</div>
                            <div className="sv-deep-4cols">
                              {selectedService.eprDetail.packagingCats.map((pc) => (
                                <div className="sv-fv-offered-card" key={pc.title}>
                                  <h5>{pc.title}</h5>
                                  <p>{pc.desc}</p>
                                  <div className="sv-deep-outcome">{pc.examples}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="sv-fv-wide-band">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>E-waste &amp; Schedule I Categories</h3>
                              <p>The E-Waste (Management) Rules, 2022 widened coverage from 21 to 106 types of EEE across seven categories.</p>
                            </div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.eprDetail.ewasteCats.map((ec) => (
                                <div className="sv-deep-num-row" key={ec.num}>
                                  <span className="sv-deep-circle">{ec.num}</span>
                                  <div>
                                    <h5>{ec.title}</h5>
                                    <p>{ec.desc}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-subhead">Who is obligated</div>
                            <div className="sv-deep-4cols">
                              {selectedService.eprDetail.obligated.map((ob) => (
                                <div className="sv-fv-approach-card" key={ob.title}>
                                  <h5>{ob.title}</h5>
                                  <p>{ob.desc}</p>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-streams-bar">
                              <span>Other waste streams, coming soon:</span>
                              <div className="sv-modal-tags">
                                {selectedService.eprDetail.otherStreams.map((st) => (
                                  <span key={st}>{st}</span>
                                ))}
                              </div>
                            </div>

                            <div className="sv-deep-subhead">Our EPR services</div>
                            <div className="sv-fv-grid-cards">
                              {selectedService.eprDetail.eprServices.map((es) => (
                                <div className="sv-deep-mint-card" key={es.title}>
                                  <h5>{es.title}</h5>
                                  <p>{es.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="sv-fv-wide-band sv-fv-wide-tinted">
                          <div className="sv-fv-wide-container">
                            <div className="sv-deep-head">
                              <h3>Our EPR Engagement Framework</h3>
                            </div>
                            <div className="sv-fv-defs-wide">
                              {selectedService.eprDetail.engagementTracks.map((tr) => (
                                <div className="sv-fv-approach-card" key={tr.title}>
                                  <h5 style={{ color: '#6b2416', marginBottom: '1rem' }}>{tr.title}</h5>
                                  <div className="sv-deep-numbered-list">
                                    {tr.steps.map((st) => (
                                      <div className="sv-deep-num-row" key={st.num}>
                                        <span className="sv-deep-circle">{st.num}</span>
                                        <div>
                                          <h5>{st.title}</h5>
                                          <p>{st.desc}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="sv-deep-subhead">Why choose Serven Services for EPR</div>
                            <div className="sv-fv-defs-wide">
                              <div className="sv-fv-overview-paras">
                                {selectedService.eprDetail.whyChooseText.map((t, i) => (
                                  <p key={i}>{t}</p>
                                ))}
                              </div>
                              <div className="sv-deep-numbered-list">
                                {selectedService.eprDetail.whyChooseCards.map((wc) => (
                                  <div className="sv-deep-leftbar-card" key={wc.title}>
                                    <h5>{wc.title}</h5>
                                    <p>{wc.desc}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="sv-deep-green-banner">{selectedService.eprDetail.whyChooseBanner}</div>

                            <div className="sv-deep-subhead" style={{ color: '#6b2416' }}>
                              What happens if you don’t comply
                            </div>
                            <div className="sv-deep-4cols">
                              {selectedService.eprDetail.penalties.map((pn) => (
                                <div className="sv-deep-penalty-card" key={pn.title}>
                                  <span>{pn.tag}</span>
                                  <h5>{pn.title}</h5>
                                  <p>{pn.desc}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Interactive FAQ Accordion */}
                    {selectedService.faqs && (
                      <div id="sv-fv-faq" className="sv-fv-wide-band sv-fv-wide-tinted">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-eyebrow">GOT QUESTIONS?</div>
                          <div className="sv-deep-head">
                            <h3>Frequently Asked Questions</h3>
                          </div>
                          <div className="sv-deep-faq-list">
                            {selectedService.faqs.map((faq, idx) => {
                              const isOpen = openFaq === idx;
                              return (
                                <div className={`sv-deep-faq-item ${isOpen ? 'is-open' : ''}`} key={faq.q}>
                                  <button
                                    type="button"
                                    className="sv-deep-faq-q"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                                  >
                                    <span>{faq.q}</span>
                                    <motion.span
                                      animate={{ rotate: isOpen ? 180 : 0 }}
                                      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                                      style={{ display: 'inline-flex' }}
                                    >
                                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                                    </motion.span>
                                  </button>
                                  <AnimatePresence initial={false}>
                                    {isOpen && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                                        style={{ overflow: 'hidden' }}
                                      >
                                        <p className="sv-deep-faq-a">{faq.a}</p>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom Crimson / Terracotta CTA Banner */}
                    {selectedService.ctaBanner && (
                      <div className="sv-fv-wide-band">
                        <div className="sv-fv-wide-container">
                          <div className="sv-deep-cta-banner">
                            <div>
                              {selectedService.ctaBanner.eyebrow && (
                                <div className="sv-deep-cta-eyebrow">{selectedService.ctaBanner.eyebrow}</div>
                              )}
                              <h3>{selectedService.ctaBanner.title}</h3>
                              <p>{selectedService.ctaBanner.desc}</p>
                              <Link
                                className="sv-deep-cta-btn"
                                href="/contact"
                                onClick={() => setSelectedService(null)}
                              >
                                {selectedService.ctaBanner.buttonLabel}
                              </Link>
                            </div>
                            {selectedService.ctaBanner.contact && (
                              <div className="sv-deep-cta-contact">
                                <div>
                                  <strong>Address</strong>
                                  <span>{selectedService.ctaBanner.contact.address}</span>
                                </div>
                                <div>
                                  <strong>Phone</strong>
                                  <span>{selectedService.ctaBanner.contact.phone}</span>
                                </div>
                                <div>
                                  <strong>Email</strong>
                                  <span>{selectedService.ctaBanner.contact.email}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Footer Frameworks & CTA */}
                    <div id="sv-fv-frameworks" className="sv-fv-wide-band">
                      <div className="sv-fv-wide-container">
                        <div className="sv-fv-footer">
                          <div className="sv-modal-tags">
                            {selectedService.frameworks.map((fw) => (
                              <span key={fw}>{fw}</span>
                            ))}
                          </div>
                          <Link className="sv-modal-cta" href="/contact" onClick={() => setSelectedService(null)}>
                            Discuss This Service <ArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
