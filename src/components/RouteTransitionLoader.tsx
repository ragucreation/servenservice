'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function RouteTransitionLoader() {
  const pathname = usePathname();
  const router = useRouter();
  const targetPathRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Prefetch internal links on hover for instant arrival after the 0.7s squirrel run
  useEffect(() => {
    const onPointerEnter = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/')) return;
      router.prefetch(href);
    };

    document.addEventListener('pointerenter', onPointerEnter, true);
    return () => document.removeEventListener('pointerenter', onPointerEnter, true);
  }, [router]);

  // Intercept internal link clicks so the squirrel GIF shows for 0.7s BEFORE arriving at the target page
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;
      if (
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#')
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const nextPath = url.pathname + url.search + url.hash;
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      if (targetPathRef.current) return;
      targetPathRef.current = url.pathname;
      clearTimers();

      router.prefetch(nextPath);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const loadMs = reduced ? 180 : 700;

      setExiting(false);
      setVisible(true);

      const navTimer = window.setTimeout(() => {
        router.push(nextPath);
      }, loadMs);

      const safetyTimer = window.setTimeout(() => {
        setExiting(true);
        const hideTimer = window.setTimeout(() => {
          setVisible(false);
          setExiting(false);
          targetPathRef.current = null;
        }, 280);
        timersRef.current.push(hideTimer);
      }, 6000);

      timersRef.current.push(navTimer, safetyTimer);
    };

    document.addEventListener('click', onDocumentClick, true);
    return () => {
      document.removeEventListener('click', onDocumentClick, true);
      clearTimers();
    };
  }, [router]);

  // Fade out smoothly only AFTER the destination pathname has actually arrived
  useEffect(() => {
    if (!targetPathRef.current) return;
    if (pathname !== targetPathRef.current) return;

    clearTimers();
    targetPathRef.current = null;

    const settleTimer = window.setTimeout(() => {
      setExiting(true);
      const hideTimer = window.setTimeout(() => {
        setVisible(false);
        setExiting(false);
      }, 260);
      timersRef.current.push(hideTimer);
    }, 90);

    timersRef.current.push(settleTimer);
  }, [pathname]);

  if (!visible) return null;

  return (
    <div className={`route-loader ${exiting ? 'is-exiting' : ''}`} aria-hidden="true">
      <img
        src="/squirrel-running.gif"
        alt=""
        className="route-loader-gif"
      />
    </div>
  );
}
