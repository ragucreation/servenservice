import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let configured = false;

export function configureGsap() {
  if (configured || typeof window === 'undefined') return;
  configured = true;
  gsap.ticker.lagSmoothing(500, 33);
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });
}

/**
 * Responsive GSAP animation system using `gsap.matchMedia()`
 * across all pages. Uses `gsap.fromTo(..., { opacity: 1 })` so elements
 * can never get stuck at `opacity: 0` even if multiple triggers overlap.
 */
export function initBidirectionalReveals(root: HTMLElement | null) {
  if (!root || typeof window === 'undefined') return () => {};

  configureGsap();

  const mm = gsap.matchMedia(root);

  mm.add(
    {
      isDesktop: '(min-width: 900px)',
      isMobile: '(max-width: 899px)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions ?? {};
      if (reduceMotion) return;

      const yOffset = isDesktop ? 24 : 14;
      const cardOffset = isDesktop ? 28 : 16;
      const baseDuration = isDesktop ? 0.58 : 0.42;
      const itemDuration = isDesktop ? 0.45 : 0.34;

      // 1. Text & heading reveals
      const textEls = gsap.utils.toArray<HTMLElement>(
        '[data-gsap="text"], .bl-article-title, .bl-subheading-upper, .bl-subheading-title, .esg-factors-lead, .esg-pillar-sub, .ct-subtitle, .ct-info-block'
      );

      textEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: yOffset, opacity: 0, force3D: true },
          {
            y: 0,
            opacity: 1,
            duration: baseDuration,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true,
              fastScrollEnd: true
            }
          }
        );
      });

      // 2. List items & form fields
      const listEls = gsap.utils.toArray<HTMLElement>(
        '[data-gsap="item"], .esg-factor-item, .bl-copy-group p, .ct-field, .ct-services-fieldset, .bl-detail-checklist li'
      );

      listEls.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: isDesktop ? 16 : 10, opacity: 0, force3D: true },
          {
            y: 0,
            opacity: 1,
            duration: itemDuration,
            delay: (idx % 4) * (isDesktop ? 0.03 : 0.02),
            ease: 'power2.out',
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              once: true,
              fastScrollEnd: true
            }
          }
        );
      });

      // 3. Cards & containers
      const cardEls = gsap.utils.toArray<HTMLElement>(
        '[data-gsap="card"], .bl-card, .bl-article-block, .esg-pillar-card, .ct-form-card, .tm-member-card, .tm-expertise-card, .tm-cert-card, .bl-author-card'
      );

      cardEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: cardOffset, scale: isDesktop ? 0.98 : 0.99, opacity: 0, force3D: true },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: baseDuration,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true,
              fastScrollEnd: true
            }
          }
        );
      });

      // 4. Media / figure reveals
      const mediaEls = gsap.utils.toArray<HTMLElement>(
        '[data-gsap="media"], .esg-pillar-media, .bl-figure-card, .bl-detail-figure'
      );

      mediaEls.forEach((el) => {
        gsap.fromTo(
          el,
          {
            ...(isDesktop
              ? { clipPath: 'inset(6% 0% 6% 0% round 1rem)', scale: 0.98 }
              : { y: 16 }),
            opacity: 0.25,
            force3D: true
          },
          {
            ...(isDesktop
              ? { clipPath: 'inset(0% 0% 0% 0% round 1rem)', scale: 1 }
              : { y: 0 }),
            opacity: 1,
            duration: isDesktop ? 0.68 : 0.44,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity,clipPath',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true,
              fastScrollEnd: true
            }
          }
        );
      });
    }
  );

  const refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, 120);

  return () => {
    window.clearTimeout(refreshTimer);
    mm.revert();
  };
}
