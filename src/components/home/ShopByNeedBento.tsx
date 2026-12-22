import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Info } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/mitsData';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';
import { SmartImage } from '../SmartImage';

const SPAN_CLASS_MAP: Record<string, string> = {
  'protein': 'md:col-span-1 lg:col-span-6 lg:row-span-2',
  'critical-care': 'md:col-span-1 lg:col-span-6',
  'diabetes': 'md:col-span-1 lg:col-span-3',
  'pregnancy': 'md:col-span-1 lg:col-span-3',
  'renal': 'md:col-span-1 lg:col-span-3',
  'bones-blood': 'md:col-span-1 lg:col-span-3',
  'daily-wellness': 'md:col-span-2 lg:col-span-6',
};

export const ShopByNeedBento: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });
  const leftColumnY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [22, -16]);
  const rightColumnY = useTransform(smoothScroll, [0, 1], prefersReduced ? [0, 0] : [36, -24]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="shop-by-need-heading"
      className="py-20 sm:py-24 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Therapeutic Focus
            </span>
            <h2
              id="shop-by-need-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-5xl"
            >
              Shop by clinical need
            </h2>
            <p className="mt-3 text-base text-[#46544E]">
              Seven focused nutrition categories designed for hospital protocols, outpatient
              guidance, and everyday recovery.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/45 px-4 py-2 text-xs font-medium text-[#0F3D2E] lg:self-auto">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Proposed category grouping — subject to client approval</span>
          </div>
        </ScrollFadeUp>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {PRODUCT_CATEGORIES.map((category, index) => {
            const isHero = category.id === 'protein';
            const isHorizontalOnDesktop =
              category.id === 'critical-care' || category.id === 'daily-wellness';

            const isLeft = index === 0 || index === 2 || index === 4;
            const parallaxStyle =
              index === 0
                ? { y: leftColumnY }
                : index === 1 || index === 3
                  ? { y: rightColumnY }
                  : undefined;

            return (
              <motion.div
                key={category.id}
                style={parallaxStyle}
                initial={
                  prefersReduced
                    ? { opacity: 1, x: 0, y: 0, scale: 1 }
                    : {
                        opacity: 0,
                        x: isLeft ? -22 : 22,
                        y: 34,
                        scale: 0.95,
                      }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: prefersReduced ? 0 : 0.7,
                  delay: prefersReduced ? 0 : index * 0.07,
                  ease: EDITORIAL_EASE,
                }}
                whileHover={prefersReduced ? undefined : { y: -6 }}
                className={`${SPAN_CLASS_MAP[category.id] ?? 'lg:col-span-4'} will-change-transform`}
              >
                <Link
                  to={`/products?category=${category.id}`}
                  className={`group relative flex h-full overflow-hidden rounded-[20px] border border-[#14201B]/10 bg-[#F7F4ED] shadow-[0_10px_34px_-14px_rgba(15,61,46,0.12)] transition-shadow duration-500 hover:shadow-[0_22px_48px_-16px_rgba(15,61,46,0.2)] ${
                    isHorizontalOnDesktop ? 'flex-col lg:flex-row' : 'flex-col'
                  } ${isHero ? 'lg:min-h-[560px]' : ''}`}
                >
                  <div
                    className={`relative overflow-hidden ${
                      isHorizontalOnDesktop
                        ? 'w-full lg:w-[46%] lg:shrink-0'
                        : isHero
                          ? 'w-full lg:flex-1'
                          : 'w-full'
                    }`}
                  >
                    <SmartImage
                      src={category.image}
                      alt={category.imageAlt}
                      aspectClass={
                        isHorizontalOnDesktop
                          ? 'aspect-square lg:h-full'
                          : isHero
                            ? 'aspect-square lg:h-full'
                            : 'aspect-square'
                      }
                      imgClassName="group-hover:scale-[1.06]"
                      conceptLabel={category.isConceptVisual}
                      badgeText={category.needLabel}
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-serif text-xl font-medium text-[#14201B] transition-colors duration-300 group-hover:text-[#0F3D2E] sm:text-2xl">
                          {category.name}
                        </h3>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#14201B]/10 bg-[#EFEAE0] text-[#0F3D2E] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-[#0F3D2E] group-hover:text-[#F7F4ED]">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#46544E]">
                        {category.shortDescription}
                      </p>
                    </div>

                    {category.isClinicalCategory && (
                      <p className="mt-4 text-[11px] font-medium text-[#0F3D2E]/85">
                        Use under medical supervision
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
