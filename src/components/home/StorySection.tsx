import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { AnimatedCounter, EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';
import { SmartImage } from '../SmartImage';

export const StorySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 24,
    restDelta: 0.001,
  });

  const photoY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [-18, 18]);
  const sinceTextY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [18, -14]);
  const narrativeY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [28, -14]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="py-20 sm:py-24 lg:py-[132px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Large Image with Scroll Parallax & "Since 2013" Editorial Overlay */}
          <ScrollFadeUp className="lg:col-span-7">
            <motion.div
              style={{ y: photoY }}
              className="relative overflow-hidden rounded-[24px] border border-[#14201B]/10 shadow-[0_18px_52px_-20px_rgba(15,61,46,0.2)] will-change-transform"
            >
              <SmartImage
                src="/images/since-2013.jpg"
                alt="Mits Nutraceuticals Pvt. Ltd. — Since 2013, senior Indian grandfather enjoying a nutrition drink with family"
                aspectClass="aspect-[1024/712]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14201B]/68 via-transparent to-transparent"
              />
              <motion.div
                style={{ y: sinceTextY }}
                initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: prefersReduced ? 0 : 0.7, ease: EDITORIAL_EASE }}
                className="absolute inset-x-0 bottom-0 p-5 will-change-transform sm:p-8"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DCE5DC]">
                  Vasai (W) · Palghar
                </span>
                <p className="mt-1 font-serif text-4xl font-normal tracking-tight text-[#F7F4ED] sm:text-5xl lg:text-6xl">
                  Since 2013
                </p>
              </motion.div>
            </motion.div>
          </ScrollFadeUp>

          {/* Editorial Narrative */}
          <motion.div style={{ y: narrativeY }} className="will-change-transform lg:col-span-5">
            <ScrollFadeUp index={1}>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
                Our Heritage
              </span>
              <h2
                id="story-heading"
                className="mt-3 font-serif text-3xl font-normal leading-[1.12] tracking-tight text-[#14201B] sm:text-4xl lg:text-[44px]"
              >
                Built for clinical trust, from hospital ward to family table.
              </h2>
            </ScrollFadeUp>

            <ScrollFadeUp index={2}>
              <p className="mt-5 text-base leading-relaxed text-[#46544E]">
                Founded in 2013 and headquartered in Vasai (W), Mits Nutraceuticals Pvt. Ltd.
                focuses on research-oriented clinical nutrition across protein recovery, intensive
                care, diabetes, renal, maternal, bone, and daily wellness.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#46544E]">
                Every formulation conversation begins with clinicians, dietitians, and hospital
                teams—supporting clear nutritional protocols for patients and caregivers.
              </p>
            </ScrollFadeUp>

            <ScrollFadeUp index={3}>
              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-[#14201B]/10 pt-6">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-[#46544E]">
                    Founded
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-[#0F3D2E]">
                    <AnimatedCounter from={1990} value={2013} durationMs={1100} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-[#46544E]">
                    Focus
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-[#0F3D2E]">Clinical Nutrition</dd>
                </div>
              </dl>

              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/18 bg-[#F7F4ED] px-6 py-3 text-sm font-medium text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
                >
                  <span>Read our story & certifications</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </ScrollFadeUp>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
