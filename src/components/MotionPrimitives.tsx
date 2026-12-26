import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 26,
  mass: 0.8,
} as const;

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 190,
  damping: 24,
} as const;

interface LineRevealProps {
  lines: string[];
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delayBase?: number;
  id?: string;
}

/**
 * Line-by-line headline reveal (700ms duration, transform + opacity only).
 */
export const HeadlineLineReveal: React.FC<LineRevealProps> = ({
  lines,
  className = '',
  as = 'h1',
  delayBase = 0.05,
  id,
}) => {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  return (
    <Tag id={id} className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block will-change-transform"
            initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: '105%' }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReduced ? 0 : 0.7,
              delay: prefersReduced ? 0 : delayBase + idx * 0.08,
              ease: EDITORIAL_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface ScrollFadeUpProps {
  children: React.ReactNode;
  className?: string;
  index?: number;
  delay?: number;
  yOffset?: number;
}

/**
 * Scroll-triggered fade-up with 80ms stagger support, animating only transform & opacity.
 */
export const ScrollFadeUp: React.FC<ScrollFadeUpProps> = ({
  children,
  className = '',
  index = 0,
  delay,
  yOffset = 24,
}) => {
  const prefersReduced = useReducedMotion();
  const computedDelay = delay !== undefined ? delay : index * 0.08;

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: prefersReduced ? 0 : 0.65,
        delay: prefersReduced ? 0 : computedDelay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
};

interface ScrollRevealScaleProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Scroll-triggered gentle scale + fade reveal for visual cards and imagery.
 */
export const ScrollRevealScale: React.FC<ScrollRevealScaleProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={`will-change-transform ${className}`}
      initial={
        prefersReduced ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 18 }
      }
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: prefersReduced ? 0 : 0.7,
        delay: prefersReduced ? 0 : delay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedCounterProps {
  value: number;
  from?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  formatLocale?: boolean;
  className?: string;
}

/**
 * Smooth scroll-triggered count-up number animation.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  from = 0,
  durationMs = 1200,
  prefix = '',
  suffix = '',
  formatLocale = false,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : from);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (value - from) * eased);
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, prefersReduced, value, from, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatLocale ? display.toLocaleString('en-IN') : display}
      {suffix}
    </span>
  );
};

interface AmbientOrbProps {
  className?: string;
  duration?: number;
  delay?: number;
}

/**
 * Subtle floating ambient gradient orb for editorial depth.
 */
export const AmbientOrb: React.FC<AmbientOrbProps> = ({
  className = '',
  duration = 9,
  delay = 0,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div aria-hidden="true" className={`pointer-events-none ${className}`} />;
  }

  return (
    <motion.div
      aria-hidden="true"
      animate={{
        scale: [1, 1.09, 0.96, 1],
        y: [0, -14, 8, 0],
        opacity: [0.42, 0.65, 0.45, 0.42],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`pointer-events-none will-change-transform ${className}`}
    />
  );
};

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({ children, className = '' }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReduced ? 0 : 0.055,
            delayChildren: prefersReduced ? 0 : 0.04,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={{
        hidden: prefersReduced ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: prefersReduced ? 0 : 0.5,
            ease: EDITORIAL_EASE,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
};
