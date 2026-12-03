'use client';

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useInView, useReducedMotion, type Transition } from 'framer-motion';
import styles from './InViewTitle.module.css';

export type InViewTitleVariant = 'word' | 'line' | 'blur' | 'tracking' | 'wipe';

export interface InViewTitleProps {
  text: string;
  variant?: InViewTitleVariant;
  as?: 'h1' | 'h2' | 'h3';
  lines?: string[];
  className?: string;
  id?: string;
  once?: boolean;
}

const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const FALLBACK_MS = 2200;
const lateBoot = typeof window !== 'undefined' && performance.now() > FALLBACK_MS;

const ENTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const STANDARD_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];
const TRACK_EM = 0.06;

function reveal(instant: boolean, visible: boolean, delay: number, settle = 0.72): Transition {
  if (instant) return { duration: 0 };
  if (!visible) return { duration: 0.28, ease: STANDARD_EASE };
  const track = (duration: number, ease = ENTER_EASE) => ({ duration, delay, ease });
  return {
    y: track(settle),
    x: track(settle),
    '--wipe': track(settle, STANDARD_EASE),
    filter: track(settle * 0.78),
    opacity: track(settle * 0.56, STANDARD_EASE)
  };
}

export function InViewTitle({
  text,
  variant = 'blur',
  as = 'h2',
  lines,
  className,
  id,
  once = true
}: InViewTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, amount: 0.14 });
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    if (inView || passed) return;
    const revealPassedTitle = () => {
      if (ref.current && ref.current.getBoundingClientRect().top < 0) setPassed(true);
    };
    revealPassedTitle();
    window.addEventListener('scroll', revealPassedTitle, { passive: true });
    return () => window.removeEventListener('scroll', revealPassedTitle);
  }, [inView, passed]);

  const prefersReduced = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  const [serverRendered] = useState(!hydrated);
  const reduced = hydrated && prefersReduced;
  const late = hydrated && serverRendered && lateBoot;
  const visible = Boolean(reduced || late || inView || passed);
  const instant = Boolean(reduced || late);

  const Tag = as;
  const wrapperClass = [styles.wrap, hydrated ? '' : styles.pending]
    .filter(Boolean)
    .join(' ');
  const words = text.split(' ').filter(Boolean);
  const step = Math.min(0.055, 0.36 / Math.max(words.length, 1));

  if (variant === 'word') {
    return (
      <div ref={ref} className={wrapperClass}>
        <Tag id={id} className={className} aria-label={text}>
          {words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <span className={styles.clip} aria-hidden="true">
                <motion.span
                  className={styles.part}
                  initial={false}
                  animate={visible ? { y: '0em', opacity: 1 } : { y: '0.9em', opacity: 0 }}
                  transition={reveal(instant, visible, index * step)}
                >
                  {word}
                </motion.span>
              </span>
              {index < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </Tag>
      </div>
    );
  }

  if (variant === 'line') {
    const titleLines = lines?.length ? lines : [text];
    return (
      <div ref={ref} className={wrapperClass}>
        <Tag id={id} className={className} aria-label={text}>
          {titleLines.map((line, index) => (
            <span className={styles.lineClip} aria-hidden="true" key={`${line}-${index}`}>
              <motion.span
                className={styles.part}
                initial={false}
                animate={visible ? { y: '0%', opacity: 1 } : { y: '112%', opacity: 0 }}
                transition={reveal(instant, visible, index * 0.1, 0.8)}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </Tag>
      </div>
    );
  }

  if (variant === 'blur') {
    return (
      <div ref={ref} className={wrapperClass}>
        <Tag id={id} className={className} aria-label={text}>
          {words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <motion.span
                className={`${styles.blurWord} ${styles.part}`}
                aria-hidden="true"
                initial={false}
                animate={
                  visible
                    ? { opacity: 1, y: '0em', filter: 'blur(0px)' }
                    : { opacity: 0, y: '0.2em', filter: 'blur(8px)' }
                }
                transition={reveal(instant, visible, index * step)}
              >
                {word}
              </motion.span>
              {index < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </Tag>
      </div>
    );
  }

  if (variant === 'tracking') {
    return (
      <div ref={ref} className={wrapperClass}>
        <Tag id={id} className={className} aria-label={text}>
          {words.map((word, index) => {
            const letters = Array.from(word);
            const center = (letters.length - 1) / 2;
            const delay = index * 0.04;
            return (
              <Fragment key={`${word}-${index}`}>
                <motion.span
                  className={`${styles.trackWord} ${styles.part}`}
                  aria-hidden="true"
                  initial={false}
                  animate={
                    visible
                      ? { opacity: 1, filter: 'blur(0px)' }
                      : { opacity: 0, filter: 'blur(4px)' }
                  }
                  transition={reveal(instant, visible, delay, 0.85)}
                >
                  {letters.map((letter, letterIndex) => (
                    <motion.span
                      key={letterIndex}
                      className={styles.part}
                      initial={false}
                      animate={{ x: visible ? '0em' : `${(center - letterIndex) * TRACK_EM}em` }}
                      transition={reveal(instant, visible, delay, 0.92)}
                    >
                      {letter}
                    </motion.span>
                  ))}
                </motion.span>
                {index < words.length - 1 ? ' ' : null}
              </Fragment>
            );
          })}
        </Tag>
      </div>
    );
  }

  // 'wipe' variant
  return (
    <div ref={ref} className={wrapperClass}>
      <motion.div
        className={`${styles.wipe} ${styles.part}`}
        initial={false}
        animate={visible ? { '--wipe': '0%', x: '0em' } : { '--wipe': '100%', x: '-0.12em' }}
        transition={reveal(instant, visible, 0, 0.85)}
      >
        <Tag id={id} className={className}>{text}</Tag>
      </motion.div>
    </div>
  );
}

export default InViewTitle;
