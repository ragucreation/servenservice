'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Search,
  TrendingUp,
  Check,
  CheckCircle2,
  RefreshCw,
  ArrowLeftRight,
  CircleDot,
  Radar,
  Zap,
  Handshake
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollFloat from './ScrollFloat';
import InViewTitle from './InViewTitle';

gsap.registerPlugin(ScrollTrigger);

const GAPS = [
  {
    title: 'Advisory',
    headline: 'Turn frameworks into action.',
    desc: 'Frameworks are interpreted, but implementation can remain with the organisation.'
  },
  {
    title: 'Data',
    headline: 'Make data usable.',
    desc: 'Teams need a reliable way to measure progress and use the data to make decisions.'
  },
  {
    title: 'Procurement',
    headline: 'Connect claims to outcomes.',
    desc: 'Green claims and supplier expectations can be difficult to connect with measurable outcomes.'
  },
  {
    title: 'Finance',
    headline: 'Link ESG to capital.',
    desc: 'ESG progress and business value are not always connected clearly enough to capital decisions.'
  }
];

const PRINCIPLES = [
  {
    num: '01',
    eyebrow: 'PRINCIPLE',
    tag: 'MEASURABLE IMPACT',
    title: 'Carbon-first thinking',
    desc: 'We keep carbon reduction at the centre of sustainability decisions and use it to keep the conversation anchored in measurable environmental outcomes.',
    image: '/story-mountain.jpg',
    caption: 'Baseline to verified reduction',
    highlights: [
      { label: 'Focus', value: 'Scope 1, 2 & 3 emission levers' },
      { label: 'Outcome', value: 'Decisions tied to real tCO₂e impact' }
    ]
  },
  {
    num: '02',
    eyebrow: 'PRINCIPLE',
    tag: 'STRATEGY TO ACTION',
    title: 'Practical execution',
    desc: 'Recommendations matter only when they can work inside an organisation. We focus on the data, people, processes and decisions required to move from strategy to implementation.',
    image: '/esg-dew.jpg',
    caption: 'Built for real operations',
    highlights: [
      { label: 'Approach', value: 'Data systems & team alignment' },
      { label: 'Outcome', value: 'Roadmaps embedded in daily workflows' }
    ]
  },
  {
    num: '03',
    eyebrow: 'PRINCIPLE',
    tag: 'FUTURE-READY',
    title: 'Long-term resilience',
    desc: 'We look beyond the immediate compliance requirement towards efficiency, stronger relationships, reduced risk and an organisation better prepared for change.',
    image: '/footer-landscape.jpg',
    caption: 'Resilience beyond compliance',
    highlights: [
      { label: 'Horizon', value: 'Efficiency & supply-chain strength' },
      { label: 'Outcome', value: 'Lower risk & stronger capital trust' }
    ]
  }
];

const SHERPA_STEPS = [
  {
    num: '01',
    short: '1',
    badge: 'Stage 01 · Foundation',
    tone: 'sage',
    title: 'Initial study & training',
    desc: 'Understand where you stand and build internal awareness before anything else.',
    bullets: [
      'Baseline maturity & readiness review',
      'Leadership & team ESG workshops',
      'Materiality & priority mapping'
    ],
    icon: Search
  },
  {
    num: '02',
    short: '2',
    badge: 'Stage 02 · Baseline',
    tone: 'sky',
    title: 'Data mapping & measurement',
    desc: 'Map data sources and establish reliable baseline measurement.',
    bullets: [
      'Scope 1, 2 & 3 boundary mapping',
      'Operational & utility data systems',
      'Reliable baseline carbon accounting'
    ],
    icon: TrendingUp
  },
  {
    num: '03',
    short: '3',
    badge: 'Stage 03 · Reporting',
    tone: 'mint',
    title: 'Assessment, review & reporting',
    desc: 'Assess progress and report against the objectives you have set.',
    bullets: [
      'Framework-aligned ESG disclosures',
      'Target tracking & gap reviews',
      'Decision-ready audit trails'
    ],
    icon: Check
  },
  {
    num: '04',
    short: '4',
    badge: 'Stage 04 · Transition',
    tone: 'lavender',
    title: 'Renewables, efficiency & green procurement',
    desc: 'Advisory across renewable energy adoption, energy efficiency and responsible sourcing.',
    bullets: [
      'Clean energy & PPA pathways',
      'Energy & resource efficiency levers',
      'Low-carbon supplier procurement'
    ],
    icon: RefreshCw
  },
  {
    num: '05',
    short: '5',
    badge: 'Stage 05 · Circularity',
    tone: 'amber',
    title: 'Circular economy, waste & EPR',
    desc: 'Close the loop on materials and stay aligned with extended producer responsibility requirements.',
    bullets: [
      'Material recovery & waste reduction',
      'EPR compliance & packaging loops',
      'Operational circularity models'
    ],
    icon: ArrowLeftRight
  },
  {
    num: '06',
    short: '6',
    badge: 'Stage 06 · Capital',
    tone: 'emerald',
    title: 'Sustainable financing',
    desc: 'Connect ESG progress with financing options built around it.',
    bullets: [
      'Sustainability-linked loan readiness',
      'KPI & transition-finance alignment',
      'Lender & investor confidence'
    ],
    icon: CircleDot
  }
];

