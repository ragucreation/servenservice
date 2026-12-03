'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { ServiceItem } from '@/data/servicesData';

interface ServiceTheme {
  accent: string;
  accentSoft: string;
  glow: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  nodes: { label: string; metric: string; detail: string }[];
}

const SERVICE_THEMES: Record<string, ServiceTheme> = {
  'sustainability-esg': {
    accent: '#1b6b3a',
    accentSoft: 'rgba(27, 107, 58, 0.14)',
    glow: 'radial-gradient(circle, rgba(44, 158, 89, 0.28) 0%, transparent 70%)',
    eyebrow: 'INTERACTIVE 3D ESG TRIAD',
    title: 'Three Pillars in Dynamic Balance',
    subtitle: 'Move your cursor to tilt the 3D spatial model and select a pillar to inspect its strategic levers.',
    nodes: [
      {
        label: 'Environmental',
        metric: 'Net-Zero & Resource Efficiency',
        detail: 'Carbon accounting, energy transition, water stewardship, and circular resource loops.'
      },
      {
        label: 'Social',
        metric: 'Workforce & Value-Chain Equity',
        detail: 'Workplace safety, DEI, fair supplier standards, and measurable community outcomes.'
      },
      {
        label: 'Governance',
        metric: 'Board Oversight & Assurance',
        detail: 'Materiality governance, ethics controls, risk management, and investor-grade disclosures.'
      }
    ]
  },
  'decarbonisation-services': {
    accent: '#0f5c4d',
    accentSoft: 'rgba(15, 92, 77, 0.14)',
    glow: 'radial-gradient(circle, rgba(24, 148, 124, 0.28) 0%, transparent 70%)',
    eyebrow: '3D EMISSIONS DEPTH MODEL',
    title: 'Scope 1, 2 & 3 Reduction Architecture',
    subtitle: 'Explore each emissions boundary in 3D depth to see how measurement translates into abatement.',
    nodes: [
      {
        label: 'Scope 1 · Direct',
        metric: 'On-Site Fuel & Fleet',
        detail: 'Electrification, process heat optimisation, and refrigerant leak elimination.'
      },
      {
        label: 'Scope 2 · Purchased Energy',
        metric: 'Location & Market-Based',
        detail: 'Green tariffs, solar PPAs, and verified I-REC procurement strategies.'
      },
      {
        label: 'Scope 3 · Value Chain',
        metric: 'Upstream & Downstream',
        detail: 'Supplier hotspot mapping, low-carbon procurement, and logistics optimisation.'
      }
    ]
  },
  'esg-reporting': {
    accent: '#235937',
    accentSoft: 'rgba(35, 89, 55, 0.14)',
    glow: 'radial-gradient(circle, rgba(64, 148, 92, 0.26) 0%, transparent 70%)',
    eyebrow: 'GLOBAL DISCLOSURE MATRIX',
    title: 'One Data Core, Multi-Framework Output',
    subtitle: 'Select a reporting standard to inspect how Serven structures audit-ready disclosures.',
    nodes: [
      {
        label: 'SEBI BRSR',
        metric: 'India Listed & Value Chain',
        detail: 'Essential and leadership indicators aligned to the 9 NGRBC principles.'
      },
      {
        label: 'GRI & ISSB',
        metric: 'Global Investor Standards',
        detail: 'Double materiality and IFRS S1/S2 climate-financial risk integration.'
      },
      {
        label: 'CSRD & Assurance',
        metric: 'EU & Third-Party Ready',
        detail: 'Traceable evidence trails engineered for limited and reasonable assurance.'
      }
    ]
  },
  'circular-economy': {
    accent: '#0e6b5e',
    accentSoft: 'rgba(14, 107, 94, 0.14)',
    glow: 'radial-gradient(circle, rgba(22, 168, 147, 0.26) 0%, transparent 70%)',
    eyebrow: '3D CIRCULAR LOOP',
    title: 'Closing the Material Loop',
    subtitle: 'Interactive circularity stages transforming linear waste streams into regenerative value.',
    nodes: [
      {
        label: 'Design & Inputs',
        metric: 'Eco-Design & Recycled Feedstock',
        detail: 'Material substitution, modular product architecture, and packaging reduction.'
      },
      {
        label: 'Operations & Reuse',
        metric: 'By-Product Symbiosis',
        detail: 'Closed-loop process recovery, refurbishment, and industrial water/material reuse.'
      },
      {
        label: 'Recovery & EPR',
        metric: 'Verified Reverse Logistics',
        detail: 'Post-consumer take-back systems and traceable circularity certification.'
      }
    ]
  },
  'esg-for-smes': {
    accent: '#1e6e3e',
    accentSoft: 'rgba(30, 110, 62, 0.14)',
    glow: 'radial-gradient(circle, rgba(56, 173, 102, 0.26) 0%, transparent 70%)',
    eyebrow: 'SME GROWTH ACCELERATOR',
    title: 'Right-Sized ESG Without Overhead',
    subtitle: 'Step through how growing businesses turn practical ESG wins into commercial advantage.',
    nodes: [
      {
        label: '01 · Rapid Baseline',
        metric: '2-Week Diagnostic',
        detail: 'Focused energy, waste, and policy assessment without enterprise bloat.'
      },
      {
        label: '02 · Buyer Readiness',
        metric: 'Tender & OEM Compliance',
        detail: 'Meet global supply-chain questionnaires, EcoVadis, and BRSR partner asks.'
      },
      {
        label: '03 · Cost & Capital',
        metric: 'Efficiency & Green Credit',
        detail: 'Lower utility intensity and unlock preferential sustainability-linked financing.'
      }
    ]
  },
  'pathway-to-zero-waste': {
    accent: '#2c6638',
    accentSoft: 'rgba(44, 102, 56, 0.14)',
    glow: 'radial-gradient(circle, rgba(78, 158, 92, 0.26) 0%, transparent 70%)',
    eyebrow: 'ZERO-TO-LANDFILL PATHWAY',
    title: 'Diversion Hierarchy in Motion',
    subtitle: 'Inspect each diversion tier from source segregation to verified zero-waste certification.',
    nodes: [
      {
        label: 'Source Audit',
        metric: '100% Stream Mapping',
        detail: 'Granular characterisation of organic, recyclable, hazardous, and residual streams.'
      },
      {
        label: '90%+ Diversion',
        metric: 'Composting & Co-Processing',
        detail: 'High-recovery vendor matching, RDF pathways, and on-site organic treatment.'
      },
      {
        label: 'Zero-Waste Proof',
        metric: 'UL / TUV Audit Trail',
        detail: 'Manifest reconciliation and third-party verification readiness.'
      }
    ]
  },
  'water-positive-measures': {
    accent: '#0c6b78',
    accentSoft: 'rgba(12, 107, 120, 0.14)',
    glow: 'radial-gradient(circle, rgba(20, 162, 181, 0.28) 0%, transparent 70%)',
    eyebrow: '3D WATER STEWARDSHIP',
    title: 'Reduce · Reuse · Recharge',
    subtitle: 'Explore how facilities achieve net-positive water balance across operations and watersheds.',
    nodes: [
      {
        label: 'Reduce',
        metric: 'Process Metering & Audits',
        detail: 'Sub-metering, leak detection, and high-efficiency cooling/process retrofits.'
      },
      {
        label: 'Reuse',
        metric: 'ZLD & Greywater Loops',
        detail: 'ETP/STP tertiary polishing for landscaping, cooling towers, and wash-downs.'
      },
      {
        label: 'Recharge',
        metric: 'Watershed Restoration',
        detail: 'Rainwater harvesting, recharge wells, and community tank rejuvenation.'
      }
    ]
  },
  'other-advisory-services': {
    accent: '#234f63',
    accentSoft: 'rgba(35, 79, 99, 0.14)',
    glow: 'radial-gradient(circle, rgba(58, 123, 153, 0.25) 0%, transparent 70%)',
    eyebrow: 'SPECIALIZED ADVISORY',
    title: 'Bespoke ESG & Policy Capability',
    subtitle: 'Select a specialized engagement track tailored to executive boards and operational teams.',
    nodes: [
      {
        label: 'Board Workshops',
        metric: 'Executive Alignment',
        detail: 'Targeted leadership briefings on climate risk, regulation, and capital allocation.'
      },
      {
        label: 'Policy Architecture',
        metric: 'ISO & Global Standards',
        detail: 'Human rights, supplier code of conduct, and environmental management policies.'
      },
      {
        label: 'Assurance Prep',
        metric: 'Pre-Audit Readiness',
        detail: 'Mock verifications and control testing ahead of external ESG assurance.'
      }
    ]
  },
  'esg-for-supply-chain': {
    accent: '#6e3b1e',
    accentSoft: 'rgba(110, 59, 30, 0.13)',
    glow: 'radial-gradient(circle, rgba(168, 92, 48, 0.24) 0%, transparent 70%)',
    eyebrow: 'TIER-1 TO TIER-N NETWORK',
    title: 'Resilient Value-Chain Governance',
    subtitle: 'See how supplier onboarding, risk scoring, and capacity building work together.',
    nodes: [
      {
        label: 'Risk Screening',
        metric: 'Heat-Map Prioritisation',
        detail: 'Identify high-emission, water-stressed, and labour-sensitive supplier tiers.'
      },
      {
        label: 'Supplier Audits',
        metric: 'SA8000 & BRSR Core',
        detail: 'Structured self-assessments, on-site verifications, and corrective action plans.'
      },
      {
        label: 'Capacity Building',
        metric: 'Co-Decarbonisation',
        detail: 'Hands-on training so key vendors improve rather than get excluded.'
      }
    ]
  },
  'sustainable-financing': {
    accent: '#18593c',
    accentSoft: 'rgba(24, 89, 60, 0.14)',
    glow: 'radial-gradient(circle, rgba(39, 145, 97, 0.26) 0%, transparent 70%)',
    eyebrow: 'GREEN CAPITAL LINKAGE',
    title: 'Connecting ESG Performance to Capital',
    subtitle: 'Explore the instruments and KPIs lenders look for in sustainable finance.',
    nodes: [
      {
        label: 'Sustainability-Linked Loans',
        metric: 'KPI Margin Ratchets',
        detail: 'Design credible SPTs (Sustainability Performance Targets) that lower borrowing costs.'
      },
      {
        label: 'Green & Transition Bonds',
        metric: 'Use-of-Proceeds Governance',
        detail: 'ICMA-aligned frameworks, allocation tracking, and annual impact reporting.'
      },
      {
        label: 'ESG Due Diligence',
        metric: 'M&A & PE Readiness',
        detail: 'Identify hidden environmental liabilities and post-investment value creation levers.'
      }
    ]
  },
  'esg-impacts-through-csr': {
    accent: '#7a2e1d',
    accentSoft: 'rgba(122, 46, 29, 0.13)',
    glow: 'radial-gradient(circle, rgba(186, 76, 51, 0.24) 0%, transparent 70%)',
    eyebrow: 'CSR-TO-ESG IMPACT LENS',
    title: 'Measurable Social & Ecological Value',
    subtitle: 'Bridge statutory CSR spend with long-term ESG materiality and SROI.',
    nodes: [
      {
        label: 'Schedule VII Fit',
        metric: 'Strategic Alignment',
        detail: 'Match CSR initiatives to your core ESG material topics and local community needs.'
      },
      {
        label: 'NGO Due Diligence',
        metric: 'Milestone Governance',
        detail: 'Transparent partner vetting, fund utilisation tracking, and quarterly reviews.'
      },
      {
        label: 'Impact & SROI',
        metric: 'Board-Ready Reporting',
        detail: 'Quantify social return on investment for annual reports and BRSR Principle 8.'
      }
    ]
  },
  'epr-compliance': {
    accent: '#824614',
    accentSoft: 'rgba(130, 70, 20, 0.13)',
    glow: 'radial-gradient(circle, rgba(196, 110, 36, 0.24) 0%, transparent 70%)',
    eyebrow: 'EPR COMPLIANCE RADAR',
    title: 'Zero-Penalty CPCB & PRO Execution',
    subtitle: 'Select an EPR stream to see how Serven manages registration, credits, and annual returns.',
    nodes: [
      {
        label: 'Plastic & Packaging',
        metric: 'Cat I–IV Targets',
        detail: 'PIBO registration, recycling certificate procurement, and annual CPCB filing.'
      },
      {
        label: 'E-Waste & Battery',
        metric: 'Authorized Recyclers',
        detail: 'End-to-end channelisation, mass-balance reconciliation, and audit trails.'
      },
      {
        label: 'Risk Shield',
        metric: 'Environmental Compensation',
        detail: 'Proactive compliance calendars that prevent CPCB penalties and portal suspension.'
      }
    ]
  },
  'responsible-green-supply-chain': {
    accent: '#6b2416',
    accentSoft: 'rgba(107, 36, 22, 0.13)',
    glow: 'radial-gradient(circle, rgba(168, 60, 39, 0.24) 0%, transparent 70%)',
    eyebrow: '3D VALUE-CHAIN FORCE FIELD',
    title: 'Turning Supply-Chain Pressure Into Edge',
    subtitle: 'Inspect how regulation, buyer mandates, and resource resilience converge.',
    nodes: [
      {
        label: 'Regulatory Shift',
        metric: 'CBAM & BRSR Core',
        detail: 'Embedded carbon and value-chain disclosures are now mandatory market access rules.'
      },
      {
        label: 'Green Procurement',
        metric: 'Low-Carbon Sourcing',
        detail: 'Embed sustainability scoring directly into vendor selection and contract renewals.'
      },
      {
        label: 'Competitive Edge',
        metric: 'Preferred Supplier Status',
        detail: 'Win global OEM contracts with verified Scope 3 and responsible sourcing data.'
      }
    ]
  }
};

