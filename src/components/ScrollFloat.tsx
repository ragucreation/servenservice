'use client';

import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { configureGsap } from '@/lib/gsapReveals';

gsap.registerPlugin(ScrollTrigger);

type ScrollFloatProps = {
  children: string;
  id?: string;
  className?: string;
};

export default function ScrollFloat({ children, id, className = '' }: ScrollFloatProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  const chars = useMemo(() => {
    return children.split('').map((char, idx) => (
      <span className="scroll-float-char" key={idx}>
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));
  }, [children]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    configureGsap();
    const charElements = el.querySelectorAll('.scroll-float-char');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        charElements,
        {
          opacity: 0,
          yPercent: 65,
          scaleY: 1.25,
          transformOrigin: '50% 0%',
          force3D: true
        },
        {
          duration: 0.55,
          ease: 'power3.out',
          opacity: 1,
          yPercent: 0,
          scaleY: 1,
          stagger: 0.022,
          force3D: true,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [children]);

  return (
    <h2 ref={containerRef} id={id} className={`services-heading ${className}`}>
      <span className="scroll-float-text">{chars}</span>
    </h2>
  );
}
