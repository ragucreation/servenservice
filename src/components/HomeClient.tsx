'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, ArrowUpRight, CheckCheck, Sparkles, Clock } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { configureGsap } from '@/lib/gsapReveals';
import ScrollFloat from './ScrollFloat';
import InViewTitle from './InViewTitle';
import Navbar from './Navbar';
import Footer from './Footer';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    id: 'circular-economy',
    num: '01',
    title: 'Circular Economy',
    desc: 'Reduce waste by keeping products and materials in use for longer, redesigning material flows to recover value across operations and supply chains.'
  },
  {
    id: 'sustainability-esg',
    num: '02',
    title: 'Sustainability and ESG',
    desc: 'Set environmental, social, and governance priorities for your business aligned with GRI, SASB, CSRD, and UN SDGs.'
  },
  {
    id: 'decarbonisation-net-zero',
    num: '03',
    title: 'Decarbonisation Services',
    desc: 'Measure Scope 1, 2, and 3 greenhouse gas emissions and build science-aligned pathways toward Net-Zero.'
  },
  {
    id: 'esg-reporting',
    num: '04',
    title: 'ESG Reporting',
    desc: 'Communicate your sustainability performance clearly and consistently with assurance-ready GRI and BRSR disclosures.'
  },
  {
    id: 'esg-for-smes',
    num: '05',
    title: 'ESG for SMEs',
    desc: 'Start with practical, compact sustainability priorities that fit the size, budget, and resources of your business.'
  },
  {
    id: 'zero-waste',
    num: '06',
    title: 'Pathway to Zero Waste',
    desc: 'Evaluate waste across production, packaging, logistics, and end-of-life to build closed-loop prevention and recovery plans.'
  },
  {
    id: 'water-positive',
    num: '07',
    title: 'Water Positive Measures',
    desc: 'Assess water risks across operations and supply chains, and implement reuse, recycling, and replenishment aligned with AWS and CDP.'
  },
  {
    id: 'advisory',
    num: '08',
    title: 'Other Advisory Services',
    desc: 'Get specialised support for energy efficiency optimisation, renewable energy transition, carbon markets, and ESG software integration.'
  },
  {
    id: 'esg-supply-chain',
    num: '09',
    title: 'ESG for Supply Chain',
    desc: 'Identify environmental, social, and governance risks across your supplier network and strengthen Scope 3 transparency.'
  },
  {
    id: 'sustainable-financing',
    num: '10',
    title: 'Sustainable Financing',
    desc: 'Prepare ESG data and Detailed Project Reports to unlock green bonds, sustainability-linked loans, and climate financing.'
  },
  {
    id: 'csr',
    num: '11',
    title: 'ESG Impacts through CSR',
    desc: 'Connect corporate social responsibility initiatives to measurable, SDG-aligned community and environmental outcomes.'
  },
  {
    id: 'epr-compliance',
    num: '12',
    title: 'EPR Compliance',
    desc: 'Organise product and packaging data, recycling partnerships, and regulatory filings for Extended Producer Responsibility obligations.'
  },
  {
    id: 'green-supply-chain',
    num: '13',
    title: 'Responsible & Green Supply Chain',
    desc: 'Embed environmental stewardship, green procurement standards, and EcoVadis readiness into everyday purchasing decisions.'
  }
];

const ESG_TABS = [
  {
    id: 'environment',
    label: 'Environmental',
    heading: 'Measure what you use',
    body: 'Track emissions, water use, and waste to identify where changes would have the greatest impact.'
  },
  {
    id: 'social',
    label: 'Social',
    heading: 'Listen to the people affected',
    body: 'Talk to employees, suppliers, and communities about working conditions and the effects of your operations.'
  },
  {
    id: 'governance',
    label: 'Governance',
    heading: 'Make responsibility clear',
    body: 'Assign someone to each goal, agree on how to measure it, and review progress as part of regular business decisions.'
  }
];

