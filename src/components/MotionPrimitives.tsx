import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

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
}

/**
 * Scroll-triggered fade-up with 80ms stagger support, animating only transform & opacity.
 */
export const ScrollFadeUp: React.FC<ScrollFadeUpProps> = ({
  children,
  className = '',
  index = 0,
  delay,
}) => {
  const prefersReduced = useReducedMotion();
  const computedDelay = delay !== undefined ? delay : index * 0.08;

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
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
