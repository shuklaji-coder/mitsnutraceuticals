import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { EDITORIAL_EASE } from '../MotionPrimitives';

interface HeroSlide {
  id: string;
  productName: string;
  category: string;
  caption: string;
  image: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'mitspro-2',
    productName: 'MITSPRO 2.0',
    category: 'Protein',
    caption: 'High calorie & high protein',
    image: '/images/slide-mitspro-2.jpg',
    alt: 'MITSPro 2.0 Protein Powder — Complete nutrition for all age groups',
  },
  {
    id: 'primimom',
    productName: 'PRIMIMOM',
    category: 'Pregnancy',
    caption: 'Nutrition for mother & baby',
    image: '/images/slide-primimom.jpg',
    alt: 'Primi Mom Protein Powder — Nutrition for a healthy mother and baby',
  },
  {
    id: 'mitspro-peptide',
    productName: 'MITSPRO PEPTIDE',
    category: 'Critical Care',
    caption: 'Semi-elemental clinical formula',
    image: '/images/slide-peptide.jpg',
    alt: 'MitsPro PEPTIDE — Complete semi-elemental clinical formula',
  },
  {
    id: 'mitspro-lc',
    productName: 'MITSPRO LC',
    category: 'Daily Wellness',
    caption: 'Low calorie nutrition formula',
    image: '/images/slide-lc.jpg',
    alt: 'MITSPro LC — Low calorie nutrition formulation',
  },
];

const SLIDE_INTERVAL_MS = 2000;

export const HeroSection: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [0, 56]);
  const stageScale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [1, 0.975]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.9], prefersReduced ? [1, 1] : [1, 0.65]);

  useEffect(() => {
    if (prefersReduced || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [prefersReduced, isPaused]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      ref={heroRef}
      aria-roledescription="carousel"
      aria-label="Featured MITSPro formulations slideshow"
      className="relative w-full overflow-hidden bg-[#F7F4ED] pt-[74px] pb-8 sm:pt-[84px] lg:h-[100svh] lg:min-h-[680px] lg:max-h-[1040px] lg:pt-0 lg:pb-0"
    >
      {/* ================= DESKTOP FULL-SCREEN STAGE (100svh) ================= */}
      <motion.div
        style={{ y: stageY, scale: stageScale, opacity: stageOpacity }}
        className="hidden will-change-transform lg:block lg:h-full lg:w-full"
      >
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={currentSlide.id}
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, x: 32, scale: 1.025 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, x: -24, scale: 0.985 }
            }
            transition={{
              duration: prefersReduced ? 0 : 0.6,
              ease: EDITORIAL_EASE,
            }}
            className="absolute inset-0 h-full w-full will-change-transform"
          >
            <img
              src={currentSlide.image}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-75 blur-2xl"
            />
            <div className="relative z-10 flex h-full w-full items-center justify-center px-0 pt-[68px] pb-[72px]">
              <motion.img
                key={`hero-img-${currentSlide.id}`}
                src={currentSlide.image}
                alt={currentSlide.alt}
                loading="eager"
                decoding="sync"
                initial={prefersReduced ? false : { scale: 1.03 }}
                animate={{ scale: 1 }}
                transition={{ duration: 2.1, ease: EDITORIAL_EASE }}
                className="h-full w-full object-contain drop-shadow-[0_18px_40px_rgba(20,32,27,0.16)] will-change-transform"
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#14201B]/20 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#14201B]/45 via-[#14201B]/14 to-transparent"
            />
          </motion.div>
        </AnimatePresence>

        {/* Desktop Compact Floating Controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-6">
          <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-[#F7F4ED]/35 bg-[#F7F4ED]/92 px-3.5 py-1.5 shadow-[0_16px_40px_-14px_rgba(20,32,27,0.32)] backdrop-blur-md">
            <div className="flex items-center gap-1.5 pl-1" aria-label="Slide indicators">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${slide.productName}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      active ? 'w-6 bg-[#0F3D2E]' : 'w-2 bg-[#14201B]/25 hover:bg-[#0F3D2E]/50'
                    }`}
                  />
                );
              })}
            </div>

            <span className="h-4 w-px bg-[#14201B]/12" aria-hidden="true" />

            <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#EFEAE0]/80 p-0.5">
              <motion.button
                type="button"
                onClick={goPrev}
                whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                aria-label="Previous slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#14201B] transition-colors hover:bg-[#DCE5DC] focus-visible:outline-offset-0"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                aria-label={isPaused ? 'Resume 2-second slideshow' : 'Pause slideshow'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0F3D2E] transition-colors hover:bg-[#DCE5DC] focus-visible:outline-offset-0"
              >
                {isPaused ? (
                  <Play className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                )}
              </motion.button>
              <motion.button
                type="button"
                onClick={goNext}
                whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                aria-label="Next slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#14201B] transition-colors hover:bg-[#DCE5DC] focus-visible:outline-offset-0"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ================= MOBILE & TABLET CLEAN EDITORIAL FLOW (< lg) ================= */}
      <div className="lg:hidden">
        {/* Edge-to-Edge Full-Width Zero-Gap Slideshow Frame */}
        <div className="w-full">
          <div className="relative overflow-hidden border-y border-[#14201B]/10 bg-[#EFEAE0] shadow-[0_14px_36px_-14px_rgba(15,61,46,0.18)] sm:mx-6 sm:rounded-[20px] sm:border">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECECD8]/70 sm:aspect-[3/2]">
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={`mob-${currentSlide.id}`}
                  initial={
                    prefersReduced ? { opacity: 1 } : { opacity: 0, x: 24, scale: 1.02 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20, scale: 0.99 }
                  }
                  transition={{
                    duration: prefersReduced ? 0 : 0.5,
                    ease: EDITORIAL_EASE,
                  }}
                  className="absolute inset-0 will-change-transform"
                >
                  <img
                    src={currentSlide.image}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
                  />
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.alt}
                    loading="eager"
                    decoding="sync"
                    className={`relative z-10 h-full w-full ${
                      currentSlide.id === 'mitspro-2' || currentSlide.id === 'primimom'
                        ? 'object-cover'
                        : 'object-contain'
                    }`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Clean Strip Under Photo: Concept Label + Playback Controls */}
            <div className="flex items-center justify-between gap-2 border-t border-[#14201B]/8 bg-[#F7F4ED]/95 px-3.5 py-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#14201B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8934A]" aria-hidden="true" />
                <span>Featured · {currentSlide.productName}</span>
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#14201B]/12 bg-[#F7F4ED] text-[#14201B]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0F3D2E]/20 bg-[#DCE5DC]/70 text-[#0F3D2E]"
                >
                  {isPaused ? (
                    <Play className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#14201B]/12 bg-[#F7F4ED] text-[#14201B]"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
