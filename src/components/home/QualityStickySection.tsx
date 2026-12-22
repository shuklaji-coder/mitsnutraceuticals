import React, { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { ClipboardCheck } from 'lucide-react';
import { QUALITY_STEPS } from '../../data/mitsData';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';
import { SmartImage } from '../SmartImage';

export const QualityStickySection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepsListRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const currentStep = QUALITY_STEPS[activeIndex];

  const { scrollYProgress } = useScroll({
    target: stepsListRef,
    offset: ['start 75%', 'end 65%'],
  });
  const spineProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      aria-labelledby="quality-heading"
      className="border-t border-[#14201B]/10 bg-[#EFEAE0]/50 py-20 sm:py-24 lg:py-[132px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Quality Architecture
            </span>
            <h2
              id="quality-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-5xl"
            >
              Four disciplined stages of care
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#B8934A]/40 bg-[#F7F4ED] px-4 py-2 text-xs font-medium text-[#14201B] lg:self-auto">
            <ClipboardCheck className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
            <span>Process steps marked for client verification</span>
          </div>
        </ScrollFadeUp>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Visual Frame (Desktop) */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-[24px] border border-[#14201B]/10 bg-[#F7F4ED] p-3 shadow-[0_14px_40px_-18px_rgba(15,61,46,0.14)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.stepNumber}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="will-change-transform"
                  >
                    <SmartImage
                      src={currentStep.image}
                      alt={currentStep.imageAlt}
                      aspectClass="aspect-[16/11] rounded-[16px]"
                      conceptLabel={currentStep.image === '/images/product.png'}
                      badgeText={`Stage ${currentStep.stepNumber} · ${currentStep.verificationNote}`}
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center justify-between gap-4 px-3 pt-4 pb-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7A5C22]">
                      {currentStep.stepNumber} · {currentStep.title}
                    </p>
                    <p className="mt-0.5 font-serif text-lg text-[#14201B]">
                      {currentStep.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#DCE5DC]/70 px-3 py-1 text-[11px] font-medium text-[#0F3D2E]">
                    {currentStep.verificationNote}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Step Vertical Progression with Scroll-Synced Timeline Spine */}
          <div ref={stepsListRef} className="relative flex flex-col gap-5 lg:col-span-6 lg:pl-6">
            {/* Scroll-linked vertical spine on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 bottom-4 left-0 hidden w-[3px] overflow-hidden rounded-full bg-[#14201B]/10 lg:block"
            >
              <motion.div
                style={{ scaleY: prefersReduced ? 1 : spineProgress }}
                className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#0F3D2E] via-[#B8934A] to-[#0F3D2E] will-change-transform"
              />
            </div>
            {QUALITY_STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <motion.button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  onViewportEnter={() => setActiveIndex(index)}
                  viewport={{ amount: 0.55 }}
                  whileHover={prefersReduced ? undefined : { x: 6 }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                  aria-current={isActive ? 'step' : undefined}
                  className={`relative w-full overflow-hidden rounded-[20px] border p-5 text-left transition-colors duration-300 will-change-transform sm:p-8 ${
                    isActive
                      ? 'border-[#0F3D2E]/35 bg-[#F7F4ED] shadow-[0_14px_38px_-14px_rgba(15,61,46,0.16)]'
                      : 'border-[#14201B]/10 bg-[#F7F4ED]/65 hover:bg-[#F7F4ED]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="quality-active-bar"
                      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                      className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-[#0F3D2E]"
                    />
                  )}
                  <div className="mb-4 lg:hidden">
                    <SmartImage
                      src={step.image}
                      alt={step.imageAlt}
                      aspectClass="aspect-[16/10] rounded-[14px]"
                      conceptLabel={step.image === '/images/product.png'}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-serif text-2xl font-normal text-[#0F3D2E]">
                      {step.stepNumber}
                    </span>
                    <span className="rounded-full border border-[#14201B]/12 bg-[#EFEAE0] px-3 py-1 text-[11px] font-medium text-[#46544E]">
                      {step.verificationNote}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-medium text-[#14201B]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#0F3D2E]">{step.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#46544E]">{step.summary}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