export default function ServiceShowcase3D({ service }: { service: ServiceItem }) {
  const theme = SERVICE_THEMES[service.id] ?? SERVICE_THEMES['sustainability-esg'];
  const [activeIndex, setActiveIndex] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 240,
    damping: 26
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 240,
    damping: 26
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeNode = theme.nodes[activeIndex] ?? theme.nodes[0];

  return (
    <section
      className="sv-3d-band"
      style={{ ['--sv-accent' as string]: theme.accent, ['--sv-accent-soft' as string]: theme.accentSoft }}
    >
      <div className="sv-3d-glow" style={{ background: theme.glow }} aria-hidden="true" />
      <div className="sv-fv-wide-container sv-3d-grid">
        {/* Left: Interactive 3D Perspective Orbital Stage (No Boxes) */}
        <div
          className="sv-3d-stage-wrap"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <motion.div
            className="sv-3d-stage"
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          >
            <motion.div
              className="sv-3d-ring sv-3d-ring--outer"
              animate={{ rotateZ: 360 }}
              transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
            />
            <motion.div
              className="sv-3d-ring sv-3d-ring--mid"
              animate={{ rotateZ: -360 }}
              transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
            />
            <div className="sv-3d-core" style={{ transform: 'translateZ(42px)' }}>
              <span className="sv-3d-core-num">{service.num}</span>
              <span className="sv-3d-core-label">{activeNode.label}</span>
            </div>

            {theme.nodes.map((node, i) => {
              const isSelected = i === activeIndex;
              return (
                <motion.button
                  key={node.label}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`sv-3d-orbit-pill sv-3d-orbit-pill--${i} ${isSelected ? 'is-active' : ''}`}
                  style={{ transform: 'translateZ(64px)' }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span>{node.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Right: Fluid Interactive Inspector */}
        <div className="sv-3d-copy">
          <div className="sv-deep-eyebrow" style={{ color: theme.accent }}>
            {theme.eyebrow}
          </div>
          <h3 className="sv-3d-heading">{theme.title}</h3>
          <p className="sv-3d-sub">{theme.subtitle}</p>

          <div className="sv-3d-tabs" role="tablist" aria-label={theme.title}>
            {theme.nodes.map((node, i) => {
              const isSelected = i === activeIndex;
              return (
                <button
                  key={node.label}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(i)}
                  className={`sv-3d-tab ${isSelected ? 'is-active' : ''}`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`sv-3d-pill-${service.id}`}
                      className="sv-3d-tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="sv-3d-tab-text">{node.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeNode.label}
              className="sv-3d-detail"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="sv-3d-metric">{activeNode.metric}</div>
              <p>{activeNode.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
