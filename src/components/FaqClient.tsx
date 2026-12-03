'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Search,
  Sparkles,
  X,
  ArrowUpRight
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';
import styles from '@/app/faq/faq.module.css';

export type FaqSubject =
  | 'All Topics'
  | 'ESG Fundamentals'
  | 'SME & Growth'
  | 'Emissions & Scope 2'
  | 'Reporting & Compliance';

interface FaqItem {
  id: string;
  subject: Exclude<FaqSubject, 'All Topics'>;
  question: string;
  answer: string;
  source?: { label: string; href: string };
}

const SUBJECTS: FaqSubject[] = [
  'All Topics',
  'ESG Fundamentals',
  'SME & Growth',
  'Emissions & Scope 2',
  'Reporting & Compliance'
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'esg-attention',
    subject: 'ESG Fundamentals',
    question: 'Why is ESG getting more attention?',
    answer:
      'Environmental, social, and governance practices help businesses identify operational risks, build lasting trust with investors and customers, and improve resilience over time.'
  },
  {
    id: 'esg-adoption',
    subject: 'ESG Fundamentals',
    question: 'Why are businesses adopting ESG practices?',
    answer:
      'Businesses use ESG to set clear priorities, lower resource costs, and track measurable progress. In practice, organisations typically see meaningful operational shifts within six to eighteen months, with compounding value over time.'
  },
  {
    id: 'esg-vs-csr',
    subject: 'ESG Fundamentals',
    question: 'How is ESG different from corporate social responsibility?',
    answer:
      'Corporate social responsibility (CSR) describes how a business voluntarily takes responsibility for its social and community impact. ESG provides a structured, auditable framework to measure performance and hold the business accountable across environmental, social, and governance metrics.'
  },
  {
    id: 'sme-india',
    subject: 'SME & Growth',
    question: 'Does ESG matter for small businesses in India?',
    answer:
      'Yes. Starting early helps small and medium enterprises build credibility with enterprise buyers, qualify for global supply-chain tenders, access green financing, and stay ahead of evolving reporting expectations.'
  },
  {
    id: 'sme-first-steps',
    subject: 'SME & Growth',
    question: 'How can an SME start its ESG journey without overwhelming overhead?',
    answer:
      'Begin with a focused materiality check: map your energy use, waste streams, and workforce policies, then set 2–3 practical targets. A phased roadmap avoids unnecessary complexity while delivering audit-ready documentation.'
  },
  {
    id: 'scope-2-method',
    subject: 'Emissions & Scope 2',
    question: 'Which method should I use to report Scope 2 emissions?',
    answer:
      'If your business operates in a market with supplier-specific data or contractual energy instruments, the GHG Protocol calls for dual reporting. The location-based method reflects the average grid where electricity is consumed, while the market-based method reflects your specific purchasing choices and renewable energy certificates.',
    source: {
      label: 'GHG Protocol Scope 2 Guidance',
      href: 'https://ghgprotocol.org/scope-2-guidance'
    }
  },
  {
    id: 'scope-1-2-3',
    subject: 'Emissions & Scope 2',
    question: 'What is the difference between Scope 1, Scope 2, and Scope 3 emissions?',
    answer:
      'Scope 1 covers direct emissions from owned vehicles or on-site fuel combustion. Scope 2 covers indirect emissions from purchased electricity, steam, heating, or cooling. Scope 3 covers all other indirect value-chain emissions, including suppliers, business travel, and product lifecycle.'
  },
  {
    id: 'frameworks-brsr',
    subject: 'Reporting & Compliance',
    question: 'Which ESG reporting frameworks apply to Indian and global companies?',
    answer:
      'In India, SEBI’s BRSR (Business Responsibility and Sustainability Reporting) is the primary standard for listed entities and their value chains. Globally, organisations commonly align with GRI, ISSB (IFRS S1/S2), CSRD, and ISO 14064 for GHG verification.'
  },
  {
    id: 'partner-timeline',
    subject: 'Reporting & Compliance',
    question: 'How long does it take to prepare an audit-ready ESG or BRSR report?',
    answer:
      'Depending on data readiness and operational footprint, a baseline ESG assessment and reporting cycle typically takes 6 to 12 weeks—covering gap analysis, stakeholder materiality, data validation, and final disclosure.'
  }
];