const ENTERPRISE_POINTS = [
  'Make material climate and ESG risks more visible before they become operational or financial shocks',
  'Connect sustainability considerations to capital allocation, cash flows and business decisions',
  'Strengthen supply-chain resilience, customer relationships and market access',
  'Build confidence through credible action, oversight and measurable progress'
];

const SME_POINTS = [
  'Lower energy, water and resource intensity to improve efficiency and margins',
  'Be ready for customer, supplier and responsible-sourcing requirements',
  'Turn waste reduction and circular practices into operational value',
  'Support stronger conversations with lenders, customers and business partners'
];

const UNLOCKS = [
  'Better risk visibility',
  'Smarter capital decisions',
  'Efficiency gains',
  'Stronger stakeholder trust'
];

const STORY_POINTS = [
  {
    id: 'why-we-started',
    step: '01',
    label: 'Why we started',
    title: 'Why we started',
    body: 'The urgency of global warming was the reason we moved into sustainability and ESG consulting. As we looked at how organisations approach ESG, one thing became clear: there is often a gap between knowing what should be done and actually embedding it into the way a business operates.',
    cx: 155,
    cy: 430
  },
  {
    id: 'how-we-work',
    step: '02',
    label: 'How we work',
    title: 'How we work',
    body: 'We use reporting and compliance to guide better decisions and turn sustainability commitments into action — decisions that reduce exposure, improve efficiency, protect relationships and, most importantly, reduce environmental impact.',
    cx: 345,
    cy: 255
  },
  {
    id: 'what-we-measure',
    step: '03',
    label: 'What we measure',
    title: 'What we measure',
    body: 'We measure progress by the change we help create — not simply by the reports we produce. Our work is deliberately centred on outcomes, with carbon reduction as a central measure of progress.',
    cx: 505,
    cy: 112
  }
];

