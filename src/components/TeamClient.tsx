'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Linkedin,
  ArrowRight,
  HeartHandshake,
  Leaf,
  X,
  CheckCircle2,
  Plus
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollFloat from './ScrollFloat';
import InViewTitle from './InViewTitle';
import { configureGsap } from '@/lib/gsapReveals';

gsap.registerPlugin(ScrollTrigger);

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  linkedin: string;
  summary: string;
  focusAreas: string[];
}

const CORE_EXPERTISE = [
  {
    title: 'ESG & Sustainability Advisory',
    bullets: [
      {
        lead: 'ESG training and orientation:',
        text: 'regular programs for corporates on integrating ESG into strategy and operations.'
      },
      {
        lead: 'SME and value chain enablement:',
        text: 'works with small and medium enterprises and value chain partners of large corporates to enable voluntary adoption of ESG frameworks.'
      },
      {
        lead: 'ESG assessments:',
        text: 'including EcoVadis ratings readiness and support.'
      },
      {
        lead: 'Sustainability reporting:',
        text: 'BRSR, GRI and other leading standards and frameworks.'
      }
    ]
  },
  {
    title: 'Climate & Carbon',
    bullets: [
      {
        lead: 'GHG inventory:',
        text: 'accounting and reporting in line with ISO 14064.'
      },
      {
        lead: 'Net-zero strategy:',
        text: 'SBTi-aligned carbon reduction strategies and target setting.'
      }
    ]
  },
  {
    title: 'Circularity & Responsible Operations',
    bullets: [
      {
        lead: 'Circular economy and waste management:',
        text: 'including Extended Producer Responsibility (EPR) compliance services.'
      },
      {
        lead: 'Responsible procurement:',
        text: 'green and responsible procurement practices across the supply chain.'
      }
    ]
  },
  {
    title: 'CSR Strategy',
    bullets: [
      {
        lead: '',
        text: 'Design and execution of CSR strategies and projects with a focus on environment and community impact.'
      }
    ]
  }
];

const CERTIFICATIONS = [
  {
    title: 'FCA (ICAI)',
    category: 'Category - Chartered Accountancy & Fellowship',
    tag: 'ICAI'
  },
  {
    title: 'Certified Lead Verifier, ISO 14064',
    category: 'Category - GHG Accounting & Verification',
    tag: 'ISO 14064'
  },
  {
    title: 'GRI Certified',
    category: 'Category - Sustainability Reporting Standards',
    tag: 'GRI'
  },
  {
    title: 'BRSR Certification, SRSB (ICAI)',
    category: 'Category - Business Responsibility & Sustainability Reporting',
    tag: 'ICAI'
  },
  {
    title: 'Advanced Net-Zero Strategies, MCMCER, New Delhi',
    category: 'Category - Decarbonization & Climate Strategy',
    tag: 'MCMCER'
  },
  {
    title: 'Materiality Assessment and Stakeholder Engagement, MCMCER, New Delhi',
    category: 'Category - ESG Governance & Materiality',
    tag: 'MCMCER'
  },
  {
    title: 'DISA (ICAI)',
    category: 'Category - Information Systems Audit',
    tag: 'ICAI'
  },
  {
    title: 'AI Level-2, ICAI',
    category: 'Category - Artificial Intelligence & Data Systems',
    tag: 'ICAI'
  }
];

const PROF_BACKGROUND = [
  'Taxation, statutory audit and internal audit',
  'Project finance and detailed project reporting',
  'ERP and Core Banking System (CBS) implementation, including CBS rollover support to more than 70 bank branches',
  'Domain consulting for IT companies'
];

