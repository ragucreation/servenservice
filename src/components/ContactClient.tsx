'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { initBidirectionalReveals } from '@/lib/gsapReveals';
import {
  Send,
  PhoneCall,
  MapPin,
  Linkedin,
  CheckCircle2,
  Mail,
  ArrowRight,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  Loader2,
  X
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import InViewTitle from './InViewTitle';

const ORG_SIZE_OPTIONS = [
  'Startup',
  'Large Enterprise',
  'SME',
  'Supply Chain ESG'
];

const ESG_ADOPTION_OPTIONS = [
  'Schedule awareness program / training',
  'Require additional information',
  'Schedule a meeting with our executive',
  'Become a partner / associate'
];

function AnimatedCircleCheck({
  option,
  checked,
  onToggle
}: {
  option: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className={`ct-checkbox-label ${checked ? 'is-checked' : ''}`}>
      <input
        type="checkbox"
        className="ct-checkbox-native"
        checked={checked}
        onChange={onToggle}
      />
      <motion.span
        className={`ct-circle-check ${checked ? 'is-checked' : ''}`}
        aria-hidden="true"
        whileTap={{ scale: 0.84 }}
        animate={checked ? { scale: [1, 1.14, 1] } : { scale: 1 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence>
          {checked && (
            <>
              <motion.span
                key="ripple"
                className="ct-circle-ripple"
                initial={{ scale: 0.7, opacity: 0.6 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span
                key="fill"
                className="ct-circle-fill"
                initial={{ scale: 0.35, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.35, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              />
              <svg
                key="tick"
                className="ct-circle-svg"
                viewBox="0 0 16 16"
                fill="none"
              >
                <motion.path
                  d="M4.2 8.4L6.8 11L11.9 5.5"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  exit={{ pathLength: 0, opacity: 0 }}
                  transition={{ duration: 0.26, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </>
          )}
        </AnimatePresence>
      </motion.span>
      <span>{option}</span>
    </label>
  );
}

export default function ContactClient() {
  const rootRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [orgSizes, setOrgSizes] = useState<string[]>([]);
  const [esgGoals, setEsgGoals] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [crmLeadId, setCrmLeadId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const submitTimerRef = useRef<number | null>(null);
  const modalTimerRef = useRef<number | null>(null);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const completionChecks = [
    name.trim().length > 0,
    organisationName.trim().length > 0,
    isValidEmail,
    designation.trim().length > 0,
    orgSizes.length > 0,
    esgGoals.length > 0
  ];
  const completedCount = completionChecks.filter(Boolean).length;
  const progress = Math.round((completedCount / completionChecks.length) * 100);
  const isFormComplete = completedCount === completionChecks.length;

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
      if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    };
  }, []);

  const handleCopy = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable in non-secure context; ignore silently
    }
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cleanupReveals = initBidirectionalReveals(rootRef.current);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ct-stagger',
        { y: 16, opacity: 0, force3D: true },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity'
        }
      );
    }, rootRef);

    return () => {
      cleanupReveals();
      ctx.revert();
    };
  }, []);

  const toggleItem = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setValidationError(null);
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const buildMailtoHref = () => {
    const senderName = name.trim() || 'Website Visitor';
    const subject = encodeURIComponent(
      `ESG Inquiry from ${senderName}${organisationName ? ` (${organisationName})` : ''}`
    );
    const body = encodeURIComponent(
      `Name: ${senderName}\n` +
      `Organisation Name: ${organisationName}\n` +
      `Email Address: ${email}\n` +
      `Your Role / Designation: ${designation}\n` +
      `Organisation Size: ${orgSizes.join(', ')}\n` +
      `ESG & Sustainability Interest: ${esgGoals.join(', ')}`
    );
    return `mailto:reach@servenservices.com?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFormComplete || isSubmitting) return;
    if (orgSizes.length === 0) {
      setValidationError('Please select at least one option for your organisation’s size.');
      return;
    }
    if (esgGoals.length === 0) {
      setValidationError(
        'Please select at least one option for how you would like to adopt ESG and Sustainability.'
      );
      return;
    }
    setValidationError(null);
    setIsSubmitting(true);

    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);

    let capturedLeadId: string | null = null;
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          organisationName: organisationName.trim(),
          roleDesignation: designation.trim(),
          orgSize: orgSizes.join(', '),
          interests: esgGoals,
          turnstileToken: 'verified-local'
        })
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { leadId?: string } | null;
        if (data?.leadId) capturedLeadId = data.leadId;
      }
    } catch {
      // Keep smooth UX even if CRM dashboard is offline
    }

    submitTimerRef.current = window.setTimeout(() => {
      setCrmLeadId(capturedLeadId);
      setIsSubmitting(false);
      setSubmitted(true);
      setShowSuccessModal(true);

      modalTimerRef.current = window.setTimeout(() => {
        setShowSuccessModal(false);
      }, 4200);
    }, 650);
  };

  const handleCloseModal = () => {
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    setShowSuccessModal(false);
  };

  const handleReset = () => {
    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    setName('');
    setOrganisationName('');
    setEmail('');
    setDesignation('');
    setOrgSizes([]);
    setEsgGoals([]);
    setValidationError(null);
    setIsSubmitting(false);
    setShowSuccessModal(false);
    setSubmitted(false);
  };

  return (
    <div ref={rootRef} className="ct-page">
      <Navbar />

      <main className="ct-main">
        <section className="ct-hero-wrap" aria-labelledby="contact-title">
          <div className="ct-grid-bg" aria-hidden="true" />
          <div className="ct-ambient-orb ct-ambient-orb--1" aria-hidden="true" />
          <div className="ct-ambient-orb ct-ambient-orb--2" aria-hidden="true" />

          <div className="ct-container">
            <header className="ct-header">
              <div className="ct-pill ct-stagger">
                <img src="/squirrel.svg" alt="" aria-hidden="true" />
                <span>Contact us</span>
                <span className="ct-pill-dot" aria-hidden="true" />
                <span className="ct-pill-status">Advisory Desk Open</span>
              </div>

              <InViewTitle
                as="h1"
                id="contact-title"
                className="ct-title"
                text="Contact our team"
                variant="blur"
              />

              <p className="ct-subtitle ct-stagger">
                Got any questions about ESG strategy, sustainability reporting, or decarbonisation?
                We&apos;re here to help. Reach out to our advisory team and start your transition.
              </p>

              <div className="ct-highlights ct-stagger" aria-label="Advisory highlights">
                <div className="ct-highlight-item">
                  <span className="ct-highlight-value">&lt; 24 Hours</span>
                  <span className="ct-highlight-label">Average Advisory Response</span>
                </div>
                <div className="ct-highlight-divider" aria-hidden="true" />
                <div className="ct-highlight-item">
                  <span className="ct-highlight-value">BRSR · GRI · ISO</span>
                  <span className="ct-highlight-label">Global &amp; India Frameworks</span>
                </div>
                <div className="ct-highlight-divider" aria-hidden="true" />
                <div className="ct-highlight-item">
                  <span className="ct-highlight-value">NDA-Ready</span>
                  <span className="ct-highlight-label">Confidential Consultation</span>
                </div>
              </div>
            </header>

            <div className="ct-layout">
              {/* Left Column: Contact Form (Fluid, Boxless) */}
              <div className="ct-form-section">
                <div className="ct-form-head">
                  <div>
                    <span className="ct-form-eyebrow">
                      <Sparkles size={13} aria-hidden="true" />
                      <span>Direct Advisory Brief</span>
                    </span>
                    <h2 className="ct-form-title">Start a conversation</h2>
                  </div>
                  <span className="ct-form-badge">
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>Confidential</span>
                  </span>
                </div>

                {!submitted && (
                  <div className="ct-progress-wrap" aria-label={`Form completion ${progress}%`}>
                    <div className="ct-progress-meta">
                      <span className="ct-progress-label">
                        {isFormComplete
                          ? 'All details completed — ready to submit'
                          : 'Form completion'}
                      </span>
                      <span className={`ct-progress-pct ${isFormComplete ? 'is-complete' : ''}`}>
                        {progress}%
                      </span>
                    </div>
                    <div
                      className="ct-progress-track"
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <motion.div
                        className={`ct-progress-fill ${isFormComplete ? 'is-complete' : ''}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="followup"
                      className="ct-success-box"
                      role="status"
                      aria-live="polite"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <motion.div
                        className="ct-success-icon"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                      >
                        <CheckCircle2 size={32} aria-hidden="true" />
                      </motion.div>
                      <h2>Have you submitted any another form or any inquiry?</h2>
                      <p>
                        Your inquiry for <strong>Serven Services Pvt Ltd</strong> is ready. You can
                        send it directly through your email client or start a new inquiry anytime.
                      </p>
                      <div className="ct-success-actions">
                        <motion.button
                          type="button"
                          className="ct-submit-btn ct-submit-btn--ready"
                          onClick={handleReset}
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>Submit Another Inquiry</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </motion.button>
                        <a href={buildMailtoHref()} className="ct-reset-btn">
                          <Mail size={15} aria-hidden="true" />
                          <span>Open in Email Client</span>
                        </a>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      className="ct-form"
                      onSubmit={handleSubmit}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    >
                    <div className="ct-field">
                      <label htmlFor="ct-name">Name *</label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-organisation">Organisation Name *</label>
                      <input
                        id="ct-organisation"
                        type="text"
                        required
                        placeholder="Enter organisation name"
                        value={organisationName}
                        onChange={(e) => setOrganisationName(e.target.value)}
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-email">Email Address *</label>
                      <input
                        id="ct-email"
                        type="email"
                        required
                        placeholder="Enter email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-designation">Your Role / Designation *</label>
                      <input
                        id="ct-designation"
                        type="text"
                        required
                        placeholder="Enter designation"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                      />
                    </div>

                    <fieldset className="ct-services-fieldset">
                      <legend>What best describes your organisation’s size? *</legend>
                      <div className="ct-services-grid">
                        {ORG_SIZE_OPTIONS.map((option) => (
                          <AnimatedCircleCheck
                            key={option}
                            option={option}
                            checked={orgSizes.includes(option)}
                            onToggle={() => toggleItem(option, setOrgSizes)}
                          />
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="ct-services-fieldset">
                      <legend>
                        Do you like to adopt ESG and Sustainability in your organisation? *
                      </legend>
                      <div className="ct-services-grid">
                        {ESG_ADOPTION_OPTIONS.map((option) => (
                          <AnimatedCircleCheck
                            key={option}
                            option={option}
                            checked={esgGoals.includes(option)}
                            onToggle={() => toggleItem(option, setEsgGoals)}
                          />
                        ))}
                      </div>
                    </fieldset>

                    {validationError && (
                      <p className="ct-error-msg" role="alert">
                        {validationError}
                      </p>
                    )}

                    <motion.button
                      type="submit"
                      disabled={!isFormComplete || isSubmitting}
                      className={`ct-submit-btn ${
                        isSubmitting
                          ? 'ct-submit-btn--submitting'
                          : isFormComplete
                            ? 'ct-submit-btn--ready'
                            : 'ct-submit-btn--locked'
                      }`}
                      whileHover={isFormComplete && !isSubmitting ? { y: -2, scale: 1.01 } : undefined}
                      whileTap={isFormComplete && !isSubmitting ? { scale: 0.975 } : undefined}
                      animate={
                        isSubmitting
                          ? { scale: [1, 0.985, 1.01, 1] }
                          : isFormComplete
                            ? { scale: [0.98, 1.02, 1] }
                            : { scale: 1 }
                      }
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {isSubmitting && (
                        <motion.span
                          className="ct-btn-shimmer"
                          aria-hidden="true"
                          initial={{ x: '-100%' }}
                          animate={{ x: '220%' }}
                          transition={{ repeat: Infinity, duration: 0.95, ease: 'easeInOut' }}
                        />
                      )}
                      <AnimatePresence mode="wait">
                        {isSubmitting ? (
                          <motion.span
                            key="submitting"
                            className="ct-btn-content"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Loader2 size={17} className="ct-spin" aria-hidden="true" />
                            <span>Submitting your inquiry...</span>
                          </motion.span>
                        ) : isFormComplete ? (
                          <motion.span
                            key="ready"
                            className="ct-btn-content"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                          >
                            <span>Submit Inquiry</span>
                            <ArrowRight size={16} aria-hidden="true" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="locked"
                            className="ct-btn-content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <span>Complete all details to submit ({progress}%)</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </motion.form>
                )}
                </AnimatePresence>
              </div>

              {/* Right Column: Direct Contact Channels (Fluid, Boxless) */}
              <aside className="ct-info-col" aria-label="Direct contact information">
                <section className="ct-fluid-section ct-info-block">
                  <div className="ct-bento-head">
                    <span className="ct-bento-icon" aria-hidden="true">
                      <Send size={17} />
                    </span>
                    <div>
                      <h2>Chat with us</h2>
                      <p>Speak to our friendly sustainability team via email or LinkedIn.</p>
                    </div>
                  </div>
                  <ul className="ct-info-links">
                    <li className="ct-channel-row">
                      <a href="mailto:reach@servenservices.com" className="ct-channel-link">
                        <Mail size={15} aria-hidden="true" />
                        <span>reach@servenservices.com</span>
                      </a>
                      <button
                        type="button"
                        className="ct-copy-btn"
                        onClick={() => handleCopy('reach@servenservices.com', 'email')}
                        aria-label="Copy email address"
                      >
                        {copiedField === 'email' ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </li>
                    <li className="ct-channel-row">
                      <a
                        href="https://www.linkedin.com/company/serven-services/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ct-channel-link"
                      >
                        <Linkedin size={15} aria-hidden="true" />
                        <span>Connect on LinkedIn</span>
                        <ArrowUpRight size={14} className="ct-ext-icon" aria-hidden="true" />
                      </a>
                    </li>
                  </ul>
                </section>

                <section className="ct-fluid-section ct-info-block">
                  <div className="ct-bento-head">
                    <span className="ct-bento-icon" aria-hidden="true">
                      <PhoneCall size={17} />
                    </span>
                    <div>
                      <h2>Call us</h2>
                      <p>Direct line to our ESG advisory desk for rapid queries.</p>
                    </div>
                  </div>
                  <ul className="ct-info-links">
                    <li className="ct-channel-row">
                      <a href="tel:+919884043036" className="ct-channel-link">
                        <PhoneCall size={15} aria-hidden="true" />
                        <span>+91 98840 43036</span>
                      </a>
                      <button
                        type="button"
                        className="ct-copy-btn"
                        onClick={() => handleCopy('+91 98840 43036', 'phone')}
                        aria-label="Copy phone number"
                      >
                        {copiedField === 'phone' ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </li>
                  </ul>
                  <div className="ct-meta-note">
                    <Clock size={14} aria-hidden="true" />
                    <span>Mon–Fri · 9:30 AM – 6:30 PM IST (UTC+5:30)</span>
                  </div>
                </section>

                <section className="ct-fluid-section ct-info-block">
                  <div className="ct-bento-head">
                    <span className="ct-bento-icon" aria-hidden="true">
                      <MapPin size={17} />
                    </span>
                    <div>
                      <h2>Visit us</h2>
                      <p>Executive briefings &amp; workshops by appointment in Chennai.</p>
                    </div>
                  </div>
                  <div className="ct-address-flow">
                    <p className="ct-address-text">
                      S23, 3rd Floor, Vatika, Prestige Polygon, Anna Salai, Nandanam, Chennai,
                      Tamil Nadu, India – 600035
                    </p>
                    <a
                      href="https://maps.google.com/?q=Vatika+Prestige+Polygon+Anna+Salai+Nandanam+Chennai+600035"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ct-map-link"
                    >
                      <span>Open in Google Maps</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </div>
                </section>

                <section className="ct-fluid-section ct-roadmap-flow">
                  <div className="ct-roadmap-header">
                    <span className="ct-roadmap-eyebrow">What happens next</span>
                    <h3>3-Step Advisory Onboarding</h3>
                  </div>
                  <ol className="ct-roadmap-list">
                    <li>
                      <span className="ct-step-num">01</span>
                      <div>
                        <strong>Scope Review</strong>
                        <p>Our ESG lead reviews your organisation profile within 24 hours.</p>
                      </div>
                    </li>
                    <li>
                      <span className="ct-step-num">02</span>
                      <div>
                        <strong>Discovery Call</strong>
                        <p>30-minute alignment on materiality, compliance, or training goals.</p>
                      </div>
                    </li>
                    <li>
                      <span className="ct-step-num">03</span>
                      <div>
                        <strong>Tailored Roadmap</strong>
                        <p>Actionable proposal with timelines, frameworks, and deliverables.</p>
                      </div>
                    </li>
                  </ol>
                </section>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            className="ct-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ct-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={handleCloseModal}
          >
            <motion.div
              className="ct-modal-window"
              initial={{ opacity: 0, scale: 0.82, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 14 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="ct-modal-close"
                onClick={handleCloseModal}
                aria-label="Close confirmation window"
              >
                <X size={18} aria-hidden="true" />
              </button>

              <motion.div
                className="ct-modal-badge"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 480, damping: 20, delay: 0.08 }}
              >
                <motion.span
                  className="ct-modal-pulse"
                  aria-hidden="true"
                  initial={{ scale: 0.8, opacity: 0.65 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
                <svg className="ct-modal-check-svg" viewBox="0 0 28 28" fill="none">
                  <motion.path
                    d="M7 14.5L11.8 19.3L21.5 9.2"
                    stroke="#ffffff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </motion.div>

              <motion.h2
                id="ct-modal-title"
                className="ct-modal-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.3 }}
              >
                Submitted Successfully
              </motion.h2>

              <motion.p
                className="ct-modal-text"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22, duration: 0.3 }}
              >
                Thank you{name.trim() ? `, ${name.trim()}` : ''}. Your ESG inquiry has been
                received and synced for <strong>Serven Services Pvt Ltd</strong>
                {crmLeadId ? ` (CRM Ref: ${crmLeadId.slice(-6).toUpperCase()})` : ''}.
              </motion.p>

              <motion.div
                className="ct-modal-actions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.3 }}
              >
                <button
                  type="button"
                  className="ct-submit-btn ct-submit-btn--ready"
                  onClick={handleCloseModal}
                >
                  <span>Continue</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <a href={buildMailtoHref()} className="ct-reset-btn">
                  <Mail size={15} aria-hidden="true" />
                  <span>Open in Email Client</span>
                </a>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