export default function FaqClient() {
  const [activeSubject, setActiveSubject] = useState<FaqSubject>('All Topics');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>('esg-attention');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesSubject =
        activeSubject === 'All Topics' || item.subject === activeSubject;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q);
      return matchesSubject && matchesQuery;
    });
  }, [activeSubject, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleSelectSubject = (subject: FaqSubject) => {
    setActiveSubject(subject);
    const firstMatch = FAQ_ITEMS.find(
      (item) => subject === 'All Topics' || item.subject === subject
    );
    setOpenId(firstMatch ? firstMatch.id : null);
  };

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className={styles.ambientOrbOne} aria-hidden="true" />
        <div className={styles.ambientOrbTwo} aria-hidden="true" />

        <div className={styles.inner}>
          <header className={styles.intro}>
            <motion.div
              className={styles.eyebrow}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Knowledge Base · ESG &amp; Sustainability</span>
            </motion.div>

            <InViewTitle
              as="h1"
              className={styles.title}
              text="Frequently asked questions"
              variant="blur"
            />

            <motion.p
              className={styles.subtitle}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              Clear answers on ESG strategy, SME readiness, Scope 2 emissions, and global
              reporting frameworks.
            </motion.p>

            {/* Interactive Search & Subject Filter */}
            <motion.div
              className={styles.controls}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.searchWrap}>
                <Search size={17} className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search questions, Scope 2, BRSR, SMEs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search frequently asked questions"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className={styles.searchClear}
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                className={styles.subjectBar}
                role="tablist"
                aria-label="Filter questions by subject"
              >
                {SUBJECTS.map((subject) => {
                  const isActive = activeSubject === subject;
                  return (
                    <button
                      key={subject}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectSubject(subject)}
                      className={`${styles.subjectTab} ${isActive ? styles.subjectTabActive : ''}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="faq-subject-pill"
                          className={styles.subjectPillBg}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className={styles.subjectLabel}>{subject}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </header>

          <div className={styles.resultsBar}>
            <span>
              Showing <strong>{filteredItems.length}</strong>{' '}
              {filteredItems.length === 1 ? 'question' : 'questions'}
              {activeSubject !== 'All Topics' ? ` in ${activeSubject}` : ''}
            </span>
          </div>

          <section className={styles.accordion} aria-label="Frequently asked questions">
            <AnimatePresence mode="popLayout">
              {filteredItems.length === 0 ? (
                <motion.div
                  key="empty"
                  className={styles.emptyState}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <p>No questions matched &ldquo;{searchQuery}&rdquo;.</p>
                  <button
                    type="button"
                    className={styles.emptyReset}
                    onClick={() => {
                      setSearchQuery('');
                      setActiveSubject('All Topics');
                    }}
                  >
                    Reset filters
                  </button>
                </motion.div>
              ) : (
                filteredItems.map((item, idx) => {
                  const isOpen = openId === item.id;
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min(idx * 0.03, 0.18),
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className={`${styles.row} ${isOpen ? styles.rowOpen : ''}`}
                    >
                      <button
                        type="button"
                        className={styles.questionBtn}
                        aria-expanded={isOpen}
                        onClick={() => toggleItem(item.id)}
                      >
                        <div className={styles.questionMeta}>
                          <span className={styles.index}>
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className={styles.questionTextWrap}>
                            <span className={styles.itemSubject}>{item.subject}</span>
                            <span className={styles.questionText}>{item.question}</span>
                          </div>
                        </div>

                        <motion.span
                          className={styles.iconCircle}
                          aria-hidden="true"
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        >
                          <ChevronDown size={18} />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                            className={styles.answerWrap}
                          >
                            <div className={styles.answerInner}>
                              <p>{item.answer}</p>
                              {item.source && (
                                <a
                                  href={item.source.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={styles.sourceLink}
                                >
                                  <span>{item.source.label}</span>
                                  <ArrowUpRight size={14} aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.article>
                  );
                })
              )}
            </AnimatePresence>
          </section>

          <motion.div
            className={styles.bottomCta}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <h2>Still have questions for our ESG team?</h2>
              <p>
                Speak directly with our sustainability advisors for tailored guidance on BRSR,
                decarbonisation, or SME onboarding.
              </p>
            </div>
            <Link href="/contact" className={styles.ctaBtn}>
              <span>Contact our team</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}
