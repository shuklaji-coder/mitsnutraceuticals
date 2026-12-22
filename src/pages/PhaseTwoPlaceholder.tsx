import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Layers } from 'lucide-react';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

interface PhaseTwoPlaceholderProps {
  title: string;
  description: string;
}

export const PhaseTwoPlaceholder: React.FC<PhaseTwoPlaceholderProps> = ({
  title,
  description,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-32 pb-24 sm:pt-40 sm:pb-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-[24px] border border-[#14201B]/12 bg-[#EFEAE0]/60 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F3D2E] text-[#F7F4ED]">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="mt-5 inline-block rounded-full border border-[#B8934A]/40 bg-[#F7F4ED] px-3.5 py-1 text-xs font-medium text-[#0F3D2E]">
            Phase 2 · Pending Home Approval
          </span>
          <h1 className="mt-4 font-serif text-3xl font-normal text-[#14201B] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#46544E]">{description}</p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Home page preview</span>
            </Link>
          </div>
        </div>
      </div>
    </motion.main>
  );
};
