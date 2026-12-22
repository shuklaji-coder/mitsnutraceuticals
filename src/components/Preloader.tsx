import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface PreloaderProps {
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const duration = 1350;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic for silky counter progression
      const eased = 1 - Math.pow(1 - progress, 3);
      setPercent(Math.round(eased * 100));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration + 180);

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
          initial={{ y: '0%', opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.72, ease: EDITORIAL_EASE },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#0F3D2E] px-6 py-10 text-[#F7F4ED] will-change-transform"
        >
          {/* Subtle Ambient Radial Glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.28, scale: 1.05 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,_#B8934A_0%,_transparent_70%)] blur-3xl will-change-transform"
          />

          {/* Top Micro Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="relative z-10 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#DCE5DC]/80"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#B8934A]" aria-hidden="true" />
            <span>Mits Nutraceuticals Pvt. Ltd.</span>
          </motion.div>

          {/* Center Animated Crest + Wordmark */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              {/* Outer Rotating Thin Orbit Ring */}
              <motion.svg
                width="96"
                height="96"
                viewBox="0 0 96 96"
                fill="none"
                aria-hidden="true"
                initial={{ rotate: 0, opacity: 0 }}
                animate={{ rotate: 360, opacity: 1 }}
                transition={{
                  rotate: { duration: 9, repeat: Infinity, ease: 'linear' },
                  opacity: { duration: 0.4 },
                }}
                className="absolute inset-0 will-change-transform"
              >
                <circle
                  cx="48"
                  cy="48"
                  r="45"
                  stroke="#B8934A"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                />
              </motion.svg>

              {/* Brand Mark Crest with GPU-composited scale + opacity reveal */}
              <motion.svg
                width="56"
                height="56"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                initial={{ scale: 0.72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                className="will-change-transform"
              >
                <rect
                  x="1"
                  y="1"
                  width="34"
                  height="34"
                  rx="10"
                  stroke="#F7F4ED"
                  strokeOpacity="0.35"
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
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.45, delay: 0.45, ease: EDITORIAL_EASE }}
                />
              </motion.svg>
            </div>

            <div className="mt-6 overflow-hidden">
              <motion.p
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.25, ease: EDITORIAL_EASE }}
                className="font-serif text-3xl font-normal tracking-tight text-[#F7F4ED] will-change-transform sm:text-4xl"
              >
                Mits Nutraceuticals
              </motion.p>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EDITORIAL_EASE }}
              className="mt-2 text-xs tracking-[0.18em] uppercase text-[#DCE5DC]/85"
            >
              Nutrition, guided by science · Est. 2013
            </motion.p>
          </div>

          {/* Bottom Progress Bar + Percentage Counter */}
          <div className="relative z-10 w-full max-w-xs">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-wider text-[#DCE5DC]/85">
              <span>CLINICAL NUTRITION</span>
              <span className="tabular-nums text-[#F7F4ED]">{percent}%</span>
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#F7F4ED]/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.35, ease: EDITORIAL_EASE }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#DCE5DC] via-[#B8934A] to-[#F7F4ED] will-change-transform"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