const COMMUNITY_ITEMS = [
  'A community dialysis centre',
  'Water, sanitation and hygiene (WASH) initiatives',
  'Water body restoration and tree planting drives'
];

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'dhanashekaran',
    name: 'GR DHANASHEKARAN',
    role: 'Head of Business Development',
    image: '/team-dhanashekaran.jpg',
    linkedin: 'https://www.linkedin.com/company/serven-services/',
    summary:
      'Leads client partnerships, enterprise outreach, and strategic growth across Serven Services — connecting manufacturing, industrial, and corporate leaders with practical ESG, decarbonisation, and EPR implementation programmes.',
    focusAreas: [
      'Enterprise & SME client partnerships',
      'ESG & Decarbonisation advisory outreach',
      'Supply chain & EPR programme onboarding'
    ]
  },
  {
    id: 'jaiyendhran',
    name: 'R. JAIYENDHRAN ALWAR',
    role: 'Sustainability & ESG Executive',
    image: '/team-jaiyendhran.jpg',
    linkedin: 'https://www.linkedin.com/company/serven-services/',
    summary:
      'Drives ESG data mapping, GHG inventory compilation, BRSR/GRI reporting execution, and client sustainability implementation — turning operational data into audit-ready disclosures and measurable environmental progress.',
    focusAreas: [
      'GHG emissions accounting & baseline mapping',
      'BRSR, GRI & EcoVadis documentation',
      'EPR & circularity data validation'
    ]
  }
];