interface HeroNotification {
  id: string;
  title: string;
  summary: string;
  time: string;
  tag: string;
  href: string;
  isNew: boolean;
}

const HERO_NOTIFICATIONS: HeroNotification[] = [
  {
    id: 'scope2-insight',
    title: 'New Insight: The Scope 2 Dilemma — Grid Reality vs. Green Contracts',
    summary:
      'Learn how GHG Protocol Dual Reporting aligns location-based grid reality with renewable energy procurement.',
    time: 'New · Today',
    tag: 'Blog',
    href: '/blog/scope-2-dilemma',
    isNew: true
  },
  {
    id: 'brsr-advisory',
    title: 'SEBI BRSR & GRI Reporting Readiness Advisory Open',
    summary:
      'Prepare audit-ready ESG disclosures, materiality mapping, and Scope 1–3 inventories for FY26.',
    time: 'New · 2d ago',
    tag: 'Services',
    href: '/services?service=esg-reporting',
    isNew: true
  },
  {
    id: 'carbon-accounting',
    title: 'Carbon Accounting Software: 22.8% CAGR Climate Data Outlook',
    summary:
      'Explore why global carbon accounting platforms are scaling toward $64.39B by 2030.',
    time: 'New · 5d ago',
    tag: 'Blog',
    href: '/blog/carbon-accounting-software',
    isNew: true
  },
  {
    id: 'esg-pillars-guide',
    title: 'Mandatory ESG Pillars: Environmental, Social & Governance Guide',
    summary:
      'Explore all E, S, and G factors driving mandatory corporate resilience and compliance.',
    time: 'Earlier · 2w ago',
    tag: 'About ESG',
    href: '/about-esg',
    isNew: false
  },
  {
    id: 'epr-circularity',
    title: 'EPR Compliance & Circular Economy Implementation',
    summary:
      'End-to-end Extended Producer Responsibility registration, waste traceability, and zero-waste pathways.',
    time: 'Earlier · 3w ago',
    tag: 'Services',
    href: '/services?service=epr-compliance',
    isNew: false
  },
  {
    id: 'strategy-session',
    title: 'Book a Sustainability Strategy Session with Serven Advisors',
    summary:
      'Connect with our Chennai advisory team for ESG training, SME onboarding, or executive briefings.',
    time: 'Earlier · 1m ago',
    tag: 'Contact',
    href: '/contact',
    isNew: false
  }
];

const TICKER_HEADLINES = [
  'New Insight: The Scope 2 Dilemma — Grid Reality vs. Green Contracts',
  'SEBI BRSR & GRI Sustainability Reporting Advisory Open',
  'Carbon Accounting Software: Climate Data & Net-Zero Readiness',
  'Explore Mandatory Environmental, Social & Governance (ESG) Factors',
  'EPR Compliance & Circular Economy Pathways for Enterprises'
];