export default function AboutClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const storyWrapRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [storyStep, setStoryStep] = useState(0);
  const [activeGap, setActiveGap] = useState(1);
  const [gapPaused, setGapPaused] = useState(false);
  const [orbitTilt, setOrbitTilt] = useState({ x: 0, y: 0 });

  const replayCounter = () => {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: 4000,
      duration: 1.5,
      ease: 'power3.out',
      onUpdate: () => {
        if (countRef.current) {
          countRef.current.textContent = Math.round(obj.val).toLocaleString('en-US');
        }
      }
    });
  };

  // Auto-advance Sherpa step highlight gently
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % SHERPA_STEPS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-cycle Gap tabs gently unless user interacts
  useEffect(() => {
    if (gapPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveGap((prev) => (prev + 1) % GAPS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [gapPaused]);

  // GSAP Parallax Hero + 4,000 MtCO2 count-up + watermarks
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.to('.ab-hero-bg', {
        yPercent: 24,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.ab-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      gsap.to('.ab-hero-content', {
        y: -90,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.ab-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      gsap.to('.ab-hero .scroll-cue', {
        opacity: 0,
        y: 16,
        ease: 'none',
        scrollTrigger: {
          trigger: '.ab-hero-wrap',
          start: 'top top',
          end: '35% top',
          scrub: true
        }
      });

      gsap.fromTo(
        '.ab-story-mountain-layer',
        { xPercent: -3, yPercent: 4, scale: 1.04 },
        {
          xPercent: 4,
          yPercent: -6,
          scale: 1.15,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ab-story-scroll-wrap',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true
          }
        }
      );

      gsap.fromTo(
        '.ab-trail-progress',
        { strokeDashoffset: 760 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ab-story-scroll-wrap',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              const next = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
              setStoryStep((prev) => (prev === next ? prev : next));
            }
          }
        }
      );

      gsap.utils.toArray<HTMLElement>('.ab-guide-stack-card').forEach((card, idx, arr) => {
        if (idx === arr.length - 1) return;
        const nextCard = arr[idx + 1];
        gsap.to(card, {
          scale: 0.93,
          opacity: 0.62,
          y: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 78%',
            end: 'top 22%',
            scrub: 0.9
          }
        });
      });

      gsap.fromTo(
        '.ab-zz-spine-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ab-zz-timeline',
            start: 'top 68%',
            end: 'bottom 68%',
            scrub: 1.25,
            onUpdate: (self) => {
              const stepIdx = Math.min(SHERPA_STEPS.length - 1, Math.floor(self.progress * SHERPA_STEPS.length + 0.08));
              setActiveStep((prev) => (prev === stepIdx ? prev : stepIdx));
            }
          }
        }
      );

      // 4,000 MtCO2 animated counter
      const counterObj = { val: 0 };
      gsap.to(counterObj, {
        val: 4000,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ab-ambition', start: 'top 82%', once: true },
        onUpdate: () => {
          if (countRef.current) {
            countRef.current.textContent = Math.round(counterObj.val).toLocaleString('en-US');
          }
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const springFadeUp = {
    initial: { opacity: 0, y: 36 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] as const }
  };

  return (
    <div ref={rootRef}>
      <Navbar />
      <main>
        {/* 1. Fullscreen Parallax Hero */}
        <div className="ab-hero-wrap">
          <section className="ab-hero" aria-label="About Hero">
            <div className="ab-hero-bg" aria-hidden="true">
              <video
                src="/cta-green.mp4"
                poster="/footer-landscape.jpg"
                autoPlay
                muted
                loop
                playsInline
              />
              <div className="ab-hero-scrim" />
            </div>
            <div className="hero-content ab-hero-content">
              <motion.h1
                className="ab-hero-title"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                We Believe Sustainability Should Be{' '}
                <span>Lived, Measured and Acted Upon.</span>
              </motion.h1>
              <motion.p
                className="ab-hero-sub"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                Serven exists to help organisations move beyond ESG as a reporting exercise and towards decisions that
                reduce carbon, strengthen resilience and make environmental responsibility part of the way business is
                done.
              </motion.p>
              <motion.p
                className="ab-hero-quote"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.28 }}
              >
                “Do your bit, sustainability matters.”
              </motion.p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.35 }}
              >
                <a className="hero-action" href="#our-story">
                  Our Story
                </a>
                <a className="hero-action hero-action-secondary" href="#how-we-work">
                  How We Work
                </a>
              </motion.div>
            </div>
            <a className="scroll-cue" href="#our-story" aria-label="Scroll to Our Story">
              <span className="scroll-cue-mouse" aria-hidden="true" />
              <span className="scroll-cue-arrow" aria-hidden="true" />
            </a>
          </section>
        </div>

        {/* 2. Our Story — Scroll-Driven Milky-White Mountain Trail */}
        <section className="ab-story-scroll-wrap" id="our-story" ref={storyWrapRef}>
          <div className="ab-story-sticky">
            {/* Misty Mountain Visual Layer (moves point-to-point on scroll) */}
            <div className="ab-story-mountain-layer" aria-hidden="true">
              <img src="/story-mountain.jpg" alt="" className="ab-story-mountain-img" />
              <div className="ab-story-mist-overlay" />
            </div>

            <div className="ab-container ab-story-stage">
              {/* Left Sticky Narrative Column */}
              <div className="ab-story-left">
                <div className="ab-story-eyebrow">OUR STORY</div>
                <InViewTitle
                  className="ab-story-hero-title"
                  text="From intention to action."
                  variant="line"
                  lines={['From intention', 'to action.']}
                />

                <div className="ab-story-rule" />

                <div className="ab-story-dynamic-box">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={STORY_POINTS[storyStep].id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <h3 className="ab-story-point-title">{STORY_POINTS[storyStep].title}</h3>
                      <p className="ab-story-point-body">{STORY_POINTS[storyStep].body}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="ab-story-rule" />

                <div className="ab-story-step-pills" role="tablist" aria-label="Our story milestones">
                  {STORY_POINTS.map((pt, idx) => (
                    <button
                      key={pt.id}
                      type="button"
                      role="tab"
                      aria-selected={storyStep === idx}
                      className={`ab-story-pill ${storyStep === idx ? 'is-active' : ''}`}
                      onClick={() => {
                        setStoryStep(idx);
                        if (storyWrapRef.current) {
                          const rect = storyWrapRef.current.getBoundingClientRect();
                          const top = window.scrollY + rect.top;
                          const maxScroll = storyWrapRef.current.offsetHeight - window.innerHeight;
                          const targetRatio = idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.92;
                          window.scrollTo({ top: top + maxScroll * targetRatio, behavior: 'smooth' });
                        }
                      }}
                    >
                      <span>{pt.step}</span>
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Interactive Mountain Trail & Waypoints */}
              <div className="ab-story-right" aria-label="Mountain ascent milestones">
                <svg
                  className="ab-story-trail-svg"
                  viewBox="0 0 640 520"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Soft contour lines */}
                  <path
                    d="M20 490 C 120 430, 180 460, 290 360 C 390 270, 450 260, 620 130"
                    stroke="rgba(46, 111, 64, 0.14)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M50 510 C 160 440, 230 430, 330 330 C 430 230, 500 220, 635 100"
                    stroke="rgba(46, 111, 64, 0.1)"
                    strokeWidth="1.2"
                  />

                  {/* Base trail path */}
                  <path
                    d="M 55 495 C 105 460, 125 450, 155 430 C 225 385, 260 315, 345 255 C 420 205, 455 155, 505 112 C 545 78, 575 62, 605 48"
                    stroke="rgba(28, 27, 26, 0.22)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Scroll-animated progress trail */}
                  <path
                    className="ab-trail-progress"
                    d="M 55 495 C 105 460, 125 450, 155 430 C 225 385, 260 315, 345 255 C 420 205, 455 155, 505 112 C 545 78, 575 62, 605 48"
                    stroke="#2E6F40"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeDasharray="760"
                    strokeDashoffset="760"
                  />

                  {/* 3 Waypoint Nodes */}
                  {STORY_POINTS.map((pt, idx) => {
                    const active = storyStep === idx;
                    return (
                      <g
                        key={pt.id}
                        className={`ab-trail-node ${active ? 'is-active' : ''}`}
                        onClick={() => {
                          setStoryStep(idx);
                          if (storyWrapRef.current) {
                            const rect = storyWrapRef.current.getBoundingClientRect();
                            const top = window.scrollY + rect.top;
                            const maxScroll = storyWrapRef.current.offsetHeight - window.innerHeight;
                            const targetRatio = idx === 0 ? 0.08 : idx === 1 ? 0.5 : 0.92;
                            window.scrollTo({ top: top + maxScroll * targetRatio, behavior: 'smooth' });
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        {active && (
                          <circle
                            cx={pt.cx}
                            cy={pt.cy}
                            r="24"
                            fill="rgba(126, 184, 50, 0.22)"
                            stroke="#629D24"
                            strokeWidth="1.5"
                            className="ab-trail-halo"
                          />
                        )}
                        <circle
                          cx={pt.cx}
                          cy={pt.cy}
                          r={active ? 10 : 8}
                          fill={active ? '#7EB832' : '#FAF9F6'}
                          stroke={active ? '#2E6F40' : '#1C1B1A'}
                          strokeWidth="2.5"
                        />
                        <line
                          x1={pt.cx + (active ? 16 : 12)}
                          y1={pt.cy}
                          x2={pt.cx + 42}
                          y2={pt.cy}
                          stroke={active ? '#2E6F40' : 'rgba(28, 27, 26, 0.45)'}
                          strokeWidth="1.4"
                        />
                        <rect
                          x={pt.cx + 46}
                          y={pt.cy - 14}
                          width={pt.label.length * 8.2 + 22}
                          height="28"
                          rx="14"
                          fill={active ? 'rgba(250, 249, 246, 0.95)' : 'rgba(250, 249, 246, 0.78)'}
                          stroke={active ? '#2E6F40' : 'rgba(28, 27, 26, 0.14)'}
                          strokeWidth="1"
                        />
                        <text
                          x={pt.cx + 57}
                          y={pt.cy + 4}
                          fill={active ? '#18291D' : '#3E463F'}
                          fontSize="13"
                          fontWeight={active ? '700' : '500'}
                          fontFamily="var(--body-font)"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 3. The Gap We Identified — Interactive Tabbed Split Board */}
        <section className="ab-section ab-gap">
          <div className="ab-container">
            <div className="ab-gap-header">
              <motion.div
                className="ab-gap-header-left"
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ab-gap-eyebrow">THE GAP WE IDENTIFIED</div>
                <h2 className="ab-gap-title">
                  <span>Compliance is the floor.</span>
                  <span className="ab-gap-title-green">Resilience is the goal.</span>
                </h2>
              </motion.div>

              <motion.div
                className="ab-gap-header-right"
                initial={{ opacity: 0, x: 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                <p>Sustainability work often stays fragmented across teams and systems.</p>
              </motion.div>
            </div>

            <motion.div
              className="ab-gap-board"
              initial={{ opacity: 0, y: 44, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setGapPaused(true)}
              onMouseLeave={() => setGapPaused(false)}
            >
              {/* Top 4 Interactive Tabs */}
              <div className="ab-gap-tabs" role="tablist" aria-label="Gap focus areas">
                {GAPS.map((gap, idx) => {
                  const isActive = activeGap === idx;
                  return (
                    <motion.button
                      key={gap.title}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`ab-gap-tab ${isActive ? 'is-active' : ''}`}
                      onClick={() => {
                        setActiveGap(idx);
                        setGapPaused(true);
                      }}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isActive && (
                        <motion.span
                          className="ab-gap-tab-bg"
                          layoutId="gapActiveTabBg"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        />
                      )}
                      {isActive && (
                        <motion.span
                          className="ab-gap-tab-bar"
                          layoutId="gapActiveTabBar"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="ab-gap-tab-label">{gap.title}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Split Content Row */}
              <div className="ab-gap-split">
                <motion.div
                  className="ab-gap-left-pane"
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={GAPS[activeGap].title}
                      initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -16, filter: 'blur(4px)' }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <h3>{GAPS[activeGap].headline}</h3>
                      <p>{GAPS[activeGap].desc}</p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                <motion.div
                  className="ab-gap-right-pane"
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.22 }}
                >
                  {/* Animated Converging Lines SVG */}
                  <svg
                    className="ab-gap-curves"
                    viewBox="0 0 360 280"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M 140 -10 C 230 30, 270 115, 365 140"
                      stroke="rgba(167, 224, 99, 0.45)"
                      strokeWidth="1.6"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: 'easeOut' }}
                    />
                    <motion.path
                      d="M 165 40 C 245 75, 280 128, 365 140"
                      stroke="rgba(167, 224, 99, 0.35)"
                      strokeWidth="1.4"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.12, ease: 'easeOut' }}
                    />
                    <motion.path
                      d="M 120 130 C 210 135, 285 138, 365 140"
                      stroke="rgba(167, 224, 99, 0.4)"
                      strokeWidth="1.5"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.3, delay: 0.2, ease: 'easeOut' }}
                    />
                    <motion.path
                      d="M 155 235 C 240 205, 280 155, 365 140"
                      stroke="rgba(167, 224, 99, 0.35)"
                      strokeWidth="1.4"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.16, ease: 'easeOut' }}
                    />
                    <motion.path
                      d="M 125 290 C 220 250, 275 165, 365 140"
                      stroke="rgba(167, 224, 99, 0.5)"
                      strokeWidth="1.6"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, delay: 0.08, ease: 'easeOut' }}
                    />
                  </svg>

                  <motion.div
                    className="ab-gap-right-content"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7, delay: 0.28 }}
                  >
                    <h3>From strategy to execution</h3>
                    <p>Serven connects these pieces with a carbon-first approach led by practitioners.</p>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. Our Philosophy — ESG, shaped by Dharma */}
        <section className="ab-section ab-dharma-wrap">
          <div className="ab-container">
            <motion.div
              className="ab-dharma-card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ab-dharma-left">
                <div className="ab-dharma-eyebrow">Our Philosophy</div>
                <h2>ESG, shaped by Dharma.</h2>
                <p>
                  For us, Dharma is about responsibility expressed through action — doing what is right, taking
                  ownership of consequences and recognising that every organisation has a role to play.
                </p>
                <p>
                  We bring that principle into sustainability work by asking a practical question: what is the
                  responsible thing to do, and how can we make it measurable and achievable in the real world?
                </p>
              </div>
              <motion.div
                className="ab-dharma-right"
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              >
                <h3>Responsibility should not stop at intention.</h3>
                <p className="ab-dharma-trio">
                  Dharma gives us the principle. Measurement gives us the evidence. Action gives it meaning.
                </p>
                <div className="ab-dharma-divider" />
                <p className="ab-dharma-sub">
                  This is why we focus on practical interventions — from data and measurement to energy efficiency,
                  renewables, procurement, circularity, EPR and sustainable financing.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 5. What Guides Us — Stacked Sticky Glassmorphic Noise-Blurred Deck */}
        <section className="ab-section ab-guides">
          <div className="ab-guides-ambient" aria-hidden="true">
            <span className="ab-guides-orb ab-guides-orb-1" />
            <span className="ab-guides-orb ab-guides-orb-2" />
            <span className="ab-guides-orb ab-guides-orb-3" />
          </div>
          <div className="ab-container">
            <motion.div className="ab-center-head" {...springFadeUp}>
              <div className="ab-eyebrow">What Guides Us</div>
              <ScrollFloat className="ab-scroll-heading">Three principles behind the way we work.</ScrollFloat>
            </motion.div>

            <div className="ab-guides-deck">
              {PRINCIPLES.map((p, idx) => (
                <article
                  className="ab-guide-stack-card"
                  key={p.num}
                  style={{ '--stack-idx': idx } as React.CSSProperties}
                >
                  <div className="ab-guide-noise" aria-hidden="true" />
                  <div className="ab-guide-head">
                    <div className="ab-guide-id">
                      <span className="ab-guide-num">{p.num}</span>
                      <div>
                        <div className="ab-guide-eyebrow">{p.eyebrow}</div>
                        <h3>{p.title}</h3>
                      </div>
                    </div>
                    <span className="ab-guide-pill">{p.tag}</span>
                  </div>

                  <div className="ab-guide-grid">
                    <div className="ab-guide-left-col">
                      <div className="ab-guide-subcard ab-guide-desc-box">
                        <p>{p.desc}</p>
                      </div>
                      <div className="ab-guide-subcard ab-guide-meta-box">
                        {p.highlights.map((h) => (
                          <div className="ab-guide-meta-item" key={h.label}>
                            <span>{h.label}</span>
                            <strong>{h.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="ab-guide-visual">
                      <img src={p.image} alt={p.title} />
                      <div className="ab-guide-visual-scrim" />
                      <span className="ab-guide-visual-caption">{p.caption}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Our Approach — Trek with a Sherpa (Scroll-Revealed 6-Step Expedition) */}
        <section className="ab-section ab-sherpa" id="how-we-work">
          <div className="ab-container">
            <motion.div className="ab-center-head" {...springFadeUp}>
              <div className="ab-eyebrow">Our Approach</div>
              <ScrollFloat className="ab-scroll-heading">Trek with a Sherpa.</ScrollFloat>
              <motion.p
                className="ab-lead"
                style={{ marginInline: 'auto', textAlign: 'center' }}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, delay: 0.12 }}
              >
                Sustainability is not a destination reached through one report or one intervention. It is a climb. We
                believe organisations need well-calibrated guidance at each stage — someone who understands the terrain
                and stays with them through the journey.
              </motion.p>
            </motion.div>

            <motion.div
              className="ab-walk-card"
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3>We don’t just advise. We walk with you.</h3>
              <p>
                Our role is to help organisations understand where they are, establish a reliable baseline, identify
                priorities, act on them and keep improving.
              </p>
            </motion.div>

            <div className="ab-zz-timeline">
              <div className="ab-zz-spine" aria-hidden="true">
                <div className="ab-zz-spine-fill" />
              </div>

              {SHERPA_STEPS.map((step, idx) => {
                const isLeft = idx % 2 === 0;
                const active = activeStep === idx;
                const passed = idx <= activeStep;
                const isFeatured = idx === SHERPA_STEPS.length - 1;
                return (
                  <div
                    key={step.num}
                    className={`ab-zz-row ${isLeft ? 'is-left' : 'is-right'} ${passed ? 'is-passed' : ''} ${active ? 'is-active' : ''}`}
                  >
                    <motion.article
                      className={`ab-zz-card ab-zz-tone-${step.tone} ${isFeatured ? 'is-featured' : ''} ${active ? 'is-active' : ''}`}
                      onClick={() => setActiveStep(idx)}
                      initial={{ opacity: 0, x: isLeft ? -48 : 48, y: 24, scale: 0.96 }}
                      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.28 }}
                      whileHover={{ y: -5, scale: 1.015 }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="ab-zz-card-head">
                        <h4>{step.title}</h4>
                        <span className={`ab-zz-pill ab-zz-pill-${step.tone}`}>{step.badge}</span>
                      </div>
                      <p className="ab-zz-card-desc">{step.desc}</p>
                      <ul className="ab-zz-list">
                        {step.bullets.map((b) => (
                          <li key={b}>
                            <CheckCircle2 size={16} strokeWidth={1.9} />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.article>

                    <div className="ab-zz-node-wrap">
                      <span className="ab-zz-branch" aria-hidden="true" />
                      <motion.button
                        type="button"
                        className={`ab-zz-node ${passed ? 'is-passed' : ''} ${active ? 'is-active' : ''}`}
                        onClick={() => setActiveStep(idx)}
                        initial={{ scale: 0.75, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        whileHover={{ scale: 1.12 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        aria-label={`Stage ${step.short}: ${step.title}`}
                      >
                        {step.short}
                      </motion.button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Our Ambition — Deep Forest Emerald & Interactive Gold Orbital Gauge */}
        <section className="ab-section ab-ambition">
          <div className="ab-ambition-glow" aria-hidden="true" />
          <div className="ab-container ab-ambition-split">
            {/* Left Editorial Narrative */}
            <div className="ab-ambition-left">
              <motion.div
                className="ab-ambition-eyebrow"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6 }}
              >
                OUR AMBITION
              </motion.div>

              <motion.h2
                className="ab-ambition-title"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                Make impact
                <br />
                measurable.
              </motion.h2>

              <motion.p
                className="ab-ambition-lead"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                We want our work to translate into outcomes that can be understood, measured and improved over time.
              </motion.p>

              <motion.div
                className="ab-ambition-rule"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              />

              <motion.div
                className="ab-ambition-question"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ab-ambition-eyebrow">CENTRAL QUESTION</div>
                <p>
                  What can we do, measure and improve to create meaningful environmental and business outcomes?
                </p>
              </motion.div>
            </div>

            {/* Right Interactive Orbital Counter */}
            <div className="ab-ambition-right">
              <motion.div
                className="ab-orbit-stage"
                initial={{ opacity: 0, scale: 0.88 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                animate={{ rotateX: orbitTilt.x, rotateY: orbitTilt.y }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ny = (e.clientY - rect.top) / rect.height - 0.5;
                  setOrbitTilt({ x: -ny * 14, y: nx * 14 });
                }}
                onMouseLeave={() => setOrbitTilt({ x: 0, y: 0 })}
                onClick={replayCounter}
                title="Click to replay target count-up"
              >
                {/* Rotating Outer Ring + Glowing Gold Dot */}
                <div className="ab-orbit-outer">
                  <span className="ab-orbit-dot" />
                </div>

                {/* Scroll-Animated Inner SVG Ring */}
                <svg className="ab-orbit-svg" viewBox="0 0 320 320" aria-hidden="true">
                  <circle
                    cx="160"
                    cy="160"
                    r="142"
                    fill="none"
                    stroke="rgba(230, 185, 77, 0.16)"
                    strokeWidth="1.2"
                  />
                  <motion.circle
                    cx="160"
                    cy="160"
                    r="142"
                    fill="none"
                    stroke="#e6b94d"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray={892}
                    initial={{ strokeDashoffset: 892 }}
                    whileInView={{ strokeDashoffset: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                    transform="rotate(-90 160 160)"
                  />
                </svg>

                <div className="ab-orbit-core">
                  <div className="ab-orbit-num">
                    <span ref={countRef}>4,000</span>
                  </div>
                  <div className="ab-orbit-unit">
                    MtCO<sub>2</sub>
                  </div>
                  <div className="ab-orbit-label">
                    TARGET EMISSION
                    <br />
                    REDUCTION BY 2027
                  </div>
                </div>
              </motion.div>

              <motion.p
                className="ab-ambition-caption"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, delay: 0.28 }}
              >
                Our stated target, reached through sub-targets set for specific climate-action interventions across
                client companies.
              </motion.p>
            </div>
          </div>
        </section>

        {/* 8. Who We Work With — Enterprises vs SMEs */}
        <section className="ab-section ab-who">
          <div className="ab-container">
            <motion.div className="ab-center-head" {...springFadeUp}>
              <div className="ab-eyebrow">Who We Work With</div>
              <InViewTitle
                className="ab-heading ab-heading-center"
                text="Different scale. Different levers. A shared reason to act."
                variant="blur"
              />
              <p className="ab-lead" style={{ marginInline: 'auto', textAlign: 'center' }}>
                ESG looks different across organisations, but the underlying question is the same: how do you turn
                changing expectations and business risks into better decisions, stronger resilience and measurable
                progress?
              </p>
            </motion.div>

            <div className="ab-who-grid">
              <motion.article
                className="ab-who-card ab-who-enterprise"
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="ab-who-pill ab-who-pill-green">Large Enterprises</span>
                <h3>ESG is a strategy question.</h3>
                <p>
                  Climate exposure, resource constraints, policy shifts and technology transitions can affect product
                  economics, investment priorities and supply-chain reliability.
                </p>
                <ul className="ab-check-list">
                  {ENTERPRISE_POINTS.map((pt) => (
                    <li key={pt}>
                      <Check size={16} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>

              <motion.article
                className="ab-who-card ab-who-sme"
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="ab-who-pill ab-who-pill-gold">Small &amp; Medium Enterprises</span>
                <h3>ESG can become quiet armour.</h3>
                <p>
                  ESG does not have to mean building a large sustainability function. For an SME, it can mean turning
                  thrift into efficiency, waste into value and everyday risks into resilience.
                </p>
                <ul className="ab-check-list">
                  {SME_POINTS.map((pt) => (
                    <li key={pt}>
                      <Check size={16} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            </div>

            <motion.div className="ab-unlock-bar" {...springFadeUp}>
              <span className="ab-unlock-label">What this can unlock</span>
              <div className="ab-unlock-items">
                {UNLOCKS.map((u, idx) => {
                  const Icon =
                    idx === 0
                      ? Radar
                      : idx === 1
                        ? TrendingUp
                        : idx === 2
                          ? Zap
                          : Handshake;
                  const iconAnim =
                    idx === 0
                      ? { rotate: [0, 360] }
                      : idx === 1
                        ? { y: [0, -4, 0], scale: [1, 1.07, 1] }
                        : idx === 2
                          ? { scale: [1, 1.13, 1], rotate: [0, -6, 4, 0] }
                          : { rotate: [0, -5, 5, 0], y: [0, -2, 0] };
                  const iconTransition =
                    idx === 0
                      ? { repeat: Infinity, duration: 9, ease: 'linear' as const }
                      : {
                          repeat: Infinity,
                          duration: 2.5 + idx * 0.25,
                          ease: 'easeInOut' as const,
                          delay: idx * 0.2
                        };
                  return (
                    <motion.div
                      className="ab-unlock-item"
                      key={u}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -4 }}
                    >
                      <motion.span
                        className="ab-unlock-icon-wrap"
                        animate={iconAnim}
                        transition={iconTransition}
                        style={{ display: 'inline-flex' }}
                        aria-hidden="true"
                      >
                        <Icon className="ab-unlock-svg" size={34} strokeWidth={1.4} />
                      </motion.span>
                      <span>{u}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* 9. Closing Philosophy Callout */}
            <motion.div className="ab-closing-box" {...springFadeUp}>
              <h3>We don’t believe every organisation needs to do everything at once.</h3>
              <p>
                We believe every organisation should understand what matters most, act on it with purpose, measure what
                changes and keep moving. That is the journey we want to take with our clients.
              </p>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
