import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface PreloaderProps {
  onComplete?: () => void;
}

const BRAND_TITLE = 'Mits Nutraceuticals';

const STATUS_STAGES = [
  'Research-Oriented Formulations',
  'WHO-GMP & ISO Standards',
  'Nutrition, Guided by Science',
];

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);
  const [percent, setPercent] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const duration = 1750;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextPercent = Math.round(eased * 100);
      setPercent(nextPercent);

      if (progress < 0.38) {
        setStageIndex(0);
      } else if (progress < 0.76) {
        setStageIndex(1);
      } else {
        setStageIndex(2);
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration + 260);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
    };
  }, [prefersReduced, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Mits Nutraceuticals"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.78, ease: EDITORIAL_EASE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden pointer-events-auto"
        >
          {/* Split Architectural Curtains (Top & Bottom) that part cleanly on exit */}
          <motion.div
            aria-hidden="true"
            initial={{ y: '0%' }}
            exit={{
              y: '-100%',
              transition: { duration: 0.75, ease: EDITORIAL_EASE },
            }}
            className="absolute inset-x-0 top-0 h-1/2 bg-[#0F3D2E] will-change-transform"
          />
          <motion.div
            aria-hidden="true"
            initial={{ y: '0%' }}
            exit={{
              y: '100%',
              transition: { duration: 0.75, ease: EDITORIAL_EASE },
            }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0F3D2E] will-change-transform"
          />

          {/* Center Hairline Gold Seam Flash right before curtains part */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: [0, 0.7, 0.25] }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute top-1/2 inset-x-0 z-10 h-[1px] origin-center bg-gradient-to-r from-transparent via-[#B8934A] to-transparent will-change-transform"
          />

          {/* Ambient Breathing Radial Glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: [0.15, 0.32, 0.22], scale: [0.85, 1.12, 1] }}
            exit={{ opacity: 0, scale: 1.25, transition: { duration: 0.45 } }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,_#B8934A_0%,_transparent_68%)] blur-3xl will-change-transform"
          />

          {/* Top Editorial Bar */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24, transition: { duration: 0.35, ease: EDITORIAL_EASE } }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            className="relative z-20 flex items-center gap-2.5 pt-10 text-[11px] font-medium uppercase tracking-[0.24em] text-[#DCE5DC]/85"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#B8934A]" aria-hidden="true" />
            <span>Est. 2013 · Vasai (W)</span>
          </motion.div>

          {/* Center Kinetic Crest + Staggered Letter Reveal */}
          <motion.div
            exit={{
              opacity: 0,
              scale: 0.92,
              transition: { duration: 0.35, ease: EDITORIAL_EASE },
            }}
            className="relative z-20 flex flex-col items-center px-6 text-center will-change-transform"
          >
            <div className="relative flex h-28 w-28 items-center justify-center">
              {/* Expanding Radar/Science Pulse Rings */}
              {[0, 1].map((ring) => (
                <motion.span
                  key={ring}
                  aria-hidden="true"
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: [0.7, 1.55], opacity: [0.55, 0] }}
                  transition={{
                    duration: 1.5,
                    delay: ring * 0.65,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute inset-2 rounded-full border border-[#B8934A]/55 will-change-transform"
                />
              ))}

              {/* Outer Clockwise Dotted Gold Orbit */}
              <motion.svg
                width="112"
                height="112"
                viewBox="0 0 112 112"
                fill="none"
                aria-hidden="true"
                initial={{ rotate: 0, opacity: 0, scale: 0.85 }}
                animate={{ rotate: 360, opacity: 1, scale: 1 }}
                transition={{
                  rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
                  opacity: { duration: 0.5 },
                  scale: { duration: 0.6, ease: EDITORIAL_EASE },
                }}
                className="absolute inset-0 will-change-transform"
              >
                <circle
                  cx="56"
                  cy="56"
                  r="52"
                  stroke="#B8934A"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="5 7"
                />
              </motion.svg>

              {/* Inner Counter-Clockwise Sage Arc */}
              <motion.svg
                width="88"
                height="88"
                viewBox="0 0 88 88"
                fill="none"
                aria-hidden="true"
                initial={{ rotate: 0, opacity: 0 }}
                animate={{ rotate: -360, opacity: 1 }}
                transition={{
                  rotate: { duration: 7, repeat: Infinity, ease: 'linear' },
                  opacity: { duration: 0.5, delay: 0.1 },
                }}
                className="absolute will-change-transform"
              >
                <circle
                  cx="44"
                  cy="44"
                  r="41"
                  stroke="#DCE5DC"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                  strokeDasharray="48 180"
                  strokeLinecap="round"
                />
              </motion.svg>

              {/* Center Emblem Pop & Gentle Float */}
              <motion.svg
                width="54"
                height="54"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 220,
                  damping: 18,
                  delay: 0.12,
                }}
                className="relative z-10 will-change-transform"
              >
                <rect
                  x="1"
                  y="1"
                  width="34"
                  height="34"
                  rx="10"
                  fill="#0A2A20"
                  fillOpacity="0.55"
                  stroke="#F7F4ED"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <path
                  d="M9.5 25V12.5C9.5 11.4 10.75 10.8 11.6 11.5L18 16.8L24.4 11.5C25.25 10.8 26.5 11.4 26.5 12.5V25"
                  stroke="#F7F4ED"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.circle
                  cx="18"
                  cy="23.5"
                  r="2.4"
                  fill="#B8934A"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.35, 1], opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.45, ease: EDITORIAL_EASE }}
                />
              </motion.svg>
            </div>

            {/* Letter-by-Letter Staggered Wordmark */}
            <h2
              aria-label={BRAND_TITLE}
              className="mt-6 flex flex-wrap justify-center overflow-hidden font-serif text-3xl font-normal tracking-tight text-[#F7F4ED] sm:text-5xl"
            >
              {BRAND_TITLE.split('').map((char, idx) => (
                <motion.span
                  key={idx}
                  initial={{ y: '115%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.22 + idx * 0.024,
                    ease: EDITORIAL_EASE,
                  }}
                  className="inline-block will-change-transform"
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </h2>

            {/* Animated Expanding Gold Divider */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.55, ease: EDITORIAL_EASE }}
              className="mt-4 h-[1px] w-40 origin-center bg-gradient-to-r from-transparent via-[#B8934A] to-transparent will-change-transform"
            />

            {/* Cycling Status Stage Text */}
            <div className="mt-3 h-5 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={stageIndex}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="text-xs font-medium uppercase tracking-[0.2em] text-[#DCE5DC]/90 will-change-transform"
                >
                  {STATUS_STAGES[stageIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Bottom Progress Bar + Counter */}
          <motion.div
            exit={{ opacity: 0, y: 24, transition: { duration: 0.35, ease: EDITORIAL_EASE } }}
            className="relative z-20 w-full max-w-xs px-6 pb-10 will-change-transform"
          >
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] text-[#DCE5DC]/85">
              <span>CLINICAL NUTRITION</span>
              <span className="font-serif text-sm tabular-nums text-[#F7F4ED]">{percent}%</span>
            </div>
            <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-[#F7F4ED]/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.75, ease: EDITORIAL_EASE }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#DCE5DC] via-[#B8934A] to-[#F7F4ED] will-change-transform"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
