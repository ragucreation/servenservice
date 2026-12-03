'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function PageLoader() {
  const [done, setDone] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const lightCurtainRef = useRef<HTMLDivElement>(null);
  const darkCurtainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const t = window.setTimeout(() => setDone(true), 260);
      return () => window.clearTimeout(t);
    }

    const tl = gsap.timeline({
      onComplete: () => setDone(true)
    });

    // 1. Smooth GPU progress bar fill (zero React re-renders per frame)
    tl.fromTo(
      barFillRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.05,
        ease: 'power2.out',
        force3D: true
      }
    )
      // 2. Lift & fade the milky-white squirrel loader
      .to(
        centerRef.current,
        {
          y: -28,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          force3D: true
        },
        '+=0.05'
      )
      // 3. GPU-composited light-green & deep-green curved wave curtains sweep up
      .fromTo(
        lightCurtainRef.current,
        { yPercent: 100 },
        {
          yPercent: -105,
          duration: 0.88,
          ease: 'power3.inOut',
          force3D: true
        },
        '-=0.18'
      )
      .fromTo(
        darkCurtainRef.current,
        { yPercent: 100 },
        {
          yPercent: -105,
          duration: 0.82,
          ease: 'power3.inOut',
          force3D: true
        },
        '-=0.76'
      )
      // 4. Reveal the Home page cleanly behind the sweeping green waves
      .to(
        rootRef.current,
        {
          opacity: 0,
          duration: 0.28,
          ease: 'power2.out',
          onStart: () => {
            if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
          }
        },
        '-=0.42'
      );

    return () => {
      tl.kill();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="site-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div ref={centerRef} className="site-loader-center">
        <img
          src="/squirrel.svg"
          alt="Serven Services"
          className="site-loader-squirrel"
          width={88}
          height={88}
        />

        <div className="site-loader-bar-track" aria-hidden="true">
          <div ref={barFillRef} className="site-loader-bar-fill" />
        </div>
      </div>

      {/* Pre-curved GPU-composited light-green & deep-green wave curtains */}
      <div ref={lightCurtainRef} className="site-loader-curtain site-loader-curtain--light" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="site-loader-wave-cap">
          <path d="M0,120 C360,0 1080,0 1440,120 L1440,120 L0,120 Z" fill="#9ee0a7" />
        </svg>
        <div className="site-loader-curtain-body site-loader-curtain-body--light" />
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="site-loader-wave-tail">
          <path d="M0,0 L1440,0 L1440,0 C1080,120 360,120 0,0 Z" fill="#9ee0a7" />
        </svg>
      </div>

      <div ref={darkCurtainRef} className="site-loader-curtain site-loader-curtain--dark" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="site-loader-wave-cap">
          <path d="M0,120 C360,0 1080,0 1440,120 L1440,120 L0,120 Z" fill="#1f5530" />
        </svg>
        <div className="site-loader-curtain-body site-loader-curtain-body--dark" />
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="site-loader-wave-tail">
          <path d="M0,0 L1440,0 L1440,0 C1080,120 360,120 0,0 Z" fill="#1f5530" />
        </svg>
      </div>
    </div>
  );
}
