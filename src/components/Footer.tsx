'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  PhoneCall
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { configureGsap } from '@/lib/gsapReveals';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (value: string, type: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      window.setTimeout(() => {
        setCopied((prev) => (prev === type ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = footerRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    configureGsap();
    const mm = gsap.matchMedia(footerRef);

    mm.add(
      {
        isDesktop: '(min-width: 900px)',
        isMobile: '(max-width: 899px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {};
        if (reduceMotion) return;

        // Velocity-aware GSAP Footer Bounce scaled by viewport
        const playFooterBounce = (velocity: number) => {
          const baseScale = isDesktop ? 1 : 0.6;
          const intensity = Math.min(1.5, Math.max(0.7, Math.abs(velocity) / 1400)) * baseScale;

          gsap.fromTo(
            '.footer-cta',
            {
              y: 34 * intensity,
              scaleY: 1 + 0.035 * intensity,
              transformOrigin: '50% 100%',
              force3D: true
            },
            {
              y: 0,
              scaleY: 1,
              duration: isDesktop ? 0.95 : 0.7,
              ease: 'elastic.out(1, 0.5)',
              force3D: true,
              overwrite: 'auto'
            }
          );

          gsap.fromTo(
            '.footer-surface',
            {
              y: 42 * intensity,
              scaleY: 1 + 0.04 * intensity,
              transformOrigin: '50% 100%',
              force3D: true
            },
            {
              y: 0,
              scaleY: 1,
              duration: isDesktop ? 1.05 : 0.75,
              ease: 'elastic.out(1, 0.48)',
              force3D: true,
              overwrite: 'auto'
            }
          );

          gsap.fromTo(
            '.footer-grid > *',
            { y: 24 * intensity, force3D: true },
            {
              y: 0,
              duration: isDesktop ? 0.85 : 0.6,
              stagger: isDesktop ? 0.06 : 0.04,
              ease: 'back.out(1.7)',
              force3D: true,
              overwrite: 'auto'
            }
          );
        };

        ScrollTrigger.create({
          trigger: el,
          start: 'top 90%',
          onEnter: (self) => playFooterBounce(self.getVelocity()),
          onEnterBack: (self) => playFooterBounce(self.getVelocity())
        });

        gsap.from('.footer-cta-rings', {
          scale: 0.85,
          duration: 0.85,
          ease: 'elastic.out(1, 0.55)',
          force3D: true,
          scrollTrigger: {
            trigger: '.footer-cta',
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        });

        gsap.from('.footer-cta-pill, .footer-cta h2, .footer-cta p, .footer-actions a', {
          y: isDesktop ? 20 : 12,
          duration: isDesktop ? 0.65 : 0.45,
          stagger: isDesktop ? 0.06 : 0.04,
          ease: 'back.out(1.6)',
          force3D: true,
          scrollTrigger: {
            trigger: '.footer-cta',
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        });

        if (isDesktop) {
          gsap.to('.footer-cta-bg', {
            yPercent: -8,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: '.footer-cta', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });

          gsap.to('.footer-landscape', {
            yPercent: -5,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 }
          });
        }
      }
    );

    const crmUrl =
    process.env.NEXT_PUBLIC_CRM_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000/admin/login' : '');

  return () => mm.revert();
  }, []);

  const crmUrl =
    process.env.NEXT_PUBLIC_CRM_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3000/admin/login' : '');

  return (
    <footer ref={footerRef} className="site-footer" id="contact">
      <div className="footer-cta">
        <video
          className="footer-cta-bg"
          src="/cta-green.mp4"
          poster="/esg-dew.jpg"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div className="footer-cta-scrim" aria-hidden="true" />
        <div className="footer-cta-rings" aria-hidden="true">
          <span className="cta-ring cta-ring-1" />
          <span className="cta-ring cta-ring-2" />
          <span className="cta-float-dot" />
          <span className="cta-float-dot" />
          <span className="cta-float-dot" />
          <span className="cta-float-dot" />
        </div>
        <div className="footer-cta-content">
          <div className="footer-cta-pill">Start Your Transition</div>
          <h2>Ready to move your sustainability goals forward?</h2>
          <p>Tell us where you want to start.</p>
          <div className="footer-actions">
            <Link href="/contact">Start a Project →</Link>
            <Link className="footer-secondary" href="/services">
              Explore Services
            </Link>
          </div>
        </div>
      </div>

      <div className="footer-surface">
        <div className="footer-inner">
          {/* Modern Fluid Interactive Bar — No Boxes */}
          <motion.div
            className="footer-action-bar"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="footer-action-copy">
              <span className="footer-live-dot" aria-hidden="true" />
              <span>Advisory Desk Open · Mon–Fri, 9:30 AM – 6:30 PM IST</span>
            </div>
            <div className="footer-action-buttons">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link href="/contact" className="footer-pill-btn footer-pill-btn--primary">
                  <span>Start a Project</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </motion.div>
              {crmUrl && (
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <a
                    href={crmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-pill-btn footer-pill-btn--crm"
                  >
                    <Lock size={14} aria-hidden="true" />
                    <span>CRM &amp; CMS Sign In</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </motion.div>
              )}
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <a
                  href="https://www.linkedin.com/company/serven-services/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-pill-btn footer-pill-btn--ghost"
                >
                  <Linkedin size={14} aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </motion.div>
              <motion.button
                type="button"
                onClick={scrollToTop}
                className="footer-pill-btn footer-pill-btn--ghost"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                aria-label="Back to top"
              >
                <ArrowUp size={14} aria-hidden="true" />
                <span>Top</span>
              </motion.button>
            </div>
          </motion.div>

          <div className="footer-grid">
            <div className="footer-company">
              <Link href="/" className="footer-logo-link">
                <img
                  className="footer-logo"
                  src="/serven-logo.png"
                  alt="Serven Services home"
                  width={2172}
                  height={724}
                  loading="lazy"
                />
              </Link>
              <p className="footer-tagline">
                &ldquo;Do your bit, sustainability matters.&rdquo; — Practical ESG strategy,
                carbon accounting, and compliance advisory.
              </p>
              <address>
                <a
                  href="https://maps.google.com/?q=Vatika+Prestige+Polygon+Anna+Salai+Nandanam+Chennai+600035"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-contact-row"
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>
                    Serven Services Pvt Ltd · S23, 3rd Floor, Vatika, Prestige Polygon, Anna Salai,
                    Chennai 600035
                  </span>
                </a>
                <div className="footer-contact-inline">
                  <a href="mailto:reach@servenservices.com" className="footer-contact-row">
                    <Mail size={15} aria-hidden="true" />
                    <span>reach@servenservices.com</span>
                  </a>
                  <button
                    type="button"
                    className="footer-copy-pill"
                    onClick={() => handleCopy('reach@servenservices.com', 'email')}
                    aria-label="Copy email address"
                  >
                    {copied === 'email' ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="footer-contact-inline">
                  <a href="tel:+919884043036" className="footer-contact-row">
                    <PhoneCall size={15} aria-hidden="true" />
                    <span>+91 98840 43036</span>
                  </a>
                  <button
                    type="button"
                    className="footer-copy-pill"
                    onClick={() => handleCopy('+91 98840 43036', 'phone')}
                    aria-label="Copy phone number"
                  >
                    {copied === 'phone' ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </address>
            </div>

            <nav aria-labelledby="footer-links-title">
              <h2 className="eyebrow" id="footer-links-title">
                Quick Links
              </h2>
              <ul role="list">
                <li>
                  <Link href="/"><span>Home</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/about"><span>About</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/about-esg"><span>About ESG</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/team"><span>Team</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/blog"><span>Blog &amp; Insights</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/faq"><span>FAQ</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/#partners"><span>Customers &amp; Partners</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/contact"><span>Contact</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-services-title">
              <h2 className="eyebrow" id="footer-services-title">
                Services
              </h2>
              <ul role="list">
                <li>
                  <Link href="/services?service=sustainability-esg"><span>Sustainability and ESG</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=decarbonisation-services"><span>Decarbonisation Services</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=esg-reporting"><span>ESG Reporting</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=circular-economy"><span>Circular Economy</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=epr-compliance"><span>EPR Compliance</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services"><span>View all 13 services</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-frameworks-title">
              <h2 className="eyebrow" id="footer-frameworks-title">
                Portal &amp; Standards
              </h2>
              <ul role="list">
                {crmUrl && (
                  <li>
                    <a
                      href={crmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>CRM &amp; CMS Sign In</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                )}
                <li>
                  <Link href="/services?service=esg-reporting"><span>SEBI BRSR &amp; GRI</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/blog/scope-2-dilemma"><span>GHG Protocol Scope 2</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=esg-for-smes"><span>SME ESG Readiness</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
                <li>
                  <Link href="/services?service=sustainable-financing"><span>Sustainable Finance</span><ArrowRight size={13} aria-hidden="true" /></Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="footer-bottom-bar">
            <p className="footer-legal">
              © 2026 Serven Services Private Limited. All rights reserved.
            </p>
            <p className="footer-meta-ids">CIN: U70200TN2024PTC167422 · Chennai, India</p>
          </div>
        </div>
      </div>
      <img className="footer-landscape" src="/footer-landscape.jpg" alt="" loading="lazy" />
    </footer>
  );
}
