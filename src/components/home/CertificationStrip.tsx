import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award } from 'lucide-react';
import { CERTIFICATIONS } from '../../data/mitsData';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';

export const CertificationStrip: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Quality and regulatory certifications"
      className="border-y border-[#14201B]/10 bg-[#EFEAE0]/55 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0F3D2E]">
            <Award className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
            <span>Certified Quality Standards</span>
          </div>
          <p className="text-xs text-[#46544E]">
            Documentation & certificate copies available on institutional request.
          </p>
        </ScrollFadeUp>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CERTIFICATIONS.map((cert, index) => (
            <motion.div
              key={cert.code}
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 18, scale: 0.96 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: prefersReduced ? 0 : 0.5,
                delay: prefersReduced ? 0 : index * 0.06,
                ease: EDITORIAL_EASE,
              }}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.02 }}
              className="will-change-transform"
            >
              <div className="flex h-full flex-col justify-between rounded-[16px] border border-[#14201B]/10 bg-[#F7F4ED] p-4 shadow-[0_6px_20px_-10px_rgba(15,61,46,0.08)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-base font-medium text-[#14201B]">
                    {cert.label}
                  </span>
                  <motion.span
                    animate={
                      prefersReduced
                        ? undefined
                        : { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
                    }
                    transition={{
                      duration: 2.8,
                      delay: index * 0.3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="h-2 w-2 shrink-0 rounded-full bg-[#B8934A] will-change-transform"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-2 text-xs leading-snug text-[#46544E]">{cert.scope}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
