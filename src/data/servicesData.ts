import {
  Globe2,
  FlameKindling,
  FileBarChart2,
  Recycle,
  Building2,
  Leaf,
  Droplets,
  Compass,
  Truck,
  Landmark,
  HeartHandshake,
  ShieldCheck,
  Handshake
} from 'lucide-react';

export type CategoryKey = 'all' | 'strategy' | 'climate' | 'circularity' | 'supply-finance';

export interface ApproachItem {
  num?: string;
  title: string;
  desc: string;
}

export interface ScopeStat {
  scope: string;
  share: string;
  desc: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ServiceItem {
  id: string;
  num: string;
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  title: string;
  tagline?: string;
  image: string;
  shortDesc: string;
  introParagraphs: string[];
  definitions?: { label: string; text: string }[];
  approachLayout: 'grid' | 'steps' | 'rows' | 'timeline';
  approachItems: ApproachItem[];
  scopes?: ScopeStat[];
  servicesOffered?: ApproachItem[];
  frameworks: string[];
  icon: typeof Globe2;
  // Deep sections for CSR, EPR & Responsible Supply Chain
  nestedComparison?: {
    title: string;
    subtitle: string;
    outerTitle: string;
    outerText: string;
    innerTitle: string;
    innerText: string;
    sideText: string;
    callout: string;
  };
  forces?: { title: string; subtitle: string; items: ApproachItem[] };
  csrProjects?: {
    items: { title: string; desc: string; outcome: string }[];
    note: string;
  };
  sixStage?: { num: string; title: string; desc: string; deliverable: string }[];
  partners?: {
    items: { name: string; sector: string; desc: string; focus: string }[];
    screening: ApproachItem[];
  };
  trainingTracks?: { title: string; items: string[] }[];
  benefits?: ApproachItem[];
  faqs?: FaqItem[];
  ctaBanner?: {
    eyebrow?: string;
    title: string;
    desc: string;
    buttonLabel: string;
    contact?: { address: string; phone: string; email: string };
  };
  csrCompliance?: {
    heading: string;
    intro: string;
    pillars: { title: string; subtitle: string; bullets: string[] }[];
    gapTitle: string;
    gapParas: string[];
    allocationTitle: string;
    allocationBars: { label: string; pct: string; width: number; highlight?: boolean }[];
    allocationNote: string;
    cycleTitle: string;
    cycleSubtitle: string;
    cycleCards: { title: string; bullets: string[] }[];
    advantage: string;
  };
  eprDetail?: {
    legalTitle: string;
    legalText: string[];
    whyExists: string;
    evolution: { year: string; text: string }[];
    plasticRoles: { role: string; sub: string; bullets: string[] }[];
    packagingCats: { title: string; desc: string; examples: string }[];
    ewasteCats: { num: string; title: string; desc: string }[];
    obligated: ApproachItem[];
    otherStreams: string[];
    eprServices: ApproachItem[];
    engagementTracks: { title: string; steps: { num: string; title: string; desc: string }[] }[];
    whyChooseText: string[];
    whyChooseCards: ApproachItem[];
    whyChooseBanner: string;
    penalties: { tag: string; title: string; desc: string }[];
  };
  supplyChainDetail?: {
    extraForces: ApproachItem[];
    forcesQuote: string;
    journeySteps: { num: string; title: string; desc: string }[];
    journeyBanner: string;
    protocolSteps: { num: string; title: string; desc: string; receive: string }[];
    receivables: ApproachItem[];
    sectors: string[];
    relevanceBullets: string[];
    deliveryCards: ApproachItem[];
    connectedBanner: string;
    expectations: ApproachItem[];
  };
}

export const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: 'All Services' },
  { key: 'strategy', label: 'Strategy & Reporting' },
  { key: 'climate', label: 'Climate & Water' },
  { key: 'circularity', label: 'Circularity & EPR' },
  { key: 'supply-finance', label: 'Supply Chain & Finance' }
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'sustainability-esg',
    num: '01',
    category: 'strategy',
    categoryLabel: 'Strategy & Reporting',
    title: 'Sustainability and ESG',
    image: '/svc-team.jpg',
    shortDesc:
      'Set environmental, social, and governance priorities for your business aligned with global standards and measurable outcomes.',
    introParagraphs: [
      'Sustainability is no longer optional — it’s a core driver of business resilience, investor confidence, and long-term value creation.',
      'At Serven Services, we help organisations integrate sustainability and ESG (Environmental, Social, and Governance) principles into strategy, operations, and reporting — ensuring measurable impact and competitive advantage.'
    ],
    approachLayout: 'grid',
    approachItems: [
      {
        title: 'Strategy & Planning',
        desc: 'Developing a clear sustainability vision, governance structure, and actionable roadmap.'
      },
      {
        title: 'Stakeholder Engagement',
        desc: 'Identifying and engaging key internal and external stakeholders to align sustainability priorities.'
      },
      {
        title: 'Materiality Assessment',
        desc: 'Conducting comprehensive assessments to determine environmental, social, and governance impacts.'
      },
      {
        title: 'Key Material Topics & Objective Setting',
        desc: 'Defining focus areas and setting measurable ESG objectives and performance targets to guide strategy and decision-making.'
      },
      {
        title: 'GAP Analysis',
        desc: 'Assessing current ESG performance against global frameworks and best practices to identify areas for improvement and risk mitigation.'
      },
      {
        title: 'Sustainability Benchmarking',
        desc: 'Comparing performance with industry peers to identify leadership opportunities and align with sectoral sustainability trends.'
      },
      {
        title: 'ESG Data & KPIs',
        desc: 'Designing systems to collect, manage, and report ESG data through clear Key Performance Indicators that drive accountability and transparency.'
      },
      {
        title: 'Carbon Emission Reduction & Net Zero Strategies',
        desc: 'Developing science-based decarbonisation pathways, energy transition plans, and offset strategies to achieve net-zero emissions.'
      },
      {
        title: 'Strengthening Social & Governance Factors',
        desc: 'Building inclusive policies, responsible sourcing frameworks, and ethical governance practices to enhance trust, diversity, and compliance.'
      }
    ],
    frameworks: ['GRI', 'SASB', 'CSRD', 'UN SDGs'],
    icon: Globe2
  },
  {
    id: 'decarbonisation-services',
    num: '02',
    category: 'climate',
    categoryLabel: 'Climate & Water',
    title: 'Decarbonisation Services',
    image: '/svc-solar.jpg',
    shortDesc:
      'Measure Scope 1, 2, and 3 greenhouse gas emissions and build science-aligned pathways toward Net-Zero.',
    introParagraphs: [
      'Transitioning to low-carbon operations requires accurate emissions measurement, credible targets, and practical abatement pathways.'
    ],
    definitions: [
      {
        label: 'DECARBONISATION',
        text: 'Refers to reducing greenhouse gas emissions across operations, energy use, supply chains, and products. The goal is to transition from high-carbon activities to cleaner, low-carbon and renewable alternatives.'
      },
      {
        label: 'NET-ZERO',
        text: 'Means that any remaining emissions are balanced by removals — through renewable energy adoption, carbon offsets, or natural carbon sinks such as forests.'
      }
    ],
    approachLayout: 'steps',
    approachItems: [
      {
        num: '01',
        title: 'Baseline & Target Year',
        desc: 'Define the year for establishing realistic and achievable emission reduction targets.'
      },
      {
        num: '02',
        title: 'GHG Accounting & Validation',
        desc: 'Collect, measure, and validate emission data with rigorous quality control procedures as per GHG Accounting Standards.'
      },
      {
        num: '03',
        title: 'Customised Net-Zero Strategy',
        desc: 'Develop customised decarbonisation strategies that guide your journey to Net-Zero.'
      }
    ],
    scopes: [
      {
        scope: 'Scope 1 Emissions',
        share: '10 – 20%',
        desc: 'Measurement of greenhouse gas emissions from sources directly owned or controlled by your organization.'
      },
      {
        scope: 'Scope 2 Emissions',
        share: '10 – 20%',
        desc: 'Assessment of emissions generated from purchased electricity, steam, heat, and cooling sourced from external providers.'
      },
      {
        scope: 'Scope 3 Emissions',
        share: '70 – 80%',
        desc: "Measuring all other indirect emissions that occur in the company's value chain, both upstream and downstream."
      }
    ],
    frameworks: ['GHG Protocol', 'SBTi', 'ISO 14064'],
    icon: FlameKindling
  },
  {
    id: 'esg-reporting',
    num: '03',
    category: 'strategy',
    categoryLabel: 'Strategy & Reporting',
    title: 'ESG Reporting',
    image: '/story-mountain.jpg',
    shortDesc:
      'Communicate your sustainability performance clearly and consistently with assurance-ready disclosures.',
    introParagraphs: [
      'Comprehensive ESG disclosures and reporting conforming to international sustainability reporting standards: GRI & BRSR as per mandatory requirements.'
    ],
    approachLayout: 'rows',
    approachItems: [
      {
        title: 'Compliance & Framework Alignment',
        desc: 'We ensure your disclosures align with GRI, BRSR, and other recognised sustainability standards, meeting both mandatory and voluntary reporting requirements.'
      },
      {
        title: 'Data Structuring & Validation',
        desc: 'Our experts help collect, organise, and validate ESG data to ensure accuracy, completeness, and traceability across all reporting metrics.'
      },
      {
        title: 'Stakeholder Materiality Integration',
        desc: 'We incorporate insights from materiality assessments and stakeholder engagement to ensure the report reflects issues most relevant to your business and stakeholders.'
      },
      {
        title: 'Report Design & Development',
        desc: 'We create visually appealing, easy-to-navigate sustainability reports with clear storytelling, impactful visuals, and data driven insights that highlight your ESG progress and commitments.'
      },
      {
        title: 'Assurance & Continuous Improvement',
        desc: 'We guide organisations through third-party assurance processes and annual report enhancement — ensuring continuous alignment with evolving disclosure standards and market expectations.'
      }
    ],
    frameworks: ['BRSR', 'GRI', 'ISSB / IFRS S1-S2'],
    icon: FileBarChart2
  },
  {
    id: 'circular-economy',
    num: '04',
    category: 'circularity',
    categoryLabel: 'Circularity & EPR',
    title: 'Circular Economy',
    image: '/svc-circular.jpg',
    shortDesc:
      'Reduce waste by keeping products and materials in use longer, redesigning material flows to recover operational value.',
    introParagraphs: [
      'We help organisations move from linear take-make-dispose models toward regenerative, closed-loop material systems that create measurable operational value.'
    ],
    approachLayout: 'timeline',
    approachItems: [
      {
        num: '01',
        title: 'Assess Material Flows and Waste',
        desc: 'We begin by analysing material inputs, outputs, and waste streams across operations and supply chains to identify opportunities for reduction, recovery, and circular redesign.'
      },
      {
        num: '02',
        title: 'Redesign Products and Processes',
        desc: 'We support organisations in rethinking product design and manufacturing processes to use fewer virgin materials, improve durability, and enable easier repair, reuse, and recyclability.'
      },
      {
        num: '03',
        title: 'Establish Internal Reuse and Recycling Loops',
        desc: 'We suggest concrete pathways for redesigning the existing systems to recover, repurpose, and reintegrate materials within operations — turning waste into valuable inputs and closing resource loops.'
      },
      {
        num: '04',
        title: 'Foster Partnerships and Stakeholder Engagement',
        desc: 'We collaborate with suppliers, customers, recyclers, and technology partners to create ecosystem-based circular solutions that scale impact beyond organisational boundaries.'
      },
      {
        num: '05',
        title: 'Educate Employees and Promote Circular Practices',
        desc: 'We conduct workshops and training programs to build awareness, encourage behavioural change, and integrate circular thinking into everyday operations.'
      },
      {
        num: '06',
        title: 'Measure Progress and Communicate Outcomes',
        desc: 'We develop KPIs and reporting frameworks to track circular performance, measure impact, and communicate progress transparently to stakeholders.'
      }
    ],
    frameworks: ['Ellen MacArthur', 'ISO 59000', 'LCA'],
    icon: Recycle
  },
  {
    id: 'esg-for-smes',
    num: '05',
    category: 'strategy',
    categoryLabel: 'Strategy & Reporting',
    title: 'ESG for SMEs',
    image: '/svc-sme.jpg',
    shortDesc:
      'Practical, right-sized sustainability priorities built for the budget, pace, and realities of growing businesses.',
    introParagraphs: [
      'Environmental, Social, and Governance (ESG) principles form the foundation of responsible and resilient business growth.',
      "For Small and Medium Enterprises (SMEs), embracing ESG is no longer optional — it's a strategic enabler that enhances efficiency, credibility, and long-term sustainability.",
      'Our ESG for SME framework is a compact, practical model that covers all essential aspects of ESG implementation.',
      'Designed specifically for SMEs, it helps organisations integrate sustainability into their business processes with clarity and measurable outcomes.'
    ],
    approachLayout: 'steps',
    approachItems: [
      {
        num: '01',
        title: 'ESG Readiness Assessment',
        desc: 'Evaluate current practices and identify key impact areas for better ESG outcomes.'
      },
      {
        num: '02',
        title: 'Strategy Development',
        desc: 'Create a practical ESG roadmap aligned with your business goals and industry standards.'
      },
      {
        num: '03',
        title: 'Implementation Support',
        desc: 'Guiding policy integration, stakeholder engagement, and performance tracking effectively.'
      },
      {
        num: '04',
        title: 'Reporting & Disclosure',
        desc: 'Assist with ESG metrics, communication, and compliance standards for stakeholders.'
      }
    ],
    servicesOffered: [
      {
        title: 'ESG Readiness and Gap Assessment',
        desc: 'Assess your business practices, resource efficiency, and compliance levels to identify strengths, weaknesses, and opportunities for improvement.'
      },
      {
        title: 'ESG Strategy Development and Roadmap',
        desc: 'Co-create a tailored ESG strategy aligned with business objectives, industry requirements, and stakeholder expectations for measurable sustainable growth.'
      },
      {
        title: 'Materiality Assessment',
        desc: 'Identify and prioritize ESG issues that matter most to your business and stakeholders for strategic decision-making.'
      },
      {
        title: 'Carbon and Resource Management',
        desc: 'Measure, manage, and reduce carbon footprint and resource consumption with energy audits and decarbonization plans.'
      },
      {
        title: 'ESG Data Management and Reporting Tools',
        desc: 'Use easy-to-use digital tools to measure, monitor, and report ESG metrics according to recognized frameworks.'
      },
      {
        title: 'Capacity Building and ESG Training',
        desc: 'Targeted workshops and training sessions to empower employees and management to understand sustainability objectives.'
      }
    ],
    frameworks: ['VSME', 'EcoVadis Prep', 'BRSR Lite'],
    icon: Building2
  },
  {
    id: 'pathway-to-zero-waste',
    num: '06',
    category: 'circularity',
    categoryLabel: 'Circularity & EPR',
    title: 'Pathway to Zero Waste',
    image: '/svc-zerowaste.jpg',
    shortDesc:
      'Evaluate waste across production, packaging, logistics, and end-of-life to build closed-loop prevention and recovery plans.',
    introParagraphs: [
      'Waste is one of the most visible indicators of inefficiency in any business operation — and a critical lever for sustainability transformation. Moving toward Zero Waste is not only an environmental commitment but also a pathway to operational excellence, cost savings, and circular value creation.',
      'At Serven Services, we enable organisations to design and implement a Pathway to Zero Waste. Our approach goes beyond simple waste management. We focus on preventing waste at the source, optimizing resource utilization, and embedding circular economy principles that turn waste into opportunity.'
    ],
    approachLayout: 'grid',
    approachItems: [
      {
        title: 'Waste Source Assessment',
        desc: 'We conduct detailed evaluations to identify sources and types of waste generated across production, packaging, logistics, and end-of-life stages. This assessment helps uncover inefficiencies, resource leakages, and potential opportunities for material recovery.'
      },
      {
        title: 'Waste Reduction, Reuse, and Recycling Strategies',
        desc: 'We design tailored strategies for minimizing waste generation and maximizing material recovery. Our experts help you implement closed-loop systems that promote reuse and recycling — turning waste streams into valuable resources.'
      }
    ],
    frameworks: ['TRUE Zero Waste', 'ISO 14001', 'CPCB'],
    icon: Leaf
  },
  {
    id: 'water-positive-measures',
    num: '07',
    category: 'climate',
    categoryLabel: 'Climate & Water',
    title: 'Water Positive Measures',
    image: '/esg-dew.jpg',
    shortDesc:
      'Assess water risks across operations and supply chains, and implement reuse, recycling, and replenishment.',
    introParagraphs: [
      'Water is vital to both business and ecosystems. Achieving water positivity means going beyond conservation — actively replenishing and restoring water resources so your organisation gives back more than it consumes.',
      'At Serven Services, we help organisations implement Water Positive Measures that enhance operational efficiency, reduce water risks, and create shared value for communities and the environment.'
    ],
    approachLayout: 'steps',
    approachItems: [
      {
        num: '01',
        title: 'Water Source & Risk Assessment',
        desc: 'Comprehensive mapping of water use and risks across operations and supply chains, identifying key areas for reduction, reuse, and replenishment.'
      },
      {
        num: '02',
        title: 'Efficiency & Demand Reduction',
        desc: 'Process optimisation, leak detection, and water-efficient systems to minimise withdrawals and lower operating costs, and wetland restoration to offset water use and strengthen local resilience.'
      },
      {
        num: '03',
        title: 'Reuse, Recycling & Treatment',
        desc: 'Design and implementation of on-site systems for greywater reuse, industrial recycling, and fit-for-purpose treatment to conserve freshwater.'
      },
      {
        num: '04',
        title: 'Replenish & Restore',
        desc: 'Catchment-level initiatives such as groundwater recharge, rainwater harvesting, and wetland restoration to offset water use and strengthen local resilience.'
      },
      {
        num: '05',
        title: 'Nature-Based Solutions',
        desc: 'Use of green infrastructure and reforestation to improve infiltration, enhance water quality, and provide biodiversity and climate co-benefits.'
      },
      {
        num: '06',
        title: 'Stakeholder Engagement',
        desc: 'Collaboration with communities, authorities, and NGOs to drive collective water stewardship and equitable access.'
      },
      {
        num: '07',
        title: 'Digital Monitoring & Controls',
        desc: 'Smart metering and real-time monitoring systems for accurate measurement, leak detection, and performance tracking.'
      },
      {
        num: '08',
        title: 'Measurement & Reporting',
        desc: 'Verification and disclosure of progress using recognised frameworks such as AWS, CDP, and CSRD for credible water positive claims.'
      },
      {
        num: '09',
        title: 'Financing & Business Case Development',
        desc: 'Structuring investments and partnerships to make water projects financially viable and aligned with sustainability goals.'
      },
      {
        num: '10',
        title: 'Capacity Building & Policy Alignment',
        desc: 'Training teams and suppliers, and embedding water stewardship into corporate policies and procurement practices.'
      }
    ],
    frameworks: ['AWS Standard', 'CDP Water', 'CSRD', 'WRI Aqueduct'],
    icon: Droplets
  },
  {
    id: 'other-advisory-services',
    num: '08',
    category: 'climate',
    categoryLabel: 'Climate & Water',
    title: 'Other Advisory Services',
    image: '/svc-advisory.jpg',
    shortDesc:
      'Specialised support for energy efficiency optimisation, renewable energy transition, carbon markets, and ESG software.',
    introParagraphs: [
      'Our ESG consulting company offers comprehensive advisory and implementation support to organizations committed to embedding ESG principles, particularly in the domains of renewable energy, energy efficiency, ESG data, and technology adoption.'
    ],
    approachLayout: 'grid',
    approachItems: [
      {
        title: 'Energy Efficiency Optimisation',
        desc: 'We identify and source proven technologies, equipment, methodologies, and tools for improving energy efficiency and cost optimisations.'
      },
      {
        title: 'Renewable Energy and Clean Energy Advisory',
        desc: 'We provide end-to-end guidance on adopting renewable energy solutions such as solar, wind, and clean energy tailored to your operational needs. This includes feasibility analysis, technology selection, vendor identification, and roadmap creation for transitioning toward clean energy.'
      },
      {
        title: 'Financing Advisory for Sustainability Initiatives',
        desc: 'We support companies in identifying funding sources including green bonds, grants, and ESG-linked loans. Our services encompass proposal preparation, cost-benefit analysis, and investment readiness to leverage financial incentives for sustainability projects.'
      },
      {
        title: 'Carbon Market and Offset Integration',
        desc: 'Guide clients in navigating carbon markets, including purchasing or selling carbon credits and offsets to achieve net-zero goals. Develop strategies for integrating carbon sustainability finance portfolios into broader frameworks, ensuring high-quality, verified offsets.'
      },
      {
        title: 'ESG Data Management and Software Implementation',
        desc: 'Guidance on selecting cost-effective ESG software and data management tools that automate data capture, analysis, and reporting. We evaluate vendors to match technology with business scale and sector needs, ensuring seamless integration with existing systems.'
      },
      {
        title: 'Technology Collaboration and System Integration',
        desc: 'Facilitating partnerships with technology providers and integrating disparate sustainability systems to create unified reporting and management platforms. This improves data accuracy, decision-making speed, and stakeholder transparency.'
      }
    ],
    frameworks: ['I-REC', 'Verra / Gold Standard', 'ISO 50001'],
    icon: Compass
  },
  {
    id: 'esg-for-supply-chain',
    num: '09',
    category: 'supply-finance',
    categoryLabel: 'Supply Chain & Finance',
    title: 'ESG for Supply Chain',
    image: '/footer-landscape.jpg',
    shortDesc:
      'Identify environmental, social, and governance risks across your supplier network and strengthen Scope 3 transparency.',
    introParagraphs: [
      "Supply chains are the backbone of every business — and increasingly, the source of most environmental and social impact. Building sustainable, ethical, and transparent supply chains is no longer a compliance task; it's a strategic business imperative.",
      'Supply Chain ESG assessments are mandated by major enterprises as part of Scope 3 carbon emission measurement and responsible procurement practices. Supply chain emissions alone contribute 70–75% of total enterprise emissions, making these assessments essential.',
      'We promote voluntary ESG assessment for supply chain enterprises ahead of mandatory requirements, offering advantages like cost efficiency, value creation, and timely legal compliance.'
    ],
    approachLayout: 'grid',
    approachItems: [
      {
        title: 'Supply Chain ESG Assessment',
        desc: 'Evaluate environmental, social, and governance risks across your supplier network and identify priority focus areas.'
      },
      {
        title: 'Responsible Sourcing Frameworks',
        desc: 'Design and embed policies, codes of conduct, and due diligence systems aligned with global ESG standards.'
      },
      {
        title: 'Supplier Engagement & Capacity Building',
        desc: 'Enable suppliers to understand expectations, improve performance, and adopt sustainable practices through structured engagement programs.'
      },
      {
        title: 'ESG Data & Reporting',
        desc: 'Develop systems for supplier ESG data collection, analysis, and disclosure in line with recognized frameworks such as BRSR, GRI, etc.'
      }
    ],
    servicesOffered: [
      {
        title: 'ESG Readiness & Gap Assessment',
        desc: "Assess current operational practices, compliance levels, and environmental and social impacts to identify key improvement areas aligned with industry standards."
      },
      {
        title: 'Supplier ESG Strategy & Roadmap',
        desc: "Develop a tailored ESG plan suited to your company's size and industry, focusing on achievable goals that balance profitability with sustainability."
      },
      {
        title: 'Policy Formulation & Documentation',
        desc: 'Create essential ESG policies — including environmental management, worker welfare, ethical sourcing, waste reduction, and DEI practices.'
      },
      {
        title: 'ESG Data Management & Reporting Tools',
        desc: 'Implement easy-to-use templates and digital systems to track emissions, waste, resource usage, and labor practices for transparent reporting.'
      },
      {
        title: 'Capacity Building & Workforce Training',
        desc: 'Conduct workshops and training programs to build ESG literacy among employees and management for adoption across all levels.'
      },
      {
        title: 'Supplier Certification & Client Alignment',
        desc: 'Assist in achieving third-party ESG certifications and aligning supplier profiles with client sustainability requirements, improving visibility in procurement networks.'
      },
      {
        title: 'Continuous Monitoring & Performance Review',
        desc: 'Track performance, conduct periodic audits, and implement improvement plans for ongoing compliance and measurable results.'
      },
      {
        title: 'ESG Branding & Communication Support',
        desc: 'Help suppliers showcase their sustainability journey through ESG reports, client presentations, and marketing communication — strengthening brand perception.'
      }
    ],
    frameworks: ['ISO 20400', 'Scope 3 Cat 1', 'BRSR', 'GRI'],
    icon: Truck
  },
  {
    id: 'sustainable-financing',
    num: '10',
    category: 'supply-finance',
    categoryLabel: 'Supply Chain & Finance',
    title: 'Sustainable Financing',
    image: '/svc-finance.jpg',
    shortDesc:
      'Prepare ESG data and Detailed Project Reports to unlock green bonds, sustainability-linked loans, and climate capital.',
    introParagraphs: [
      'Sustainable financing integrates environmental, social, and governance (ESG) factors into financial decision-making to support long-term economic growth while minimizing negative impacts on society and the environment.',
      'It channels capital toward initiatives that promote climate resilience, resource efficiency, and social equity—aligned with global frameworks such as the UN Sustainable Development Goals (SDGs) and the Paris Agreement.',
      'Unlike traditional finance focused on short-term returns, sustainable finance prioritizes risk-adjusted outcomes that balance profitability with measurable environmental and social impact.'
    ],
    approachLayout: 'steps',
    approachItems: [
      { num: '01', title: 'Framework Alignment', desc: 'Align green bonds and sustainability-linked loans with ICMA and LMA principles.' },
      { num: '02', title: 'SPT & KPI Calibration', desc: 'Design material, ambitious Sustainability Performance Targets for lenders.' },
      { num: '03', title: 'Detailed Project Reports', desc: 'Prepare technical and financial DPRs for clean-tech and efficiency capex.' },
      { num: '04', title: 'SPO & Lender Readiness', desc: 'Support Second-Party Opinion reviews and ongoing covenant reporting.' }
    ],
    servicesOffered: [
      {
        title: 'Green & Sustainability-Linked Financing',
        desc: 'Structuring green bonds, sustainability-linked loans, and social bonds while identifying optimal funding institutions. We support financing for eligible projects such as renewable energy, clean technology, and affordable housing.'
      },
      {
        title: 'Carbon Market & Offset Integration',
        desc: 'Advisory support for navigating carbon markets, including buying and selling verified carbon credits. We help integrate carbon finance into sustainability strategies to support net-zero goals.'
      }
    ],
    frameworks: ['ICMA', 'LMA SLLP', 'UN SDGs', 'Paris Agreement'],
    icon: Landmark
  },
  {
    id: 'esg-impacts-through-csr',
    num: '11',
    category: 'strategy',
    categoryLabel: 'Strategy & Reporting',
    title: 'ESG Impacts through CSR',
    tagline: 'CSR that meets the law and changes something on the ground.',
    image: '/svc-csr.jpg',
    shortDesc:
      'Connect corporate social responsibility initiatives to measurable, SDG-aligned community and environmental outcomes.',
    introParagraphs: [
      'We help companies design their CSR policy, choose high-impact environmental and social projects, execute them through vetted non-profit partners, and report results with verifiable evidence. No in-house CSR team needed.',
      'Under Section 135 of the Companies Act, 2013, companies crossing legal thresholds must spend on CSR, constitute a board committee, adopt a policy, and disclose results.'
    ],
    approachLayout: 'rows',
    approachItems: [
      { title: 'CSR-to-ESG Alignment', desc: 'Map CSR capital to high-priority UN SDGs and local community needs.' },
      { title: 'Partner Due Diligence', desc: 'Evaluate implementing NGOs, project budgets, and governance controls.' },
      { title: 'Impact & SROI Measurement', desc: 'Quantify social return on investment and ecological restoration metrics.' },
      { title: 'CSR & BRSR Reporting', desc: 'Document outcomes cleanly for board oversight and statutory disclosures.' }
    ],
    csrProjects: {
      items: [
        {
          title: 'Water Body Restoration',
          desc: 'Desilting, bund strengthening, catchment treatment and community water governance for lakes, ponds and tanks.',
          outcome: 'Litres of storage added, groundwater recharge levels'
        },
        {
          title: 'Carbon Sequestration',
          desc: 'Native-species afforestation, agroforestry, mangrove or wetland restoration with multi-year survival monitoring.',
          outcome: 'Trees surviving (%), tonnes CO₂e sequestered'
        },
        {
          title: 'Watershed And Soil Health',
          desc: 'Check dams, contour work and soil bio-engineering for agricultural communities.',
          outcome: 'Hectares under improved irrigation, yield gains'
        },
        {
          title: 'Biodiversity And Habitat',
          desc: 'Miyawaki-style urban forests, pollinator habitats and native wildlife corridors.',
          outcome: 'Native species count, square metres restored'
        },
        {
          title: 'Clean Energy And Waste',
          desc: 'Solar power for community institutions, clean cooking, decentralised waste segregation and recycling.',
          outcome: 'kWh solar generated, tonnes waste diverted'
        }
      ],
      note: 'While we specialize in high-impact environmental projects, we also fully design and manage projects in education, healthcare, skilling, and livelihoods based on client policy preferences.'
    },
    csrCompliance: {
      heading: 'CSR is a compliance duty before it is a good deed',
      intro:
        'Under Section 135 of the Companies Act, 2013, companies crossing legal thresholds must spend on CSR, constitute a board committee, adopt a policy, and disclose results.',
      pillars: [
        {
          title: 'Who must comply',
          subtitle: 'Companies meeting any of these criteria in the preceding financial year:',
          bullets: ['Net worth of ₹500 crore or more', 'Turnover of ₹1,000 crore or more', 'Net profit of ₹5 crore or more']
        },
        {
          title: 'What must be spent',
          subtitle: 'Statutory minimum allocation requirement:',
          bullets: [
            'At least 2% of average net profit of the preceding three financial years, deployed exclusively on activities listed in Schedule VII.'
          ]
        },
        {
          title: 'What must be shown',
          subtitle: 'Mandatory statutory filings and governance proof:',
          bullets: [
            'Board-approved CSR Policy and Annual Action Plan',
            'Board Report disclosures and Form CSR-2 filing',
            'Independent Impact Assessment (where applicable)'
          ]
        }
      ],
      gapTitle: 'Bridging the Environmental CSR Funding Gap',
      gapParas: [
        'While corporate spending heavily concentrates on traditional education and healthcare due to immediate metrics, less than 7% of overall national CSR capital is directed toward environmental sustainability and climate action.',
        'This gap creates an extraordinary opportunity for forward-thinking corporations. By deploying CSR funds into verifiable environmental initiatives, companies satisfy statutory Section 135 requirements while simultaneously advancing Scope 3 decarbonization, water positivity, and BRSR disclosures.'
      ],
      allocationTitle: 'National CSR Fund Allocation (distribution across Schedule VII heads in India):',
      allocationBars: [
        { label: 'Education & Skilling', pct: '38%', width: 88 },
        { label: 'Healthcare & Health', pct: '30%', width: 70 },
        { label: 'Heritage & Others', pct: '15%', width: 38 },
        { label: 'Rural Development', pct: '10%', width: 26 },
        { label: 'Environment & Sustainability', pct: '~7%', width: 18, highlight: true }
      ],
      allocationNote: 'National CSR fund allocation across Schedule VII heads in India.',
      cycleTitle: 'One advisory partner for the full CSR Cycle',
      cycleSubtitle: 'From the first policy draft to the final impact report, we handle governance, execution and verification.',
      cycleCards: [
        {
          title: 'CSR Compliance And Policy',
          bullets: [
            'Applicability check and budget computation',
            'CSR policy drafting with defined focus areas',
            'Committee setup, charters and meeting templates',
            'Annual action plan and board report disclosures',
            'Unspent CSR and ongoing-project compliance'
          ]
        },
        {
          title: 'Project Identification And Design',
          bullets: [
            'Needs mapping around plants, sites and communities',
            'Screening against Schedule VII and focus areas',
            'Project design with budget, timeline and outcomes',
            'Environment-first project pipeline development'
          ]
        },
        {
          title: 'Partner Network And Execution',
          bullets: [
            'Tie-ups with credible non-profit implementing agencies',
            'Rigorous due diligence: CSR-1, 12A/80G, track record',
            'MoUs with deliverables, milestones and fund release terms',
            'End-to-end project management until closure'
          ]
        },
        {
          title: 'Monitoring, Impact And Reporting',
          bullets: [
            'Baseline surveys and a results framework per project',
            'Field visits, utilisation checks and progress dashboards',
            'Independent impact assessment where required',
            'Annual CSR report and stakeholder-ready case studies'
          ]
        },
        {
          title: 'Engagement And Capacity Building',
          bullets: [
            'Executive and board workshops on CSR law and strategy',
            'Training for CSR committee members and teams',
            'Employee volunteering and community engagement',
            'Site visits connecting teams with project outcomes'
          ]
        },
        {
          title: 'ESG Alignment',
          bullets: [
            'Link CSR projects to corporate ESG goals',
            'Map outcomes to the UN Sustainable Development Goals',
            'Support BRSR inputs on CSR spend',
            'Science-based impact verification for disclosures'
          ]
        }
      ],
      advantage:
        'The Serven advantage: We design socio-environmental projects that combine ecological restoration with rural community livelihoods, ensuring your Board receives rigorous impact data (liters of water recharged, tonnes of CO₂e sequestered) alongside statutory compliance.'
    },
    sixStage: [
      {
        num: '1',
        title: 'Assess Legal Standing & Baseline',
        desc: 'Review legal applicability, past CSR spend, key stakeholders, operating geography and ESG priorities.',
        deliverable: 'CSR Readiness Note and Budget'
      },
      {
        num: '2',
        title: 'Set the Governance Framework',
        desc: 'Draft the CSR policy, focus areas, governance structure and annual action plan for Committee and Board approval.',
        deliverable: 'Board-Ready Policy and Action Plan'
      },
      {
        num: '3',
        title: 'Identify and Design Projects',
        desc: 'Shortlist projects with a scoring model: legal fit, community need, outcome metrics, durability and cost-efficiency.',
        deliverable: 'Project Proposals and Budgets'
      },
      {
        num: '4',
        title: 'Select Partners and Contracting',
        desc: 'Match projects with vetted non-profit partners, run due diligence, sign MoUs and manage milestone disbursements.',
        deliverable: 'Due Diligence Reports and MoUs'
      },
      {
        num: '5',
        title: 'Monitor and Measure Field Progress',
        desc: 'Track outputs through site visits and financial audit checks, and measure outcomes against baseline data.',
        deliverable: 'Progress and Utilisation Reports'
      },
      {
        num: '6',
        title: 'Report, Disclose & Scale',
        desc: 'Prepare statutory disclosures, the annual CSR report and case studies, then review each year to improve.',
        deliverable: 'Compliance Filings and Case Studies'
      }
    ],
    partners: {
      items: [
        {
          name: 'Swastha',
          sector: 'Education & Youth Development',
          desc: 'Swastha is a non-profit organization dedicated to advancing educational access, digital literacy hubs, school infrastructure enhancement, and foundational learning programs for under-served communities.',
          focus: 'STEM labs, digital classrooms, skill hubs'
        },
        {
          name: 'Exnora International',
          sector: 'Environment and Waste Management',
          desc: 'Exnora is a pioneering environmental movement focusing on civic eco-restoration, decentralized zero-waste campus management, lake and pond rejuvenation, and community-driven environmental protection.',
          focus: 'Zero-waste systems, lake rejuvenation, civic ecology'
        },
        {
          name: 'India Vetiver Foundation',
          sector: 'Agriculture and Bio-Engineering',
          desc: 'India Vetiver Foundation supports farmers and institutions in building sustainable ecosystems around Vetiver farming — utilizing bio-engineering for slope stabilization, riverbank erosion control, wastewater phytoremediation, and handicraft livelihoods.',
          focus: 'Bio-engineering, soil protection, farmer livelihoods'
        }
      ],
      screening: [
        {
          title: 'Legal Standing',
          desc: 'Valid MCA CSR-1 registration, 12A/80G status, clean statutory tax filings and legal incorporation.'
        },
        {
          title: 'Proven Track Record',
          desc: 'Demonstrated past performance, verifiable references, and established field presence in project geographies.'
        },
        {
          title: 'Financial Health',
          desc: 'Audited accounts, robust internal board oversight, transparent fund-use discipline, and financial controls.'
        },
        {
          title: 'Reporting Quality',
          desc: 'Willingness to share raw data, geo-tagged field photos, milestone tracking, and third-party audit access.'
        }
      ]
    },
    trainingTracks: [
      {
        title: 'Executive Track – For Leaders & Boards',
        items: [
          'Duties of Directors and CSR Committee obligations under Section 135',
          'Strategic alignment of CSR investments with broader corporate ESG goals',
          'Reading third-party impact reports and evaluating project durability'
        ]
      },
      {
        title: 'Workforce Track – For Managers & Employees',
        items: [
          'Project monitoring, documentation standards and reporting basics',
          'Structured employee volunteering days: afforestation, lake cleanups, school visits',
          'Workshops on sustainability, circular economy and community stewardship'
        ]
      }
    ],
    benefits: [
      {
        title: 'Confident Compliance',
        desc: 'Policy, spend, disclosures, and Form CSR-2 filings handled strictly to current requirements, eliminating legal exposure and penalties.'
      },
      {
        title: 'Impact You Can Prove',
        desc: 'Baselines, key performance indicators, and independent verification turn spend into audited, board-ready outcomes.'
      },
      {
        title: 'Optimal Budget Efficiency',
        desc: 'Projects selected for maximum outcome per rupee, with funds disbursed strictly against verified field milestones.'
      },
      {
        title: 'Stronger ESG Narrative',
        desc: 'Environmental projects feed directly into BRSR disclosures, decarbonization goals, and investor communications.'
      },
      {
        title: 'Zero Internal Overhead',
        desc: 'One accountable advisory partner replaces the need to build a costly in-house CSR department and NGO network.'
      },
      {
        title: 'Engaged Stakeholders',
        desc: 'Employees and board members understand, participate in, and take authentic pride in corporate community investments.'
      }
    ],
    faqs: [
      {
        q: 'Our CSR budget is small. Is advisory worth it?',
        a: 'Yes. Smaller budgets benefit most from careful project selection and a reliable partner to avoid misallocation. We offer scoped advisory engagements, from a one-time policy and action plan setup to complete project monitoring.'
      },
      {
        q: 'Do you implement projects yourselves?',
        a: 'No. Projects are executed on the ground by qualified non-profit partners (such as Swastha, Exnora, and India Vetiver Foundation). Serven Services acts as your independent advisory, selecting, contracting, monitoring, and auditing the work to ensure full compliance and reporting integrity.'
      },
      {
        q: 'Can you help with unspent CSR funds?',
        a: 'Yes. We review the status of ongoing and unspent CSR amounts, ensuring structured transfer into designated Schedule VII funds or ongoing multi-year project accounts in strict accordance with legal timelines.'
      },
      {
        q: 'Is impact assessment mandatory for our projects?',
        a: 'Impact assessments are legally mandatory for companies with an average CSR obligation of ₹10 crore or more, and for projects with budgets of ₹1 crore or more. We confirm whether it applies to you and recommend simple outcome measurement even where not legally required.'
      },
      {
        q: 'Can CSR projects count toward our ESG reporting?',
        a: 'Yes. We structure project indicators and measurement frameworks so that environmental and social outcomes directly feed your corporate BRSR (Business Responsibility and Sustainability Reporting) and ESG disclosures.'
      }
    ],
    ctaBanner: {
      eyebrow: 'GET STARTED TODAY',
      title: 'Start with a CSR Readiness Review',
      desc: 'Schedule a short consultation to confirm your legal obligations, evaluate your current position, and outline a tailored CSR action plan for the year ahead.',
      buttonLabel: 'Book a readiness review',
      contact: {
        address: 'Serven Services Pvt Ltd, S23, 3rd floor, Vatika, Prestige Polygon, Anna Salai, Nandanam, Chennai, TN 600035',
        phone: '+91 98840 43036',
        email: 'reach@servenservices.com'
      }
    },
    frameworks: ['Schedule VII', 'UN SDGs', 'SROI', 'BRSR'],
    icon: HeartHandshake
  },
  {
    id: 'epr-compliance',
    num: '12',
    category: 'circularity',
    categoryLabel: 'Circularity & EPR',
    title: 'Extended Producer Responsibility (EPR) Compliance',
    tagline: 'Extended Producer Responsibility: your trusted partner',
    image: '/svc-epr.jpg',
    shortDesc:
      'Organise product and packaging data, recycling partnerships, and regulatory filings for Extended Producer Responsibility.',
    introParagraphs: [
      'Extended Producer Responsibility (EPR) makes manufacturers, importers and brand owners accountable for the full lifecycle of what they put on the market, especially take-back, recycling and disposal once a consumer is done with it. The cost and effort of managing waste shifts back to the businesses that create it, not municipalities and the environment.',
      'EPR is not limited to one industry. It spans plastic packaging, e-waste and battery waste, each under its own rules. You can approach Serven Services for e-waste and battery waste guidance as well as our plastic packaging expertise.'
    ],
    approachLayout: 'steps',
    approachItems: [
      { num: '01', title: 'SKU & Packaging Baseline', desc: 'Compile polymer-wise and material-wise packaging weights across SKUs.' },
      { num: '02', title: 'Portal Registration & Filings', desc: 'Manage CPCB/SPCB portal registrations, quarterly returns, and annual filings.' },
      { num: '03', title: 'EPR Credit Verification', desc: 'Source and audit EPR certificates from authorised recyclers and PROs.' },
      { num: '04', title: 'Packaging Optimisation', desc: 'Reduce compliance liability through recycled-content and lightweight design.' }
    ],
    eprDetail: {
      legalTitle: 'The legal foundation',
      legalText: [
        'Every one of these rules flows from one umbrella law: the Environment (Protection) Act, 1986. Sections 6, 8 and 25 empower the Central Government to frame rules for hazardous substances and environmental protection.',
        'Under that authority, MoEFCC has notified the plastic, e-waste and battery EPR rules separately. Different waste streams, one parent law.'
      ],
      whyExists:
        'Why EPR exists. It applies the Polluter Pays Principle: whoever places a product on the market answers for it after use. The wider goal is a circular economy that keeps materials in use longer, eases pressure on landfills, and brings the informal recycling sector under oversight, safety standards and fair pay.',
      evolution: [
        { year: '2011–12', text: "E-Waste (Management & Handling) Rules notified, India's first EPR obligations, for electronics." },
        { year: '2016', text: 'Plastic Waste Management Rules notified, bringing plastic packaging under EPR for the first time.' },
        { year: '2022', text: 'Major expansion: plastic EPR restructured under Schedule II with the PIBO/SIMP framework, E-Waste Rules 2022 replaced the 2016 rules, and Battery Waste Rules arrived. All moved to a central CPCB portal.' },
        { year: 'Today', text: 'Fully operational. Registration, target filing and EPR certificate trading all run digitally on CPCB portals.' }
      ],
      plasticRoles: [
        {
          role: 'SIMP',
          sub: 'Raw material side',
          bullets: [
            'Seller of plastic (raw material)',
            'Importer of plastic (raw material)',
            'Manufacturer of plastic (raw material)',
            'Producer (micro/small)'
          ]
        },
        {
          role: 'PIBO',
          sub: 'Finished-goods side',
          bullets: ['Producer (medium/large)', 'Importer (finished material)', 'Brand Owner']
        },
        {
          role: 'PWP',
          sub: 'End-of-life side',
          bullets: ['Plastic Waste Processors', 'Registered recyclers', 'Must register with both SPCB/PCC and the CPCB portal']
        }
      ],
      packagingCats: [
        {
          title: 'Category I: Rigid',
          desc: 'Sub-divided by capacity and highly recyclable. Containers over 0.9 L/kg carry a reuse mandate.',
          examples: 'Bottles, caps, drums, containers'
        },
        {
          title: 'Category II: Flexible',
          desc: 'Single-layer or multilayer using the same polymer type.',
          examples: 'Pouches, sachets, shrink wrap, carry bags'
        },
        {
          title: 'Category III: Multilayered (MLP)',
          desc: 'Plastic combined with a non-plastic layer. Hardest to recycle, with the highest EC exposure.',
          examples: 'Tetra-pack style milk and juice cartons'
        },
        {
          title: 'Category IV: Compostable',
          desc: 'Exempt from the 120-micron rule, but must meet IS/ISO 17088:2021 with an industrial-composting label.',
          examples: 'Compostable carry bags and commodities'
        }
      ],
      ewasteCats: [
        { num: '1', title: 'IT and telecommunication equipment', desc: 'Computers, laptops, printers, phones, networking gear.' },
        { num: '2', title: 'Consumer electrical, electronics and photovoltaic panels', desc: 'TVs, refrigerators, ACs, washing machines, solar panels.' },
        { num: '3', title: 'Large and small electrical and electronic equipment', desc: 'Bigger appliances alongside smaller household electronics.' },
        { num: '4', title: 'Electrical and electronic tools', desc: 'Power tools and equipment, excluding large stationary industrial tools.' },
        { num: '5', title: 'Toys, leisure and sports equipment', desc: 'Electronic toys, gaming consoles, sports gear with electronic parts.' },
        { num: '6', title: 'Medical devices', desc: 'Diagnostic and treatment equipment, excluding implanted or infected products.' },
        { num: '7', title: 'Laboratory instruments', desc: 'Testing and measurement equipment used in laboratories.' }
      ],
      obligated: [
        { title: 'Manufacturers', desc: 'Entities that manufacture EEE, whether for their own brand or on behalf of others.' },
        { title: 'Producers', desc: 'Manufacturers, importers or brand owners who place EEE on the market and carry the core EPR obligation.' },
        { title: 'Refurbishers', desc: 'Entities that recondition used EEE for further use, registering on the portal and meeting applicable standards.' },
        { title: 'Recyclers', desc: 'Registered entities that process e-waste to recover materials and help producers meet recycling targets.' }
      ],
      otherStreams: ['Battery waste', 'Waste tyres', 'Used oil', 'End-of-life vehicles', 'Non-ferrous metal scrap'],
      eprServices: [
        { title: 'Training', desc: 'Building awareness and practical skills for effective plastic waste segregation and management.' },
        { title: 'Registration', desc: 'Assisting businesses in obtaining the registrations required under the PWM Rules.' },
        { title: 'Compliance advisory', desc: 'Expert guidance to ensure ongoing compliance with EPR and plastic waste regulations.' },
        { title: 'Renewal, filing and portal management', desc: 'Handling timely renewals, regulatory filings, and online portal submissions.' },
        { title: 'Documentation and reporting', desc: 'Preparing and maintaining all required compliance documents, records, and statutory reports.' },
        { title: 'Data mapping and risk assessment', desc: 'Analysing plastic waste data to identify compliance risks before they become penalties.' },
        { title: 'Credit offsetting', desc: 'Helping clients procure the EPR credits needed to meet their recycling and end-of-life obligations.' }
      ],
      engagementTracks: [
        {
          title: 'New / Unregistered Organisations',
          steps: [
            { num: '1', title: 'Analyse and categorise', desc: "Analyse the organisation's requirements and determine which EPR category – SIMP, PIBO or PWP – it falls under." },
            { num: '2', title: 'Registration', desc: 'Handle the complete EPR registration process.' },
            { num: '3', title: 'Establish obligation', desc: 'Once registered, establish the exact obligation that must be fulfilled.' },
            { num: '4', title: 'Procure EPR credits', desc: 'Procure the required EPR credits to meet that obligation.' },
            { num: '5', title: 'Parallel support', desc: 'Train employees and manage all filing, renewal, and portal activities.' },
            { num: '6', title: 'Data mapping and risk assessment', desc: 'Data mapping and risk assessment throughout the engagement.' }
          ]
        },
        {
          title: 'Already Registered Organisations',
          steps: [
            { num: '1', title: 'Credit offsetting', desc: 'We procure the EPR credits needed for your existing obligations.' },
            { num: '2', title: 'Ongoing support', desc: 'Renewals, filings and portal management, handled continuously.' },
            { num: '3', title: 'Documentation and reporting', desc: 'Records and annual data reporting.' },
            { num: '4', title: 'Data mapping and risk assessment', desc: 'Across the engagement.' }
          ]
        }
      ],
      whyChooseText: [
        'EPR compliance in India has become more complex than most organisations expected. What began as a regulatory requirement is now a data-heavy, scrutiny-driven obligation.',
        'Most businesses experience it as fragmented. Advisory sits in one place, data collection in another, credit procurement is handled separately, and portal filings are done under pressure. The result is incomplete records, classification errors, and unnecessary exposure to notices and penalties.',
        'At Serven Services, we take a different approach. We combine hands-on regulatory execution with our expertise in circular economy and ESG. This allows us to move beyond one-time filings and help organisations build compliance systems that are accurate, auditable, and aligned with their longer-term sustainability goals.'
      ],
      whyChooseCards: [
        { title: 'Risk-first thinking', desc: 'We find compliance exposure early and structure the engagement to reduce it.' },
        { title: 'Data discipline', desc: 'Quantities, classifications and credits are validated so every declaration is defensible.' },
        { title: 'Execution depth', desc: 'Support goes beyond advice. We stay involved through registration, filings, credit planning, and ongoing portal management.' }
      ],
      whyChooseBanner:
        'We measure success not by the number of filings completed, but by the strength of the compliance system we help you build — one that can withstand CPCB scrutiny and adapt as the rules evolve.',
      penalties: [
        { tag: 'Financial', title: 'Reporting Penalties', desc: 'Fines for late filing, incorrect information, or falsified data on the CPCB portal.' },
        { tag: 'Operational', title: 'Registration Sanctions', desc: 'Your EPR registration can be suspended or cancelled outright — halting your ability to legally operate.' },
        { tag: 'Legal', title: 'Legal Penalties', desc: 'Unpaid fines can mean imprisonment of up to 3 years and/or double the original fine, under the Environment (Protection) Act, 1986.' },
        { tag: 'Reputational', title: 'Reputation Risk', desc: 'Public shaming, adverse press coverage, and loss of customer and partner trust.' }
      ]
    },
    ctaBanner: {
      title: 'Need help understanding your EPR obligations?',
      desc: 'Get a custom proposal. Let us guide you.',
      buttonLabel: 'Chat with our team'
    },
    frameworks: ['PWM Rules', 'E-Waste EPR', 'Battery EPR', 'CPCB Portal'],
    icon: ShieldCheck
  },
  {
    id: 'responsible-green-supply-chain',
    num: '13',
    category: 'supply-finance',
    categoryLabel: 'Supply Chain & Finance',
    title: 'Responsible & Green Supply Chain',
    tagline: 'Buy better. Source responsibly. Build a supply chain your buyers can trust.',
    image: '/svc-greensupply.jpg',
    shortDesc:
      'Embed environmental stewardship, green procurement standards, and EcoVadis readiness into everyday purchasing.',
    introParagraphs: [
      'Serven Services helps manufacturers move from ad-hoc, compliance-only purchasing to a structured, measurable Responsible & Green Procurement programme, and stays with you from the first assessment to day-to-day implementation.'
    ],
    approachLayout: 'rows',
    approachItems: [
      { title: 'Green Procurement Policy', desc: 'Embed environmental and social criteria into vendor selection and RFPs.' },
      { title: 'EcoVadis Readiness & Uplift', desc: 'Close documentation and performance gaps to elevate EcoVadis ratings.' },
      { title: 'Low-Carbon Logistics Switching', desc: 'Optimise freight modes, packaging density, and EV/clean fleet transitions.' },
      { title: 'Responsible Sourcing Audits', desc: 'Prepare procurement teams for customer and third-party ESG audits.' }
    ],
    nestedComparison: {
      title: 'Two terms, often confused. One is wider than the other.',
      subtitle: 'Procurement decisions shape your costs, your risks and your reputation. Here is how we think about them.',
      outerTitle: 'Responsible Sourcing',
      outerText:
        'Builds social, environmental, ethical and governance considerations into purchasing and supply-chain decisions, alongside cost, quality and delivery. It covers how suppliers treat workers, manage the environment and conduct business, and how you choose, monitor and support them.',
      innerTitle: 'Green Sourcing',
      innerText:
        'The environmental part. It looks at what you buy and how it is made, moved and packed: carbon, energy, water, waste, packaging, hazardous materials and circularity.',
      sideText:
        'Green Sourcing is an important part of Responsible Sourcing, but Responsible Sourcing is wider. A programme that looks only at the environment can still leave serious labour, ethics and governance gaps in your supply chain.',
      callout:
        'If a buyer, auditor or regulator asked tomorrow how responsibly you make sourcing decisions, could you answer with evidence?'
    },
    forces: {
      title: 'Responsible procurement is moving from "nice to have" to "expected"',
      subtitle: 'Whatever your sector or size, five forces are pushing procurement practice forward.',
      items: [
        {
          title: 'Regulatory Momentum',
          desc: 'Expectations on environmental performance, labour practice and sustainability disclosure are rising in India and your export markets. Documented, systematic practice keeps you ahead.'
        },
        {
          title: 'Buyer And Export Pressure',
          desc: 'Buyers increasingly ask suppliers for codes of conduct, audit readiness and evidence. Responding well protects current business and opens new doors.'
        },
        {
          title: 'Cost And Operational Resilience',
          desc: 'Better-informed sourcing exposes energy, water, material and packaging inefficiencies, and reduces dependence on fragile single-point suppliers.'
        }
      ]
    },
    supplyChainDetail: {
      extraForces: [
        {
          title: 'Risk Reduction',
          desc: "A supplier's labour, safety, environmental or ethics failure becomes your problem. Structured due diligence catches issues before they become disruption or headlines."
        },
        {
          title: 'Talent, Community And Capital',
          desc: 'Employees, communities, lenders and investors notice how companies behave. Credible practice supports your reputation and access to talent and funding.'
        }
      ],
      forcesQuote: 'The question is no longer whether to act, but how to do it in a way that is practical for your business.',
      journeySteps: [
        { num: '1', title: 'Assessment And Baseline', desc: 'We establish where your procurement and supplier practices stand today.' },
        { num: '2', title: 'Gap Analysis', desc: 'We compare practice with recognised frameworks and pinpoint what is missing or at risk.' },
        { num: '3', title: 'Roadmap And Solutions', desc: 'We turn gaps into a sequenced plan your teams can realistically deliver.' },
        { num: '4', title: 'Training', desc: 'We equip procurement, operations and sustainability teams to run the programme themselves.' },
        { num: '5', title: 'Implementation Support', desc: 'We work alongside you as it goes live, and help you measure, review and improve.' }
      ],
      journeyBanner: 'One partner. One continuous engagement. No hand-off gap between advice and action.',
      protocolSteps: [
        { num: '1', title: 'Scope and align', desc: 'We agree objectives, boundaries and stakeholders.', receive: 'A shared scope and engagement plan' },
        { num: '2', title: 'Baseline self-assessment', desc: 'Your teams complete structured tools covering policy, practice and supplier management.', receive: 'A clear picture of your starting point' },
        { num: '3', title: 'Site and supplier diagnostics', desc: 'We review facilities, processes and key supplier relationships.', receive: 'Evidence-based findings, not assumptions' },
        { num: '4', title: 'Materiality and risk mapping', desc: 'We identify the social, environmental and ethical issues that matter most in your supply chain.', receive: 'A prioritised view of risk and opportunity' },
        { num: '5', title: 'Gap analysis and KPI framework', desc: 'We compare practice with global and Indian expectations and define how progress will be measured.', receive: 'A gap register and a KPI set' },
        { num: '6', title: 'Roadmap and solutions', desc: 'We design the policy, supplier requirements and practical measures to close priority gaps.', receive: 'A 12 to 24 month roadmap with recommended solutions' },
        { num: '7', title: 'Train, implement and improve', desc: 'We build capability, support rollout and set up review cycles.', receive: 'Trained teams, working processes and a governance rhythm' }
      ],
      receivables: [
        { title: 'Self-assessment tools', desc: 'Structured questionnaires to benchmark current practice.' },
        { title: 'Site diagnostics', desc: 'On-the-ground review of facilities and processes.' },
        { title: 'Materiality mapping', desc: 'A clear view of which sourcing issues matter most to your business.' },
        { title: 'KPI framework', desc: 'Measurable indicators to track progress and show results to buyers.' },
        { title: 'Supplier Code of Conduct', desc: 'A clear, fair statement of what you expect from suppliers.' },
        { title: '12 to 24 month roadmap', desc: 'A sequenced plan with priorities, owners and milestones.' },
        { title: 'Logistics and technology recommendations', desc: 'Practical options to lower emissions, waste and cost in how goods move and are tracked.' },
        { title: 'Training modules', desc: 'Role-based learning for procurement, operations, sustainability and leadership.' },
        { title: 'Governance set-up', desc: 'Roles, review cycles and reporting so the programme sustains itself.' }
      ],
      sectors: ['Textile and apparel', 'Pharmaceutical', 'Chemical', 'Engineering', 'Food and beverage', 'Other industrial sectors'],
      relevanceBullets: [
        'Buy on cost, quality and delivery alone, or handle responsible sourcing ad hoc',
        'Meet compliance requirements but have no systematic way of going further',
        'Are asked by buyers or auditors for evidence you cannot yet provide quickly',
        'Want a measurable, buyer-ready Responsible & Green Procurement programme, not a one-off exercise'
      ],
      deliveryCards: [
        { title: 'Practical And Scalable', desc: 'ESG and supply-chain solutions that work for Indian manufacturers, including small and mid-sized businesses, not frameworks only large enterprises can sustain.' },
        { title: 'End-To-End Delivery', desc: 'We do more than advise. We stay through training and implementation, so progress shows up in your operations, not only in a report.' },
        { title: 'Global Frameworks, Indian Reality', desc: 'We ground our work in international standards and translate them into what Indian regulations, buyers and shop-floor conditions actually require.' },
        { title: 'Measurable Outcomes, Built-In Capability', desc: 'We define clear KPIs from the start and train your people, so the programme belongs to your team, not to us.' }
      ],
      connectedBanner: 'Connected expertise. This service draws on our work in Sustainability and ESG, Decarbonisation, Circular Economy and Supply Chain ESG assessments, so you get joined-up support rather than isolated advice.',
      expectations: [
        { title: 'A clear policy foundation', desc: 'For responsible and green procurement.' },
        { title: 'Prioritised gaps', desc: 'Identified across your sourcing and supplier practices.' },
        { title: 'Measurable KPI movement', desc: 'Progress you can track and report.' },
        { title: 'Supplier alignment', desc: 'Through a shared code of conduct and clear expectations.' },
        { title: 'Audit and certification readiness', desc: 'Prepared for buyer audits and certifications.' },
        { title: 'Stronger governance and capability', desc: 'So you keep improving after the engagement.' }
      ]
    },
    ctaBanner: {
      title: 'Ready to look honestly at how you source?',
      desc: 'Are your current practices really enough for what your buyers, regulators and your own people now expect? A discovery conversation is a relaxed, no-pressure first step.',
      buttonLabel: 'Request a Discovery Conversation'
    },
    frameworks: [
      'ISO 20400',
      'OECD Due Diligence Guidance',
      'UN Guiding Principles',
      'Responsible Business Alliance (RBA)',
      'Indian labour & environmental law',
      'CII GreenCo / GreenPro'
    ],
    icon: Handshake
  }
];
