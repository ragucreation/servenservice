'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Compass,
  Leaf,
  Globe2,
  FlameKindling,
  FileBarChart2,
  Recycle,
  Building2,
  Droplets,
  Truck,
  Landmark,
  HeartHandshake,
  ShieldCheck,
  Handshake
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SERVICES_DATA } from '@/data/servicesData';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'about', label: 'About', href: '/about', hasDropdown: true },
  { key: 'services', label: 'Services', href: '/services', hasDropdown: true },
  { key: 'team', label: 'Team', href: '/team' },
  { key: 'blog', label: 'Blog', href: '/blog' },
  { key: 'faq', label: 'FAQ', href: '/faq' },
  { key: 'contact', label: 'Contact', href: '/contact' }
];

const SERVICE_ICONS: Record<string, LucideIcon> = {
  'sustainability-esg': Globe2,
  'decarbonisation-services': FlameKindling,
  'esg-reporting': FileBarChart2,
  'circular-economy': Recycle,
  'esg-for-smes': Building2,
  'pathway-to-zero-waste': Leaf,
  'water-positive-measures': Droplets,
  'other-advisory-services': Compass,
  'esg-for-supply-chain': Truck,
  'sustainable-financing': Landmark,
  'esg-impacts-through-csr': HeartHandshake,
  'epr-compliance': ShieldCheck,
  'responsible-green-supply-chain': Handshake
};