function TeamMemberCard({
  member,
  idx,
  onSelect
}: {
  member: TeamMember;
  idx: number;
  onSelect: (member: TeamMember) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springCfg = { stiffness: 240, damping: 22, mass: 0.6 };
  const smoothX = useSpring(mouseX, springCfg);
  const smoothY = useSpring(mouseY, springCfg);

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-7, 7]);
  const sheenBg = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) =>
      `radial-gradient(360px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255,255,255,0.65), transparent 62%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const handleSlug =
    member.id === 'dhanashekaran' ? '@gr.dhanashekaran' : '@r.jaiyendhran';

  return (
    <motion.article
      ref={cardRef}
      className="tm-member-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.04 }}
      whileHover={{ y: -10 }}
      transition={{ duration: 0.7, delay: idx * 0.14, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="tm-member-sheen" style={{ background: sheenBg }} aria-hidden="true" />

      <div className="tm-member-top">
        <h3>{member.name}</h3>
        <div className="tm-member-status">
          <motion.span
            className="tm-status-ring"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 7, ease: 'linear' }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <line x1="8" y1="1.5" x2="8" y2="3.8" />
                <line x1="8" y1="12.2" x2="8" y2="14.5" opacity="0.35" />
                <line x1="1.5" y1="8" x2="3.8" y2="8" opacity="0.6" />
                <line x1="12.2" y1="8" x2="14.5" y2="8" opacity="0.85" />
                <line x1="3.4" y1="3.4" x2="5" y2="5" opacity="0.75" />
                <line x1="11" y1="11" x2="12.6" y2="12.6" opacity="0.45" />
                <line x1="12.6" y1="3.4" x2="11" y2="5" opacity="0.9" />
                <line x1="5" y1="11" x2="3.4" y2="12.6" opacity="0.5" />
              </g>
            </svg>
          </motion.span>
          <span>{member.role}</span>
        </div>
      </div>

      <div className="tm-member-photo">
        <img src={member.image} alt={member.name} />
      </div>

      <div className="tm-member-footer">
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="tm-member-handle"
          aria-label={`${member.name} LinkedIn`}
        >
          <img src={member.image} alt="" className="tm-mini-avatar" aria-hidden="true" />
          <span>{handleSlug}</span>
          <Linkedin size={13} />
        </a>

        <motion.button
          type="button"
          className="tm-details-pill"
          onClick={() => onSelect(member)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        >
          <Plus size={14} /> View Details
        </motion.button>
      </div>
    </motion.article>
  );
}

export default function TeamClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    configureGsap();
    const ctx = gsap.context(() => {
      gsap.to('.tm-hero-bg', {
        yPercent: 18,
        scale: 1.06,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.tm-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      gsap.to('.tm-hero-content', {
        y: -55,
        opacity: 0.18,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.tm-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 861px)', () => {
        const expCards = gsap.utils.toArray<HTMLElement>('.tm-exp-row');
        if (expCards.length > 1) {
          gsap.set(expCards.slice(1), { xPercent: 110, force3D: true });
          const expTl = gsap.timeline({
            scrollTrigger: {
              trigger: '.tm-expertise-stage',
              start: 'top top+=92',
              end: `+=${(expCards.length - 1) * 380}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              fastScrollEnd: true
            }
          });
          expCards.slice(1).forEach((card) => {
            expTl.to(card, { xPercent: 0, ease: 'power2.out', duration: 1, force3D: true });
          });
        }
      });

      mm.add('(max-width: 860px)', () => {
        const expCards = gsap.utils.toArray<HTMLElement>('.tm-exp-row');
        expCards.forEach((card) => {
          gsap.fromTo(
            card,
            { y: 24, opacity: 0, force3D: true },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power3.out',
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'bottom 6%',
                once: true,
                fastScrollEnd: true
              }
            }
          );
        });
      });
      ScrollTrigger.refresh();
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div ref={rootRef}>
      <Navbar />
      <main>
        {/* 1. Parallax Coastal Cliffs Hero */}
        <div className="tm-hero-wrap">
          <section className="tm-hero" aria-label="Team Hero">
            <div className="tm-hero-bg" aria-hidden="true">
              <img src="/team-hero-cliffs.jpg" alt="" />
              <div className="tm-hero-scrim" />
            </div>
            <div className="tm-hero-content">
              <motion.div
                className="sv-hero-eyebrow"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
              >
                OUR TEAM · PRACTITIONERS &amp; ADVISORS
              </motion.div>
              <motion.h1
                className="tm-hero-title"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                The Awakening: A Small Business’s Journey to ESG Enlightenment
              </motion.h1>
            </div>
            <a className="scroll-cue" href="#team-overview" aria-label="Scroll to Team Overview">
              <span className="scroll-cue-mouse" aria-hidden="true" />
              <span className="scroll-cue-arrow" aria-hidden="true" />
            </a>
          </section>
        </div>

        {/* 2. TEAM Overview */}
        <section className="ab-section tm-intro-section" id="team-overview">
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
            <defs>
              <clipPath id="teamWaveClip" clipPathUnits="objectBoundingBox">
                <path d="M 0,0.80 C 0.14,0.52 0.32,0.68 0.50,0.44 C 0.64,0.24 0.72,0.03 0.88,0.00 L 1,0 L 1,0.84 C 0.82,0.92 0.64,0.98 0.44,0.85 C 0.28,0.75 0.14,0.82 0,0.89 Z" />
              </clipPath>
            </defs>
          </svg>

          <div className="ab-container tm-intro-head-wrap">
            <motion.div
              className="tm-intro-eyebrow"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.6 }}
            >
              OUR TEAM
            </motion.div>
            <InViewTitle
              className="tm-intro-heading"
              text="The team behind Serven"
              variant="tracking"
            />
          </div>

          <motion.div
            className="tm-intro-wave-media"
            initial={{ opacity: 0, scale: 1.04 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.04 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src="/team-trekkers.jpg" alt="Serven Services team mountain expedition" />
          </motion.div>

          <div className="ab-container">
            <div className="tm-intro-copy">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.04 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                The Team stands out with right amalgamation of experience, expertise and passion laced with the wisdom
                and energy through a right combination - core team members’ average age being less than 45. Our
                extended team members include highly skilled consultants and consulting firms in both ESG and all
                technical domains related to ESG and allied services including ESG risk, real-time ESG data management
                and measurement and sustainability financing.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.04 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                We are hard wired for integrity, hard work, customer focused and result oriented approach in rendering
                our entire suite of Sustainability and ESG consulting services. We believe in walking the talk and arm
                ourself with current skills and knowledge and be battle ready, as we always believe that the current
                state of the planet calls for a war cry for the making stern and decisive fight against the impending
                collapse of planetary systems due to climate change.
              </motion.p>
            </div>
          </div>
        </section>

        {/* 3. Founder Director Profile — R. Sridhar Rengaraja FCA */}
        <section className="ab-section tm-founder-section">
          <div className="ab-container">
            <motion.div
              className="tm-founder-hero"
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tm-founder-right">
                <motion.div
                  className="tm-founder-portrait"
                  initial={{ opacity: 0, scale: 0.96, y: 18 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img src="/team-sridhar-hd.jpg" alt="R. Sridhar Rengaraja FCA" />
                </motion.div>

                <div className="tm-founder-head">
                  <InViewTitle text="R. Sridhar Rengaraja FCA" variant="blur" />
                  <div className="tm-founder-company">Founder Director, Serven Services Private Limited</div>
                  <div className="tm-founder-focus">
                    ESG &amp; Sustainability, Sustainable Finance, EPR, Management Consulting
                  </div>
                </div>
              </div>

              <div className="tm-founder-left">
                <div className="tm-founder-bio">
                  <h3>About Sridhar</h3>
                  <p>
                    Founder Director of Serven Services Private Ltd, an ESG and sustainability consulting company that
                    helps businesses embed ESG strategy into their core business frameworks and day-to-day operations. A
                    Chartered Accountant with over 33 years of experience across taxation, audit, project finance, ERP
                    and Core Banking implementation, and IT domain consulting, he now brings that financial rigor to the
                    sustainability agenda.
                  </p>
                  <p>
                    His combined strength in ESG advisory, project finance and detailed project reporting connects
                    sustainability ambition with bankable, well-capitalized projects that deliver measurable
                    decarbonization impact. He closely follows developments in environmental science, clean and
                    renewable energy technologies, and energy efficiency, and brings that current thinking to every
                    client engagement.
                  </p>
                </div>

                <div className="tm-founder-metrics">
                  <div className="tm-founder-metric">
                    <strong>33+ Yrs</strong>
                    <span>Finance &amp; Audit</span>
                  </div>
                  <div className="tm-founder-metric">
                    <strong>20+ Yrs</strong>
                    <span>DPR Advisory</span>
                  </div>
                  <div className="tm-founder-metric">
                    <strong>25+ Yrs</strong>
                    <span>Rotary Impact</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Core Expertise */}
            <div className="tm-block tm-expertise-block">
              <div className="tm-expertise-stage">
                <div className="tm-block-head">
                  <Leaf size={18} />
                  <h3>Core Expertise</h3>
                </div>
                <div className="tm-expertise-rows">
                  {CORE_EXPERTISE.map((exp, idx) => (
                    <article
                      key={exp.title}
                      className="tm-exp-row"
                      style={{ '--stack-idx': idx } as React.CSSProperties}
                    >
                      <div className="tm-exp-num">{String(idx + 1).padStart(2, '0')}</div>
                      <div className="tm-exp-title-col">
                        <h4>{exp.title}</h4>
                        <div className="tm-exp-sublabel">[ CORE CAPABILITIES ]</div>
                      </div>
                      <div className="tm-exp-points-col">
                        <ul className="tm-exp-points-list">
                          {exp.bullets.map((b, i) => (
                            <li key={i} className="tm-exp-point">
                              {b.lead && <strong>{b.lead} </strong>}
                              {b.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Sustainable Finance & Professional Background */}
            <div className="tm-split-block">
              <svg className="tm-split-waves" viewBox="0 0 320 140" fill="none" aria-hidden="true">
                <motion.path
                  d="M12 8C72 34 118 22 174 58C226 92 268 74 316 116"
                  stroke="rgba(46,111,64,0.22)"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M36 0C98 26 140 16 196 52C246 84 282 68 320 100"
                  stroke="rgba(46,111,64,0.16)"
                  strokeWidth="1.1"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 1.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M62 -4C122 20 164 10 218 46C262 76 294 62 324 88"
                  stroke="rgba(46,111,64,0.12)"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 1.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              <div className="tm-info-col">
                <motion.h3
                  className="tm-split-heading"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  Sustainable Finance and
                  <br />
                  Project Advisory
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  With over <strong>20 years</strong> of experience preparing Detailed Project Reports (DPRs) for medium
                  and large enterprises, he has deep exposure to project management and project finance across
                  textiles, chemicals, agro-based industries, minerals processing and information technology.
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  This foundation underpins Serven Services’ sustainable finance practice: identifying and implementing
                  energy transition projects in renewable and clean energy, energy efficiency, and sustainability-oriented
                  valorization, while ensuring the right allocation of capital to high-impact decarbonization
                  initiatives.
                </motion.p>
              </div>

              <div className="tm-info-col">
                <motion.h3
                  className="tm-split-heading"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  Professional Background
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.04 }}
                  transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                >
                  Founder Partner of R &amp; Associates, Chartered Accountants, Chennai, until 2023, leading diverse
                  engagements across industries. His experience spans:
                </motion.p>

                <div className="tm-timeline">
                  <motion.div
                    className="tm-timeline-rail"
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0.04 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    aria-hidden="true"
                  />
                  <ul className="tm-timeline-list">
                    {PROF_BACKGROUND.map((item, idx) => (
                      <motion.li
                        key={item}
                        className="tm-timeline-item"
                        initial={{ opacity: 0, x: 24 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.04 }}
                        transition={{ duration: 0.55, delay: 0.22 + idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <motion.span
                          className="tm-timeline-dot"
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true, amount: 0.04 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.26 + idx * 0.1 }}
                          aria-hidden="true"
                        />
                        <span>
                          {item.includes('more than 70 bank branches') ? (
                            <>
                              ERP and Core Banking System (CBS) implementation, including CBS rollover support to{' '}
                              <strong>more than 70 bank branches</strong>
                            </>
                          ) : (
                            item
                          )}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Certifications and Qualifications */}
            <motion.div
              className="tm-cert-layout"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.7 }}
            >
              <div className="tm-cert-heading-col">
                <h3 className="tm-cert-heading">
                  Certifications and
                  <br />
                  Qualifications
                </h3>
              </div>

              <div className="tm-cert-list">
                {CERTIFICATIONS.map((cert, idx) => (
                  <motion.div
                    key={cert.title}
                    className="tm-cert-row"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.04 }}
                    transition={{ duration: 0.45, delay: idx * 0.04 }}
                  >
                    <div className="tm-cert-row-top">
                      <h4 className="tm-cert-title">{cert.title}</h4>
                      <span className="tm-cert-tag">{cert.tag}</span>
                    </div>
                    <p className="tm-cert-cat">{cert.category}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Community Leadership and Social Impact */}
            <motion.div
              className="tm-community-card"
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tm-community-head">
                <HeartHandshake size={20} />
                <h3>Community Leadership and Social Impact</h3>
              </div>
              <p>
                He serves as Managing Trustee of SWASTHA, a public charitable trust that since 2022 has run a vocational
                training centre near Tambaram, Chennai, for intellectually challenged adolescents and adults.
              </p>
              <p>
                A Rotary International member for more than 25 years, he has led and executed many community service and
                health projects, including:
              </p>
              <ul>
                {COMMUNITY_ITEMS.map((ci) => (
                  <li key={ci}>{ci}</li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 4. Core Team Cards */}
        <section className="ab-section tm-members-section">
          <div className="ab-container">
            <motion.div
              className="ab-center-head"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{ duration: 0.7 }}
            >
              <div className="ab-eyebrow">LEADERSHIP &amp; EXECUTION</div>
              <ScrollFloat className="ab-scroll-heading">Meet Our Team</ScrollFloat>
            </motion.div>

            <div className="tm-members-grid">
              {TEAM_MEMBERS.map((member, idx) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  idx={idx}
                  onSelect={setSelectedMember}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Team Member Detail Modal */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            className="sv-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMember(null)}
          >
            <motion.div
              className="sv-modal-card"
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="sv-modal-close"
                onClick={() => setSelectedMember(null)}
                aria-label="Close member details"
              >
                <X size={20} />
              </button>

              <div className="tm-modal-head">
                <img src={selectedMember.image} alt={selectedMember.name} />
                <div>
                  <div className="sv-modal-eyebrow">SERVEN SERVICES CORE TEAM</div>
                  <h2>{selectedMember.name}</h2>
                  <div className="tm-member-role">{selectedMember.role}</div>
                </div>
              </div>

              <p className="sv-modal-desc" style={{ marginTop: '1.25rem' }}>
                {selectedMember.summary}
              </p>

              <div className="sv-modal-block">
                <h4>Key Focus Areas</h4>
                <ul className="sv-modal-list">
                  {selectedMember.focusAreas.map((fa) => (
                    <li key={fa}>
                      <CheckCircle2 size={17} strokeWidth={1.9} />
                      <span>{fa}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="sv-modal-actions" style={{ justifyContent: 'flex-end' }}>
                <Link className="sv-modal-cta" href="/contact" onClick={() => setSelectedMember(null)}>
                  Connect With Our Team <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
