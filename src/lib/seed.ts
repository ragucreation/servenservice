import { prisma } from "./prisma";
import { hashPassword } from "./auth";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeedIfEmpty().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

export async function resetAndReseedDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.notificationLog.deleteMany(),
    prisma.task.deleteMany(),
    prisma.complianceEvent.deleteMany(),
    prisma.proposalInvoice.deleteMany(),
    prisma.project.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.contact.deleteMany(),
    prisma.company.deleteMany(),
    prisma.contentVersion.deleteMany(),
    prisma.mediaAsset.deleteMany(),
    prisma.formOption.deleteMany(),
    prisma.announcement.deleteMany(),
    prisma.clientLogo.deleteMany(),
    prisma.faqItem.deleteMany(),
    prisma.blogPost.deleteMany(),
    prisma.teamMember.deleteMany(),
    prisma.service.deleteMany(),
    prisma.cmsPage.deleteMany(),
    prisma.siteSetting.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  seedPromise = null;
  await ensureSeeded();
}

async function runSeedIfEmpty() {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;

  // 1. Single Admin User (Serven CRM System)
  const admin = await prisma.user.create({
    data: {
      name: "Serven",
      email: "admin@serven.com",
      passwordHash: hashPassword("admin@serven123"),
      role: "admin",
      title: "Serven CRM Administrator",
    },
  });

  // 2. Site Settings (Permanent Serven Services Profile)
  await prisma.siteSetting.create({
    data: {
      id: "default",
      companyName: "Serven Services",
      legalName: "Serven Services Private Limited",
      industry: "Business Consulting Ã¢â€ â€™ ESG & Sustainability",
      foundedYear: "2024",
      companyType: "Privately held Ã‚Â· 2Ã¢â‚¬â€œ10 employees",
      tagline: "ESG and sustainability consulting for responsible business growth.",
      aboutSummary:
        "Serven Services is a Chennai-based ESG and sustainability consultancy helping businesses integrate environmental, social, and governance priorities into strategy and operations. With a particular focus on small and medium enterprises, the company supports practical sustainability adoption through advisory, capacity building, supply-chain assessments, energy-efficiency guidance, and sustainable finance.",
      websiteUrl: "https://servenservices.com",
      address:
        "S23, 3rd Floor, Vatika, Prestige Polygon, Anna Salai, Nandanam, Chennai, Tamil Nadu, India Ã¢â‚¬â€œ 600035",
      registeredAddress:
        "50, Santhanammal Nagar, 3rd Street Extension, Gowrivakkam, Rajakilpakkam, Kanchipuram, Tamil Nadu Ã¢â‚¬â€œ 600073",
      cin: "U70200TN2024PTC167422",
      gstin: "33ABMCS7179N1ZG",
      dpiit: "DIPP227944",
      phone: "+91 98840 43036",
      email: "reach@servenservices.com",
      whatsapp: "+919884043036",
      linkedinUrl: "https://in.linkedin.com/company/serven-services-pvt-ltd",
      twitterUrl: "",
      youtubeUrl: "",
      turnstileSiteKey: "",
    },
  });

  // 3. Form Options (Startup / SME / Large enterprise for org_size; Supply Chain ESG moved to esg_interest)
  await prisma.formOption.createMany({
    data: [
      {
        group: "org_size",
        value: "startup",
        label: "Startup",
        description: "Early-stage teams building foundational ESG metrics",
        order: 1,
        active: true,
      },
      {
        group: "org_size",
        value: "sme",
        label: "SME",
        description: "Small and medium enterprises adopting practical sustainability",
        order: 2,
        active: true,
      },
      {
        group: "org_size",
        value: "large_enterprise",
        label: "Large enterprise",
        description: "Listed or multinational entities under BRSR/CSRD mandates",
        order: 3,
        active: true,
      },
      {
        group: "esg_interest",
        value: "exec_meeting",
        label: "Consultation / Schedule a meeting",
        description: "Executive briefing with Founder Director / Advisory Lead",
        order: 1,
        active: true,
      },
      {
        group: "esg_interest",
        value: "training",
        label: "Training / Awareness program",
        description: "Capacity building and ESG workshops",
        order: 2,
        active: true,
      },
      {
        group: "esg_interest",
        value: "partner",
        label: "Partnership",
        description: "CSR, circularity, renewable energy, or NGO partnership",
        order: 3,
        active: true,
      },
      {
        group: "esg_interest",
        value: "supply_chain_esg",
        label: "Supply Chain ESG",
        description: "Supplier sustainability assessments & responsible procurement",
        order: 4,
        active: true,
      },
      {
        group: "esg_interest",
        value: "more_info",
        label: "Information",
        description: "Service brochures, framework guides, and case studies",
        order: 5,
        active: true,
      },
    ],
  });

  // 4. CMS Pages (All 8 Public Site Pages)
  const pagesData = [
    {
      slug: "home",
      title: "Home",
      seoTitle: "Serven Services | ESG & Sustainability Consulting",
      seoDescription:
        "Serven exists to help organisations move beyond compliance and towards decisions that reduce carbon, strengthen resilience, and make environmental responsibility part of the way business is done.",
      heroHeadline: "We Believe Sustainability Should Be Lived, Measured and Acted Upon.",
      heroSubheadline:
        "Serven exists to help organisations move beyond compliance and towards decisions that reduce carbon, strengthen resilience and make environmental responsibility part of the way business is done.",
      heroCtaText: "Our Story",
      heroCtaLink: "/about",
      body: JSON.stringify({
        quote: "Do your bit, sustainability matters.",
        pillars: ["Environmental", "Social", "Governance"],
      }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "about",
      title: "About Us",
      seoTitle: "About Us | Serven Services",
      seoDescription:
        "Founded in 2024 in Chennai, Serven Services helps organisations bridge the gap between ESG intention and practical operational action.",
      heroHeadline: "From intention to action.",
      heroSubheadline:
        "Different scale. Different levers. A shared reason to act.",
      heroCtaText: "Explore our services",
      heroCtaLink: "/services",
      body: JSON.stringify({
        location: "Chennai, Tamil Nadu, India",
        focus: "Practical ESG integration for enterprises and SMEs",
      }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "about-esg",
      title: "About ESG",
      seoTitle: "About ESG | Serven Services",
      seoDescription:
        "Understand Environmental, Social, and Governance (ESG) factors, BRSR, GRI, and practical sustainability adoption.",
      heroHeadline: "Do your bit. Sustainability matters.",
      heroSubheadline:
        "We help organisations make environmental, social, and governance (ESG) principles part of their strategy.",
      heroCtaText: "Contact our team",
      heroCtaLink: "/contact",
      body: JSON.stringify({
        factors: ["Environmental", "Social", "Governance"],
      }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "services",
      title: "Services",
      seoTitle: "Services | Serven Services",
      seoDescription:
        "13 integrated ESG and sustainability practices connecting carbon reduction, compliance, circularity, supply chains, and sustainable finance.",
      heroHeadline: "Where Strategy, Sustainability, and Innovation Come Together",
      heroSubheadline:
        "13 integrated practices connecting carbon reduction, compliance, circularity, supply chains, and sustainable finance.",
      heroCtaText: "Start a project",
      heroCtaLink: "/contact",
      body: JSON.stringify({ totalPractices: 13 }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "team",
      title: "Team",
      seoTitle: "Team | Serven Services",
      seoDescription:
        "Meet the leadership and sustainability practitioners behind Serven Services Private Limited.",
      heroHeadline: "The team behind Serven",
      heroSubheadline:
        "Practitioner-led ESG advisory backed by 33+ years of financial, assurance, and sustainability experience.",
      heroCtaText: "Connect with us",
      heroCtaLink: "/contact",
      body: JSON.stringify({ founder: "R. Sridhar Rengaraja, FCA" }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "blog",
      title: "Blog",
      seoTitle: "Blog & Insights | Serven Services",
      seoDescription:
        "Research, practical guidance, and insights on carbon accounting, Scope 2 emissions, and ESG reporting.",
      heroHeadline: "Resources and insights",
      heroSubheadline:
        "Practical perspectives on climate data, GHG Protocol dual reporting, and enterprise sustainability.",
      heroCtaText: "Read insights",
      heroCtaLink: "/blog",
      body: JSON.stringify({}),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "faq",
      title: "FAQ",
      seoTitle: "FAQ | Serven Services",
      seoDescription:
        "Answers on ESG strategy, SME readiness, Scope 2 emissions, and global reporting frameworks.",
      heroHeadline: "Frequently asked questions",
      heroSubheadline:
        "Clear answers on ESG strategy, SME readiness, Scope 2 emissions, and global reporting frameworks.",
      heroCtaText: "Ask a question",
      heroCtaLink: "/contact",
      body: JSON.stringify({}),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
    {
      slug: "contact",
      title: "Contact",
      seoTitle: "Contact Us | Serven Services",
      seoDescription:
        "Got any questions about ESG strategy, sustainability reporting, or decarbonisation? Reach out to our advisory team.",
      heroHeadline: "Contact our team",
      heroSubheadline:
        "Got any questions about ESG strategy, sustainability reporting, or decarbonisation? Reach out to our advisory team and start your transition.",
      heroCtaText: "Submit Inquiry",
      heroCtaLink: "/contact",
      body: JSON.stringify({ responseSla: "< 24 Hours" }),
      status: "published",
      publishedAt: new Date(),
      updatedById: admin.id,
    },
  ];

  for (const page of pagesData) {
    const created = await prisma.cmsPage.create({ data: page });
    await prisma.contentVersion.create({
      data: {
        entityType: "CmsPage",
        entityId: created.id,
        versionNumber: 1,
        snapshot: JSON.stringify(created),
        note: "Initial published version",
        createdById: admin.id,
      },
    });
  }

  // 5. All 13 Serven Services Categories
  const servicesList = [
    {
      slug: "sustainability-and-esg",
      title: "Sustainability & ESG",
      icon: "Compass",
      shortText: "Strategy, materiality assessments, gap analysis, and KPIs",
      longText:
        "Comprehensive ESG strategy, double materiality assessments, baseline gap analysis, and measurable KPI design aligned with business priorities.",
      order: 1,
    },
    {
      slug: "decarbonisation",
      title: "Decarbonisation",
      icon: "Cloud",
      shortText: "Emissions measurement and reduction planning",
      longText:
        "Scope 1, 2, and 3 GHG emissions measurement, energy-efficiency guidance, and practical net-zero reduction roadmaps.",
      order: 2,
    },
    {
      slug: "esg-reporting",
      title: "ESG reporting",
      icon: "FileCheck2",
      shortText: "Sustainability disclosures and report preparation",
      longText:
        "End-to-end sustainability disclosures and report preparation aligned with BRSR, GRI, and global ESG reporting frameworks.",
      order: 3,
    },
    {
      slug: "circular-economy",
      title: "Circular economy",
      icon: "RefreshCw",
      shortText: "Resource recovery, reuse, and circular practices",
      longText:
        "Resource recovery, reuse, and circular economy practices that reduce raw-material intensity and operational waste.",
      order: 4,
    },
    {
      slug: "esg-for-smes",
      title: "ESG for SMEs",
      icon: "Target",
      shortText: "Practical sustainability adoption for smaller businesses",
      longText:
        "Tailored ESG readiness and capacity building designed specifically for small and medium enterprises.",
      order: 5,
    },
    {
      slug: "pathway-to-zero-waste",
      title: "Pathway to zero waste",
      icon: "Trees",
      shortText: "Waste reduction and management",
      longText:
        "Structured waste audits, diversion planning, and zero-waste-to-landfill implementation roadmaps.",
      order: 6,
    },
    {
      slug: "water-positive-measures",
      title: "Water-positive measures",
      icon: "Leaf",
      shortText: "Water stewardship",
      longText:
        "Site-level water accounting, conservation engineering, and water-positive stewardship programs.",
      order: 7,
    },
    {
      slug: "esg-for-supply-chains",
      title: "ESG for supply chains",
      icon: "Link2",
      shortText: "Supplier sustainability assessments",
      longText:
        "Tier-1 and Tier-2 supplier ESG assessments, readiness scorecards, and value-chain engagement.",
      order: 8,
    },
    {
      slug: "sustainable-financing",
      title: "Sustainable financing",
      icon: "Landmark",
      shortText: "Finance advisory for sustainability projects",
      longText:
        "Sustainable finance advisory, green project structuring, and ESG-linked credit readiness.",
      order: 9,
    },
    {
      slug: "esg-impacts-through-csr",
      title: "ESG impacts through CSR",
      icon: "Users",
      shortText: "CSR advisory and impact measurement",
      longText:
        "Designing high-impact CSR programs and measuring verifiable social and environmental outcomes.",
      order: 10,
    },
    {
      slug: "other-advisory-services",
      title: "Other advisory services",
      icon: "Database",
      shortText: "Related specialist support",
      longText:
        "Specialist advisory spanning audit, taxation, project finance, ERP, and governance controls.",
      order: 11,
    },
    {
      slug: "epr-compliance",
      title: "EPR compliance",
      icon: "ShieldAlert",
      shortText: "Registration, filings, documentation, and credit support",
      longText:
        "Extended Producer Responsibility (EPR) registration, periodic filings, documentation, and credit management.",
      order: 12,
    },
    {
      slug: "responsible-green-supply-chain",
      title: "Responsible & green supply chain",
      icon: "Scale",
      shortText: "Responsible procurement and implementation support",
      longText:
        "Responsible procurement policies, green supplier onboarding, and implementation support.",
      order: 13,
    },
  ];

  for (const svc of servicesList) {
    const created = await prisma.service.create({
      data: {
        ...svc,
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
    });
    await prisma.contentVersion.create({
      data: {
        entityType: "Service",
        entityId: created.id,
        versionNumber: 1,
        snapshot: JSON.stringify(created),
        note: "Initial service publish",
        createdById: admin.id,
      },
    });
  }

  // 6. Leadership & Team Contacts (Serven Services)
  await prisma.teamMember.createMany({
    data: [
      {
        name: "R. Sridhar Rengaraja, FCA",
        roleTitle: "Founder Director Ã¢â‚¬â€ Leadership & Specialist Advisory",
        bio: "Chartered Accountant with 33+ years of experience across audit, taxation, project finance, ERP, and banking implementation. Website-reported founder qualifications: FCA & DISA (ICAI), Certified Lead Verifier (ISO 14064), GRI Certified, BRSR Certification (SRSBÃ¢â‚¬â€œICAI), Advanced Net-Zero Strategies, Materiality Assessment & Stakeholder Engagement, AI Level-2 (ICAI).",
        linkedinUrl: "https://in.linkedin.com/in/sridharrengaraja",
        order: 1,
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
      {
        name: "GR Dhanashekaran",
        roleTitle: "Head of Business Development",
        bio: "Leads client partnerships, SME sustainability onboarding, and strategic business development across South India and enterprise supply chains.",
        linkedinUrl: "https://in.linkedin.com/in/gr-dhanashekaran-grd-7b475410",
        order: 2,
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
      {
        name: "R. Jaiyendhran Alwar",
        roleTitle: "Sustainability & ESG Executive",
        bio: "Sustainability delivery contact supporting ESG reporting, carbon accounting, EPR compliance, and client capacity-building engagements.",
        linkedinUrl: "https://in.linkedin.com/in/jaiyendhran-alwar",
        order: 3,
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
    ],
  });

  // 7. Blog Posts (Synced with Public Site)
  await prisma.blogPost.createMany({
    data: [
      {
        slug: "carbon-accounting-software",
        title: "Carbon Accounting Software: Getting a Handle on Climate Data",
        excerpt:
          "How digital carbon accounting platforms help businesses measure Scope 1, 2, and 3 emissions, meet disclosure mandates, and turn climate data into action.",
        content:
          "Global carbon accounting software is scaling rapidly as organisations move from spreadsheets to auditable Scope 1, 2, and 3 emissions tracking. Structured climate data enables accurate baselines, supplier engagement, and verifiable net-zero progress.",
        authorName: "Serven Services Research",
        category: "Carbon Accounting",
        seoTitle: "Carbon Accounting Software | Serven Services",
        seoDescription:
          "How digital carbon accounting platforms help businesses measure Scope 1, 2, and 3 emissions.",
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
      {
        slug: "scope-2-dilemma",
        title: "The Scope 2 Dilemma: Grid Reality vs. Green Contracts",
        excerpt:
          "Understanding GHG Protocol Dual Reporting: why organisations must report both location-based grid emissions and market-based renewable procurement.",
        content:
          "Under the GHG Protocol Scope 2 Guidance, companies operating in markets with contractual instruments must report both location-based emissions (reflecting the local electricity grid mix) and market-based emissions (reflecting PPAs, green tariffs, and RECs).",
        authorName: "Serven Services Research",
        category: "GHG Protocol & Scope 2",
        seoTitle: "The Scope 2 Dilemma | Serven Services",
        seoDescription:
          "Understanding GHG Protocol Dual Reporting for Scope 2 electricity emissions.",
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
    ],
  });

  // 8. FAQs (Synced with Public Site Ã¢â‚¬â€ 9 Questions)
  await prisma.faqItem.createMany({
    data: [
      {
        question: "Why is ESG getting more attention?",
        answer:
          "Environmental, social, and governance practices help businesses identify operational risks, build lasting trust with investors and customers, and improve resilience over time.",
        category: "ESG Fundamentals",
        order: 1,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "Why are businesses adopting ESG practices?",
        answer:
          "Businesses use ESG to set clear priorities, lower resource costs, and track measurable progress. In practice, organisations typically see meaningful operational shifts within six to eighteen months, with compounding value over time.",
        category: "ESG Fundamentals",
        order: 2,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "How is ESG different from corporate social responsibility?",
        answer:
          "Corporate social responsibility (CSR) describes how a business voluntarily takes responsibility for its social and community impact. ESG provides a structured, auditable framework to measure performance and hold the business accountable across environmental, social, and governance metrics.",
        category: "ESG Fundamentals",
        order: 3,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "Does ESG matter for small businesses in India?",
        answer:
          "Yes. Starting early helps small and medium enterprises build credibility with enterprise buyers, qualify for global supply-chain tenders, access green financing, and stay ahead of evolving reporting expectations.",
        category: "SME & Growth",
        order: 4,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "How can an SME start its ESG journey without overwhelming overhead?",
        answer:
          "Begin with a focused materiality check: map your energy use, waste streams, and workforce policies, then set 2Ã¢â‚¬â€œ3 practical targets. A phased roadmap avoids unnecessary complexity while delivering audit-ready documentation.",
        category: "SME & Growth",
        order: 5,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "Which method should I use to report Scope 2 emissions?",
        answer:
          "If your business operates in a market with supplier-specific data or contractual energy instruments, the GHG Protocol calls for dual reporting. The location-based method reflects the average grid where electricity is consumed, while the market-based method reflects purchasing choices and renewable energy certificates.",
        category: "Emissions & Scope 2",
        order: 6,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "What is the difference between Scope 1, Scope 2, and Scope 3 emissions?",
        answer:
          "Scope 1 covers direct emissions from owned vehicles or on-site fuel combustion. Scope 2 covers indirect emissions from purchased electricity, steam, heating, or cooling. Scope 3 covers all other indirect value-chain emissions, including suppliers, business travel, and product lifecycle.",
        category: "Emissions & Scope 2",
        order: 7,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "Which ESG reporting frameworks apply to Indian and global companies?",
        answer:
          "In India, SEBIÃ¢â‚¬â„¢s BRSR (Business Responsibility and Sustainability Reporting) is the primary standard for listed entities and their value chains. Globally, organisations commonly align with GRI, ISSB (IFRS S1/S2), CSRD, and ISO 14064 for GHG verification.",
        category: "Reporting & Compliance",
        order: 8,
        status: "published",
        publishedAt: new Date(),
      },
      {
        question: "How long does it take to prepare an audit-ready ESG or BRSR report?",
        answer:
          "Depending on data readiness and operational footprint, a baseline ESG assessment and reporting cycle typically takes 6 to 12 weeksÃ¢â‚¬â€covering gap analysis, stakeholder materiality, data validation, and final disclosure.",
        category: "Reporting & Compliance",
        order: 9,
        status: "published",
        publishedAt: new Date(),
      },
    ],
  });

  // 9. Customers & Partners (Synced with Public Site)
  await prisma.clientLogo.createMany({
    data: [
      { name: "Rebha", kind: "client", order: 1, status: "published", publishedAt: new Date() },
      { name: "Startup Guru", kind: "client", order: 2, status: "published", publishedAt: new Date() },
      { name: "FCC", kind: "client", order: 3, status: "published", publishedAt: new Date() },
      { name: "Swastha (CSR Partner)", kind: "partner", order: 4, status: "published", publishedAt: new Date() },
      { name: "Earth Recycler (Circularity Partner)", kind: "partner", order: 5, status: "published", publishedAt: new Date() },
      { name: "Evolve Energy Group (Renewable Energy Partner)", kind: "partner", order: 6, status: "published", publishedAt: new Date() },
      { name: "ExNoRa International (NGO Partner)", kind: "partner", order: 7, status: "published", publishedAt: new Date() },
    ],
  });

  // 10. Announcements (Synced with Public Site)
  await prisma.announcement.createMany({
    data: [
      {
        title: "New Insight: The Scope 2 Dilemma Ã¢â‚¬â€ Grid Reality vs. Green Contracts",
        message:
          "Learn how GHG Protocol Dual Reporting aligns location-based grid reality with renewable energy procurement.",
        linkText: "Read insight",
        linkUrl: "/blog/scope-2-dilemma",
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
      {
        title: "SEBI BRSR & GRI Reporting Readiness Advisory Open",
        message:
          "Prepare audit-ready ESG disclosures, materiality mapping, and Scope 1Ã¢â‚¬â€œ3 inventories for FY26.",
        linkText: "Explore ESG Reporting",
        linkUrl: "/services?service=esg-reporting",
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
      {
        title: "Carbon Accounting Software: 22.8% CAGR Climate Data Outlook",
        message:
          "Explore why global carbon accounting platforms are scaling toward $64.39B by 2030.",
        linkText: "Read report",
        linkUrl: "/blog/carbon-accounting-software",
        status: "published",
        publishedAt: new Date(),
        updatedById: admin.id,
      },
    ],
  });

  // 11. Media Library
  await prisma.mediaAsset.createMany({
    data: [
      {
        title: "ESG Double Materiality Matrix Diagram",
        kind: "image",
        url: "/images/materiality-matrix.svg",
        mimeType: "image/svg+xml",
        sizeBytes: 14200,
        altText: "Double materiality matrix",
        uploadedById: admin.id,
      },
      {
        title: "Scope 1-2-3 Emissions Boundary Graphic",
        kind: "image",
        url: "/images/scope-boundaries.svg",
        mimeType: "image/svg+xml",
        sizeBytes: 18400,
        altText: "GHG Scope 1, 2, 3 overview",
        uploadedById: admin.id,
      },
      {
        title: "Executive ESG Briefing Walkthrough",
        kind: "video",
        url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        mimeType: "video/mp4",
        sizeBytes: 2450000,
        altText: "Serven CRM System briefing video",
        uploadedById: admin.id,
      },
    ],
  });


  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      userEmail: admin.email,
      userRole: admin.role,
      action: "create",
      entityType: "System",
      entityId: "seed",
      summary: "Initialized Serven Services CMS & CRM database with 8 pages, 13 services, 3 team members, 2 blog posts, 9 FAQs, 7 partners, and 3 announcements.",
    },
  });
}