export default function HomeClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const partnersCanvasRef = useRef<HTMLCanvasElement>(null);
  const esgFrameRef = useRef<HTMLDivElement>(null);

  const [activeEsg, setActiveEsg] = useState(0);
  const [esgPaused, setEsgPaused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | 'new' | 'old'>('all');
  const [readIds, setReadIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<HeroNotification[]>(HERO_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.isNew && !readIds.includes(n.id)).length;
  const newNotifications = notifications.filter((n) => n.isNew);
  const oldNotifications = notifications.filter((n) => !n.isNew);

  useEffect(() => {
    let active = true;
    fetch('/api/cms/public?type=Announcement')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: { id: string; title: string; message: string; linkUrl?: string }[] } | null) => {
        if (!active || !data?.items?.length) return;
        const cmsNotifs: HeroNotification[] = data.items.map((item) => ({
          id: `cms-${item.id}`,
          title: item.title,
          summary: item.message,
          time: 'Live · CMS',
          tag: 'Notice',
          href: item.linkUrl || '/contact',
          isNew: true
        }));
        setNotifications((prev) => {
          const existingIds = new Set(cmsNotifs.map((n) => n.id));
          return [...cmsNotifs, ...prev.filter((n) => !existingIds.has(n.id))];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notifOpen]);

  const INITIAL_SERVICES = 6;
  const visibleServices = SERVICES.slice(0, INITIAL_SERVICES);

  // Reduced motion video check
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncVideo = () => {
      const vid = videoRef.current;
      if (!vid) return;
      if (reduced.matches) vid.pause();
      else vid.play().catch(() => { });
    };
    syncVideo();
    reduced.addEventListener('change', syncVideo);
    return () => reduced.removeEventListener('change', syncVideo);
  }, []);

  // Responsive GSAP ScrollTrigger Suite using gsap.matchMedia()
  useEffect(() => {
    configureGsap();
    const mm = gsap.matchMedia(rootRef);

    mm.add(
      {
        isDesktop: '(min-width: 900px)',
        isMobile: '(max-width: 899px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // 1. Hero 4-corner border shrink while background video stays steady
        gsap.to('.hero', {
          scale: isDesktop ? 0.9 : 0.96,
          borderRadius: isDesktop ? '32px' : '20px',
          borderColor: 'rgba(255, 255, 255, 0.45)',
          boxShadow: '0 28px 70px rgba(16, 41, 26, 0.22)',
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '.hero-wrap',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });

        gsap.to('.hero-content', {
          y: isDesktop ? -44 : -24,
          opacity: 0.25,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '.hero-wrap',
            start: 'top top',
            end: '75% top',
            scrub: 0.6
          }
        });

        gsap.to('.scroll-cue', {
          opacity: 0,
          y: 12,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: '.hero-wrap',
            start: 'top top',
            end: '25% top',
            scrub: 0.4
          }
        });

        // 2. Approach section (#approach): parallax scrub on media
        if (isDesktop) {
          gsap.to('.approach-image', {
            yPercent: -6,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: '#approach', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });
        }

        // 3. Services section (#services) + centered squirrel watermark
        gsap.set('.squirrel-watermark-services', { xPercent: -50, yPercent: -50, force3D: true });
        if (isDesktop) {
          gsap.to('.squirrel-watermark-services', {
            y: -36,
            rotation: 5,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: '#services', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });
        }

        const initialRowTargets = gsap.utils.toArray<HTMLElement>(
          '.service-row-initial .service-num, .service-row-initial .service-body'
        );
        gsap.from(initialRowTargets, {
          y: isDesktop ? 26 : 16,
          opacity: 0,
          duration: isDesktop ? 0.55 : 0.42,
          stagger: isDesktop ? 0.06 : 0.04,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: '#services-list',
            start: 'top 90%',
            once: true,
            fastScrollEnd: true
          }
        });
        gsap.from('.services-more-wrap', {
          y: 18,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: '.services-more-wrap',
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        });

        // 4. Do Your Bit / About ESG (#about-esg)
        gsap.from('.esg-pill, #about-esg .esg-story-copy > p, .esg-tabs, .esg-panel', {
          y: isDesktop ? 24 : 14,
          opacity: 0,
          duration: isDesktop ? 0.6 : 0.44,
          stagger: isDesktop ? 0.08 : 0.05,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: '#about-esg',
            start: 'top 90%',
            once: true,
            fastScrollEnd: true
          }
        });
        gsap.from('.esg-media-frame', {
          ...(isDesktop ? { x: 42, scale: 0.94 } : { y: 18 }),
          opacity: 0,
          duration: isDesktop ? 0.68 : 0.46,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: '#about-esg',
            start: 'top 90%',
            once: true,
            fastScrollEnd: true
          }
        });
        if (isDesktop) {
          gsap.to('.esg-story-image', {
            yPercent: -6,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: '#about-esg', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });
        }

        // 5. Partners (#partners)
        gsap.from('#partners .partners-inner > div > p, .partner-details', {
          y: isDesktop ? 22 : 14,
          opacity: 0,
          duration: isDesktop ? 0.58 : 0.44,
          stagger: isDesktop ? 0.08 : 0.05,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: '#partners',
            start: 'top 90%',
            once: true,
            fastScrollEnd: true
          }
        });
        gsap.from('.partner-grid li', {
          y: isDesktop ? 24 : 14,
          scale: isDesktop ? 0.92 : 0.96,
          opacity: 0,
          duration: isDesktop ? 0.5 : 0.38,
          stagger: isDesktop ? 0.06 : 0.04,
          ease: 'back.out(1.4)',
          force3D: true,
          scrollTrigger: {
            trigger: '.partner-grid',
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        });
        gsap.to('.partner-logo-wrap', {
          y: isDesktop ? -4 : -2,
          duration: 2.2,
          stagger: { each: 0.25, yoyo: true, repeat: -1 },
          ease: 'sine.inOut',
          force3D: true
        });
      }
    );

    return () => mm.revert();
  }, []);

  // Auto-cycle Environmental / Social / Governance tabs every 3.5s (pauses on hover/focus)
  useEffect(() => {
    if (esgPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveEsg((prev) => (prev + 1) % ESG_TABS.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [esgPaused]);

  const handleEsgMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = esgFrameRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.02)`;
  };

  const handleEsgMouseLeave = () => {
    if (esgFrameRef.current) {
      esgFrameRef.current.style.transform = '';
    }
  };

  // Small glowing light particles in Partners background (not a wave)
  useEffect(() => {
    const canvas = partnersCanvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.00028,
      vy: -0.00015 - Math.random() * 0.00025,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.65
    }));

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect?.width || window.innerWidth;
      height = rect?.height || 600;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        const glow = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.0018 + p.phase));
        const px = p.x * width;
        const py = p.y * height;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 6.5);
        const color = p.warm ? `rgba(245, 184, 24, ${glow * 0.75})` : `rgba(34, 197, 94, ${glow * 0.65})`;
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Focus-blur spotlight scroll on Services rows (center row crisp, top/bottom softly blurred)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;

    const updateServiceFocus = () => {
      rafId = 0;
      const rows = Array.from(document.querySelectorAll<HTMLElement>('.service-row:not(.is-hidden)'));
      if (!rows.length) return;
      const viewCenter = window.innerHeight * 0.5;
      const maxRange = window.innerHeight * 0.42;

      rows.forEach((row) => {
        const rect = row.getBoundingClientRect();
        const rowCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(rowCenter - viewCenter);
        // Keep a comfortable focus band around center, blur softly above & below
        const ratio = Math.min(1, Math.max(0, (dist - 90) / maxRange));
        const blur = (ratio * 4.5).toFixed(2);
        const opacity = (1 - ratio * 0.58).toFixed(3);
        const scale = (1 - ratio * 0.025).toFixed(4);
        row.style.filter = `blur(${blur}px)`;
        row.style.opacity = opacity;
        row.style.transform = `scale(${scale})`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateServiceFocus);
    };

    updateServiceFocus();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div ref={rootRef}>
      <Navbar />

      <main>
        <div className="hero-wrap">
          <section className="hero" aria-label="Hero">
            <div className="hero-background" aria-hidden="true">
              <video ref={videoRef} muted loop playsInline preload="metadata">
                <source
                  src="https://cdn.sceneai.art/Hero%20Section%20Video/aa476a86-3c53-4229-b946-84f699108e53.mp4"
                  type="video/mp4"
                />
                <source src="/hero-background.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="hero-content">
              <h1 className="hero-headline">
                <span>Shaping a Sustainable Future with</span>
                <span>Purpose and Innovation</span>
              </h1>
              <div className="hero-brief">
                <p className="hero-description">
                  We help businesses understand their impact, set sustainability goals, and build a practical plan to
                  reach them.
                </p>
                <div className="hero-actions">
                  <Link className="hero-action" href="/contact">
                    Start a Project
                  </Link>
                  <Link className="hero-action hero-action-secondary" href="/services">
                    Explore Our Services
                  </Link>
                </div>
              </div>
            </div>
            <a className="scroll-cue" href="#approach" aria-label="Scroll to Our Approach">
              <span className="scroll-cue-mouse" aria-hidden="true" />
              <span className="scroll-cue-arrow" aria-hidden="true" />
            </a>

            {/* Bottom Glass-Blur Auto-Scrolling Advertisement / Updates Bar */}
            <button
              type="button"
              className="hero-ticker-bar"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications and latest ESG updates"
              aria-expanded={notifOpen}
            >
              <span className="hero-ticker-badge">
                <span className="hero-ticker-dot" aria-hidden="true" />
                <Bell size={13} aria-hidden="true" />
                <span>Announcements</span>
              </span>

              <span className="hero-ticker-viewport" aria-hidden="true">
                <span className="hero-ticker-track">
                  {[...TICKER_HEADLINES, ...TICKER_HEADLINES].map((headline, i) => (
                    <span className="hero-ticker-item" key={i}>
                      <span>{headline}</span>
                      <span className="hero-ticker-sep">&bull;</span>
                    </span>
                  ))}
                </span>
              </span>

              <span className="hero-ticker-cta">
                <span>{unreadCount > 0 ? `${unreadCount} New` : 'View'}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </button>
          </section>
        </div>

        <section className="approach" id="approach" aria-labelledby="approach-title">
          <div className="approach-ambient" aria-hidden="true" />
          <img
            className="squirrel-watermark squirrel-watermark-approach"
            src="/squirrel.svg"
            alt=""
            aria-hidden="true"
          />
          <div className="approach-inner">
            <motion.div
              className="approach-media-wrap"
              initial={{ opacity: 0, x: -32, scale: 0.97 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.015 }}
            >
              <video
                className="approach-image"
                src="/hero-background.mp4"
                poster="/approach-tulips.jpg"
                autoPlay
                muted
                loop
                playsInline
              />
              <motion.div
                className="approach-media-pill"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: 0.25 }}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>Evidence-First ESG Action</span>
              </motion.div>
            </motion.div>

            <div className="approach-copy">
              <motion.span
                className="approach-eyebrow"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45 }}
              >
                OUR METHODOLOGY · PRACTICAL ESG
              </motion.span>

              <InViewTitle
                id="approach-title"
                className="approach-title"
                text="Our Approach"
                variant="word"
              />

              <motion.p
                className="approach-lead"
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                Sustainability is at the heart of our work at Serven Services. We help businesses of
                all sizes understand their impact, set goals, and make sustainability part of
                everyday decisions.
              </motion.p>

              <motion.p
                className="approach-body"
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                Climate change makes that work urgent. We use evidence to help businesses choose
                where to act first and build a practical plan for the changes they can make today.
              </motion.p>

              <motion.div
                className="approach-pillars"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="approach-pillar-item">
                  <span>01</span>
                  <strong>Measure Impact</strong>
                </div>
                <div className="approach-pillar-item">
                  <span>02</span>
                  <strong>Prioritise Action</strong>
                </div>
                <div className="approach-pillar-item">
                  <span>03</span>
                  <strong>Embed Daily</strong>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.38 }}
              >
                <Link href="/about" className="approach-cta">
                  <span>Explore our methodology</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="services" id="services" aria-labelledby="services-title">
          <img
            className="squirrel-watermark squirrel-watermark-services"
            src="/squirrel.svg"
            alt=""
            aria-hidden="true"
          />
          <div className="services-inner">
            <ScrollFloat id="services-title">Services</ScrollFloat>
            <div className="services-list" id="services-list">
              {visibleServices.map((svc) => (
                <article
                  key={svc.id}
                  className="service-row service-row-initial"
                >
                  <div className="service-num">{svc.num}</div>
                  <div className="service-body">
                    <h3 id={svc.id}>{svc.title}</h3>
                    <p>{svc.desc}</p>
                  </div>
                </article>
              ))}
              <div className="services-more-wrap">
                <Link
                  className="services-more-btn"
                  id="services-more-btn"
                  href="/services"
                >
                  <span>View More</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section
          className="esg-story"
          id="about-esg"
          aria-labelledby="esg-story-title"
          onMouseEnter={() => setEsgPaused(true)}
          onMouseLeave={() => setEsgPaused(false)}
        >
          <div className="esg-story-copy">
            <div className="esg-pill">ESG in Practice</div>
            <InViewTitle
              id="esg-story-title"
              text="Do your bit. Sustainability matters."
              variant="blur"
            />
            <p>
              Climate policies set the direction. Businesses put them into practice through everyday decisions about
              what they buy, how they operate, and how they measure progress.
            </p>
            <p>
              We help organisations make environmental, social, and governance (ESG) principles part of their strategy,
              so today’s changes can support innovation and create lasting value.
            </p>
            <div className="esg-tabs" role="tablist" aria-label="ESG in practice">
              {ESG_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  id={`esg-${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={activeEsg === idx}
                  aria-controls={`esg-${tab.id}-panel`}
                  onClick={() => setActiveEsg(idx)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div
              key={ESG_TABS[activeEsg].id}
              className="esg-panel"
              id={`esg-${ESG_TABS[activeEsg].id}-panel`}
              role="tabpanel"
              aria-labelledby={`esg-${ESG_TABS[activeEsg].id}-tab`}
            >
              <div className="esg-panel-num">Pillar 0{activeEsg + 1} · {ESG_TABS[activeEsg].label}</div>
              <h3>{ESG_TABS[activeEsg].heading}</h3>
              <p>{ESG_TABS[activeEsg].body}</p>
            </div>
          </div>
          <div
            ref={esgFrameRef}
            className="esg-media-frame"
            onMouseMove={handleEsgMouseMove}
            onMouseLeave={handleEsgMouseLeave}
          >
            <img className="esg-story-image" src="/esg-dew.jpg" alt="Dew droplets on fresh green leaves" loading="lazy" />
            <div className="esg-media-badge">3 Pillars · Measurable ESG Impact</div>
          </div>
        </section>

        <section className="partners" id="partners" aria-labelledby="partners-title">
          <canvas ref={partnersCanvasRef} className="partners-glow-canvas" aria-hidden="true" />
          <img
            className="squirrel-watermark squirrel-watermark-partners"
            src="/squirrel.svg"
            alt=""
            aria-hidden="true"
          />
          <div className="partners-inner">
            <div>
              <InViewTitle
                id="partners-title"
                text="Our Customers & Partners"
                variant="wipe"
              />
              <p>
                We work with businesses and partner organisations across circularity, renewable energy, and community
                initiatives.
              </p>
              <details className="partner-details">
                <summary>Read More</summary>
                <p>
                  Earth Recycler is our circularity partner and Evolve Energy Group is our renewable energy partner.
                  Swastha is our CSR partner, and ExNoRa International is our NGO partner.
                </p>
              </details>
            </div>
            <ul className="partner-grid" role="list">
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/rebha.png" width={308} height={89} alt="Rebha" loading="lazy" />
                </span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/startup-guru.png" width={239} height={96} alt="Startup Guru" loading="lazy" />
                </span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/fcc.png" width={332} height={166} alt="FCC" loading="lazy" />
                </span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/swastha.png" width={331} height={109} alt="Swastha" loading="lazy" />
                </span>
                <span className="partner-role">CSR Partner</span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img
                    src="/partner-logos/earth-recycler.png"
                    width={364}
                    height={185}
                    alt="Earth Recycler"
                    loading="lazy"
                  />
                </span>
                <span className="partner-role">Circularity Partner</span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/evolve.png" width={326} height={125} alt="Evolve Energy Group" loading="lazy" />
                </span>
                <span className="partner-role">Renewable Energy Partner</span>
              </li>
              <li>
                <span className="partner-logo-wrap">
                  <img src="/partner-logos/exnora.png" width={352} height={96} alt="ExNoRa International" loading="lazy" />
                </span>
                <span className="partner-role">NGO Partner</span>
              </li>
            </ul>
          </div>
        </section>
      </main>

      <Footer />

      {/* Right-Side Slide-Over Notification Drawer */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            className="notif-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setNotifOpen(false)}
          >
            <motion.aside
              className="notif-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Announcements"
              initial={{ x: '108%', opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '108%', opacity: 0.6 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="notif-head">
                <div className="notif-head-title">
                  <span className="notif-head-icon" aria-hidden="true">
                    <Bell size={16} />
                  </span>
                  <div>
                    <h2>Announcements</h2>
                    <span>{unreadCount} new</span>
                  </div>
                </div>
                <div className="notif-head-actions">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="notif-mark-read"
                      onClick={() => setReadIds(notifications.map((n) => n.id))}
                    >
                      <CheckCheck size={13} aria-hidden="true" /> Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    className="notif-close-btn"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Close announcements"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="notif-tabs-wrap">
                <div className="notif-tabs" role="tablist" aria-label="Filter announcements">
                  {[
                    { key: 'all', label: `All (${notifications.length})` },
                    { key: 'new', label: `New (${newNotifications.length})` },
                    { key: 'old', label: `Earlier (${oldNotifications.length})` }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={notifTab === tab.key}
                      className={`notif-tab ${notifTab === tab.key ? 'is-active' : ''}`}
                      onClick={() => setNotifTab(tab.key as 'all' | 'new' | 'old')}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="notif-body">
                {(notifTab === 'all' || notifTab === 'new') && (
                  <div className="notif-group">
                    <div className="notif-group-label">
                      <Sparkles size={12} aria-hidden="true" />
                      <span>New</span>
                    </div>
                    <div className="notif-list">
                      {newNotifications.map((item) => {
                        const isUnread = !readIds.includes(item.id);
                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            className={`notif-row ${isUnread ? 'is-unread' : ''}`}
                            onClick={() => {
                              setReadIds((prev) =>
                                prev.includes(item.id) ? prev : [...prev, item.id]
                              );
                              setNotifOpen(false);
                            }}
                          >
                            <div className="notif-row-meta">
                              <span className="notif-row-kicker">
                                {isUnread && <span className="notif-unread-dot" aria-hidden="true" />}
                                {item.tag}
                              </span>
                              <span className="notif-time">{item.time}</span>
                            </div>
                            <div className="notif-row-title">
                              <h3>{item.title}</h3>
                              <ArrowUpRight size={15} className="notif-row-arrow" aria-hidden="true" />
                            </div>
                            <p>{item.summary}</p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(notifTab === 'all' || notifTab === 'old') && (
                  <div className="notif-group">
                    <div className="notif-group-label">
                      <Clock size={12} aria-hidden="true" />
                      <span>Earlier</span>
                    </div>
                    <div className="notif-list">
                      {oldNotifications.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          className="notif-row notif-row--old"
                          onClick={() => setNotifOpen(false)}
                        >
                          <div className="notif-row-meta">
                            <span className="notif-row-kicker">{item.tag}</span>
                            <span className="notif-time">{item.time}</span>
                          </div>
                          <div className="notif-row-title">
                            <h3>{item.title}</h3>
                            <ArrowUpRight size={15} className="notif-row-arrow" aria-hidden="true" />
                          </div>
                          <p>{item.summary}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