function getPageKey(pathname: string) {
  const page = '/' + pathname.split('/')[1];
  if (page === '/about-esg') return 'about';
  return NAV_ITEMS.find((item) => item.href === page)?.key ?? 'home';
}

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'about' | 'services' | null>(null);
  const [mobileSubOpen, setMobileSubOpen] = useState<'about' | 'services' | null>(null);
  const [activeKey, setActiveKey] = useState(() => getPageKey(pathname));

  useEffect(() => {
    setActiveKey(getPageKey(pathname));
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    setMobileSubOpen(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const hasDarkMasthead = Boolean(
        document.querySelector('.bl-detail-masthead, .esg-hero-wrap')
      );
      const heroWrap = document.querySelector(
        '.hero-wrap, .ab-hero-wrap, .sv-hero-wrap, .tm-hero-wrap'
      ) as HTMLElement | null;

      if (hasDarkMasthead) {
        setIsScrolled(true);
      } else if (heroWrap) {
        const threshold = Math.min(180, Math.max(48, heroWrap.offsetHeight * 0.35));
        setIsScrolled(window.scrollY > threshold);
      } else {
        setIsScrolled(window.scrollY > 12);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 832) {
        setMobileMenuOpen(false);
      } else {
        setOpenDropdown(null);
      }
      if (headerRef.current && !mobileMenuOpen) {
        document.documentElement.style.setProperty(
          '--header-clearance',
          `${headerRef.current.offsetHeight + 12}px`
        );
      }
      onScroll();
    };

    onScroll();
    if (headerRef.current && !mobileMenuOpen) {
      document.documentElement.style.setProperty(
        '--header-clearance',
        `${headerRef.current.offsetHeight + 12}px`
      );
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [pathname, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen && !openDropdown) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileMenuOpen, openDropdown]);

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleDropdownEnter = (key: 'about' | 'services') => {
    cancelCloseTimer();
    setOpenDropdown(key);
  };

  const handleDropdownLeave = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  const handleServiceSelect = (serviceId: string) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setActiveKey('services');
    if (pathname === '/services') {
      window.dispatchEvent(new CustomEvent('serven:open-service', { detail: serviceId }));
    }
  };

  return (
    <header
      ref={headerRef}
      className={`hero-header ${isScrolled || mobileMenuOpen ? 'is-scrolled' : ''}`}
      onMouseLeave={handleDropdownLeave}
    >
      <Link
        href="/"
        aria-label="Serven Services Home"
        onClick={() => {
          setMobileMenuOpen(false);
          setOpenDropdown(null);
        }}
      >
        <img
          className="hero-brand"
          src="/serven-logo.png"
          width={2172}
          height={724}
          alt="Serven Services"
        />
      </Link>

      <nav className="hero-nav" aria-label="Main navigation">
        <div className="nav-scroll">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeKey === item.key;
              const isDropdownItem = item.key === 'about' || item.key === 'services';
              const isOpen = isDropdownItem && openDropdown === item.key;

              return (
                <li
                  key={item.key}
                  className="nav-item-li"
                  onMouseEnter={() => {
                    if (isDropdownItem) handleDropdownEnter(item.key as 'about' | 'services');
                    else setOpenDropdown(null);
                  }}
                >
                  <div className={`nav-pill-wrap ${isActive ? 'is-active' : ''}`}>
                    {isActive && (
                      <motion.span
                        layoutId="navActivePill"
                        className="nav-active-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}
                    <Link
                      href={item.href}
                      className="nav-item-link"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        setActiveKey(item.key);
                        setOpenDropdown(null);
                      }}
                    >
                      <span>{item.label}</span>
                    </Link>

                    {isDropdownItem && (
                      <button
                        type="button"
                        className="nav-chevron-btn"
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${item.label} menu`}
                        onClick={() =>
                          setOpenDropdown(isOpen ? null : (item.key as 'about' | 'services'))
                        }
                      >
                        <motion.span
                          className="nav-chevron-icon"
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                          aria-hidden="true"
                        >
                          <ChevronDown size={13} strokeWidth={2.2} />
                        </motion.span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="hero-header-actions">
        <Link
          className="project-cta"
          href="/contact"
          onClick={() => {
            setMobileMenuOpen(false);
            setOpenDropdown(null);
          }}
        >
          Start a Project
        </Link>
        <button
          type="button"
          className="nav-mobile-toggle"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {/* Desktop Animated Horizontal Dropdowns (No inner boxes, clean icons) */}
      <AnimatePresence>
        {openDropdown === 'about' && (
          <motion.div
            key="about-mega"
            className="nav-mega-box nav-mega-box--about"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => handleDropdownEnter('about')}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="nav-mega-about-grid">
              {[
                {
                  href: '/about',
                  title: 'About Us',
                  desc: 'Our story, principles, and purpose',
                  Icon: Compass
                },
                {
                  href: '/about-esg',
                  title: 'About ESG',
                  desc: 'Environmental, Social & Governance factors',
                  Icon: Leaf
                }
              ].map((entry, idx) => {
                const Icon = entry.Icon;
                return (
                  <motion.div
                    key={entry.href}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={entry.href}
                      className="nav-mega-item"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <span className="nav-mega-icon-wrap" aria-hidden="true">
                        <Icon size={18} strokeWidth={1.75} />
                      </span>
                      <div className="nav-mega-item-copy">
                        <strong>{entry.title}</strong>
                        <span>{entry.desc}</span>
                      </div>
                      <ArrowRight size={14} className="nav-mega-arrow" aria-hidden="true" />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {openDropdown === 'services' && (
          <motion.div
            key="services-mega"
            className="nav-mega-box nav-mega-box--services"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => handleDropdownEnter('services')}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="nav-mega-head">
              <span className="nav-mega-eyebrow">OUR 13 SERVICES</span>
              <Link
                href="/services"
                className="nav-mega-all"
                onClick={() => setOpenDropdown(null)}
              >
                View all services <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="nav-mega-services-grid">
              {SERVICES_DATA.map((svc, idx) => {
                const Icon = SERVICE_ICONS[svc.id] ?? Leaf;
                return (
                  <motion.div
                    key={svc.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: Math.min(idx * 0.018, 0.22),
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    <Link
                      href={`/services?service=${svc.id}`}
                      className="nav-mega-service-link"
                      onClick={() => handleServiceSelect(svc.id)}
                    >
                      <span className="nav-mega-icon-wrap nav-mega-icon-wrap--sm" aria-hidden="true">
                        <Icon size={16} strokeWidth={1.75} />
                      </span>
                      <div className="nav-mega-service-text">
                        <strong>{svc.title}</strong>
                        <span>{svc.categoryLabel}</span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            className="nav-mobile-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="nav-mobile-list">
              {NAV_ITEMS.map((item) => {
                if (item.key === 'about') {
                  const subOpen = mobileSubOpen === 'about';
                  return (
                    <li key={item.key} className="nav-mobile-group">
                      <div className="nav-mobile-row">
                        <Link
                          href={item.href}
                          className="nav-mobile-link"
                          aria-current={activeKey === item.key ? 'page' : undefined}
                          onClick={() => {
                            setActiveKey(item.key);
                            setMobileMenuOpen(false);
                          }}
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          className={`nav-mobile-sub-btn ${subOpen ? 'is-open' : ''}`}
                          aria-expanded={subOpen}
                          aria-label="Toggle About submenu"
                          onClick={() => setMobileSubOpen(subOpen ? null : 'about')}
                        >
                          <ChevronDown size={16} aria-hidden="true" />
                        </button>
                      </div>
                      {subOpen && (
                        <div className="nav-mobile-sub">
                          <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
                            <Compass size={14} aria-hidden="true" /> About Us
                          </Link>
                          <Link href="/about-esg" onClick={() => setMobileMenuOpen(false)}>
                            <Leaf size={14} aria-hidden="true" /> About ESG
                          </Link>
                        </div>
                      )}
                    </li>
                  );
                }

                if (item.key === 'services') {
                  const subOpen = mobileSubOpen === 'services';
                  return (
                    <li key={item.key} className="nav-mobile-group">
                      <div className="nav-mobile-row">
                        <Link
                          href={item.href}
                          className="nav-mobile-link"
                          aria-current={activeKey === item.key ? 'page' : undefined}
                          onClick={() => {
                            setActiveKey(item.key);
                            setMobileMenuOpen(false);
                          }}
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          className={`nav-mobile-sub-btn ${subOpen ? 'is-open' : ''}`}
                          aria-expanded={subOpen}
                          aria-label="Toggle Services submenu"
                          onClick={() => setMobileSubOpen(subOpen ? null : 'services')}
                        >
                          <ChevronDown size={16} aria-hidden="true" />
                        </button>
                      </div>
                      {subOpen && (
                        <div className="nav-mobile-sub nav-mobile-sub--services">
                          {SERVICES_DATA.map((svc) => {
                            const Icon = SERVICE_ICONS[svc.id] ?? Leaf;
                            return (
                              <Link
                                key={svc.id}
                                href={`/services?service=${svc.id}`}
                                onClick={() => handleServiceSelect(svc.id)}
                              >
                                <Icon size={14} aria-hidden="true" /> {svc.title}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </li>
                  );
                }

                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="nav-mobile-link"
                      aria-current={activeKey === item.key ? 'page' : undefined}
                      onClick={() => {
                        setActiveKey(item.key);
                        setMobileMenuOpen(false);
                      }}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
