'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initBidirectionalReveals } from '@/lib/gsapReveals';
import {
  Leaf,
  Zap,
  Droplets,
  Recycle,
  Wind,
  Trees,
  ShieldCheck,
  HeartPulse,
  Users,
  Scale,
  GraduationCap,
  HandHeart,
  Shield,
  Link2,
  Landmark,
  Award,
  Eye,
  AlertTriangle,
  FileCheck2,
  MessageSquare,
  Target,
  Compass,
  ArrowDownRight
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';

gsap.registerPlugin(ScrollTrigger);

type PillarKey = 'all' | 'E' | 'S' | 'G';

interface EsgFactorItem {
  label: string;
  description: string;
  icon: LucideIcon;
}

interface EsgPillar {
  id: 'E' | 'S' | 'G';
  code: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  imagePosition: 'left' | 'right';
  themeClass: string;
  items: EsgFactorItem[];
}

const ESG_PILLARS: EsgPillar[] = [
  {
    id: 'E',
    code: 'E',
    title: 'Environmental (E) Factors',
    subtitle: 'These focus on how an organization interacts with and impacts the natural environment.',
    image: '/esg-dew.jpg',
    imageAlt: 'Morning dew on lush green foliage representing environmental stewardship',
    imagePosition: 'left',
    themeClass: 'esg-pillar--env',
    items: [
      {
        label: 'Climate Action:',
        description:
          'Carbon reduction, decarbonisation initiatives, renewable energy adoption, and climate risk management.',
        icon: Leaf
      },
      {
        label: 'Energy Management:',
        description:
          'Efficient energy use, transition to clean energy sources, and monitoring of energy intensity.',
        icon: Zap
      },
      {
        label: 'Resource Efficiency:',
        description: 'Sustainable use of water, materials, and natural resources.',
        icon: Droplets
      },
      {
        label: 'Waste Management:',
        description: 'Reduction, recycling, and safe disposal of waste including hazardous waste.',
        icon: Recycle
      },
      {
        label: 'Pollution Control:',
        description:
          'Prevention of air, water, and soil pollution through effective monitoring and control systems.',
        icon: Wind
      },
      {
        label: 'Biodiversity Protection:',
        description:
          'Conservation of ecosystems, protection of habitats, and sustainable sourcing of raw materials.',
        icon: Trees
      },
      {
        label: 'Environmental Compliance:',
        description:
          'Adherence to environmental laws, regulations, and standards (e.g., ISO 14001, EMS)',
        icon: ShieldCheck
      }
    ]
  },
  {
    id: 'S',
    code: 'S',
    title: 'Social (S) Factors',
    subtitle:
      'These relate to how an organization manages relationships with employees, communities, customers, and stakeholders.',
    image: '/svc-team.jpg',
    imageAlt: 'Collaborative team working together representing social responsibility',
    imagePosition: 'right',
    themeClass: 'esg-pillar--soc',
    items: [
      {
        label: 'Employee Well-being:',
        description:
          'Fair wages, health and safety, work-life balance, and employee welfare programs.',
        icon: HeartPulse
      },
      {
        label: 'Diversity and Inclusion:',
        description:
          'Equal opportunities regardless of gender, age, or background; promoting inclusive workplaces.',
        icon: Users
      },
      {
        label: 'Human Rights Protection:',
        description: 'Ensuring ethical labor practices and eliminating child or forced labor.',
        icon: Scale
      },
      {
        label: 'Training and Development:',
        description:
          'Capacity building, continuous learning, and leadership development programs.',
        icon: GraduationCap
      },
      {
        label: 'Community Engagement:',
        description:
          'Corporate social responsibility initiatives and local community support.',
        icon: HandHeart
      },
      {
        label: 'Customer Responsibility:',
        description: 'Product safety, ethical marketing, and data privacy protection.',
        icon: Shield
      },
      {
        label: 'Supply Chain Responsibility:',
        description:
          'Ensuring ethical sourcing and social compliance across the value chain.',
        icon: Link2
      }
    ]
  },
  {
    id: 'G',
    code: 'G',
    title: 'Governance (G) Factors',
    subtitle: 'Defines how decisions are made, monitored, and held accountable.',
    image: '/svc-advisory.jpg',
    imageAlt: 'Executive governance meeting representing corporate accountability',
    imagePosition: 'left',
    themeClass: 'esg-pillar--gov',
    items: [
      {
        label: 'Board Structure and Independence:',
        description: 'Balanced composition, expertise, and independence of board members.',
        icon: Landmark
      },
      {
        label: 'Ethics and Integrity:',
        description: 'Anti-corruption, anti-bribery measures, and a strong ethical culture.',
        icon: Award
      },
      {
        label: 'Transparency and Disclosure:',
        description: 'Open reporting on financial, ESG, and operational performance.',
        icon: Eye
      },
      {
        label: 'Risk Management:',
        description: 'Identification and mitigation of ESG and operational risks',
        icon: AlertTriangle
      },
      {
        label: 'Compliance:',
        description: 'Adherence to laws, regulations, and internal governance frameworks.',
        icon: FileCheck2
      },
      {
        label: 'Stakeholder Engagement:',
        description: 'Transparent communication and consideration of stakeholder interests.',
        icon: MessageSquare
      },
      {
        label: 'Executive Accountability:',
        description: 'Linking remuneration and performance evaluation to ESG outcomes.',
        icon: Target
      },
      {
        label: 'CSR Initiatives:',
        description: 'Setting strategic direction, monitoring and implementation of CSR initiatives.',
        icon: Compass
      }
    ]
  }
];

const FILTER_TABS: { key: PillarKey; label: string }[] = [
  { key: 'all', label: 'All ESG Factors' },
  { key: 'E', label: 'Environmental (E)' },
  { key: 'S', label: 'Social (S)' },
  { key: 'G', label: 'Governance (G)' }
];

export default function AboutEsgClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activePillar, setActivePillar] = useState<PillarKey>('all');

  const visiblePillars =
    activePillar === 'all'
      ? ESG_PILLARS
      : ESG_PILLARS.filter((pillar) => pillar.id === activePillar);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cleanupReveals = initBidirectionalReveals(rootRef.current);

    const ctx = gsap.context(() => {
      gsap.to('.esg-hero-bg', {
        yPercent: 18,
        scale: 1.06,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.esg-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      gsap.to('.esg-hero-content', {
        y: -48,
        opacity: 0.18,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.esg-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5
        }
      });

      gsap.from('.esg-hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity'
      });
    }, rootRef);

    return () => {
      cleanupReveals();
      ctx.revert();
    };
  }, [activePillar]);

  const jumpToPillar = (key: 'E' | 'S' | 'G') => {
    setActivePillar('all');
    window.setTimeout(() => {
      const el = document.getElementById(`esg-pillar-${key}`);
      if (el) {
        el.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
          block: 'start'
        });
      }
    }, 60);
  };

  return (
    <div ref={rootRef} className="esg-page">
      <Navbar />

      <main className="esg-main">
        {/* Parallax Coastal Hero */}
        <section className="esg-hero-wrap" aria-labelledby="esg-hero-title">
          <img
            src="/team-hero-cliffs.jpg"
            alt="Lush coastal cliffs and wildflowers overlooking the ocean"
            className="esg-hero-bg"
          />
          <div className="esg-hero-scrim" aria-hidden="true" />
          <div className="esg-hero-orbs" aria-hidden="true">
            <span className="esg-orb esg-orb-1" />
            <span className="esg-orb esg-orb-2" />
          </div>

          <div className="esg-hero-content">
            <div className="esg-hero-pill esg-hero-stagger">
              <img src="/squirrel.svg" alt="" className="esg-hero-squirrel" aria-hidden="true" />
              <span>ABOUT ESG</span>
            </div>

            <h1 id="esg-hero-title" className="esg-hero-title esg-hero-stagger">
              The Time for Voluntary Action has Expired
              <span>It&apos;s Time for Mandatory Actions, Because Survival is not Optional</span>
            </h1>

            <div className="esg-hero-actions esg-hero-stagger">
              <button
                type="button"
                className="esg-jump-pill esg-jump-pill--e"
                onClick={() => jumpToPillar('E')}
              >
                <span>E</span> Environmental <ArrowDownRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="esg-jump-pill esg-jump-pill--s"
                onClick={() => jumpToPillar('S')}
              >
                <span>S</span> Social <ArrowDownRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="esg-jump-pill esg-jump-pill--g"
                onClick={() => jumpToPillar('G')}
              >
                <span>G</span> Governance <ArrowDownRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* ESG Factors Section */}
        <section className="esg-factors-section" aria-labelledby="esg-factors-heading">
          <div className="esg-factors-inner">
            <div className="esg-section-head">
              <div className="esg-section-badge">
                <img src="/squirrel.svg" alt="" aria-hidden="true" />
                <span>ABOUT ESG</span>
              </div>
              <InViewTitle
                id="esg-factors-heading"
                className="esg-factors-heading"
                text="ESG Factors"
                variant="tracking"
              />
              <p className="esg-factors-lead">
                Explore the three core pillars shaping resilient, compliant, and future-ready
                organizations.
              </p>

              {/* Animated Filter Tabs */}
              <div className="esg-tabs" role="tablist" aria-label="Filter ESG factors">
                {FILTER_TABS.map((tab) => {
                  const isActive = activePillar === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`esg-tab ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActivePillar(tab.key)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="esgActiveTab"
                          className="esg-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="esg-tab-label">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="esg-cards-stack">
              {visiblePillars.map((pillar) => (
                <article
                  key={pillar.id}
                  id={`esg-pillar-${pillar.id}`}
                  className={`esg-pillar-card ${pillar.themeClass} ${
                    pillar.imagePosition === 'right' ? 'is-reversed' : ''
                  }`}
                >
                  <div className="esg-pillar-media">
                    <img src={pillar.image} alt={pillar.imageAlt} loading="lazy" />
                    <div className="esg-pillar-media-overlay" aria-hidden="true" />
                    <span className="esg-pillar-monogram" aria-hidden="true">
                      {pillar.code}
                    </span>
                  </div>

                  <div className="esg-pillar-body">
                    <div className="esg-pillar-top">
                      <span className="esg-pillar-chip">Pillar {pillar.code}</span>
                      <InViewTitle
                        as="h3"
                        className="esg-pillar-title"
                        text={pillar.title}
                        variant="wipe"
                      />
                      <p className="esg-pillar-sub">{pillar.subtitle}</p>
                    </div>

                    <ul className="esg-factor-list">
                      {pillar.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.label} className="esg-factor-item">
                            <span className="esg-factor-icon" aria-hidden="true">
                              <Icon size={16} />
                            </span>
                            <div className="esg-factor-text">
                              <strong>{item.label}</strong> {item.description}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
