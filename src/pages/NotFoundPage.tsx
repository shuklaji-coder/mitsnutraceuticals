import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

export const NotFoundPage: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-32 pb-24 sm:pt-40"
    >
      <div className="mx-auto max-w-xl px-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0F3D2E] text-[#B8934A]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#7A5C22]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-4xl font-normal text-[#14201B] sm:text-5xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#46544E]">
          The page you&apos;re looking for may have moved. Explore our formulations or return to the
          Mits Nutraceuticals home page.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/18 bg-white px-6 py-3 text-sm font-medium text-[#14201B]"
          >
            <ShoppingBag className="h-4 w-4 text-[#0F3D2E]" />
            <span>Browse Products</span>
          </Link>
        </div>
      </div>
    </motion.main>
  );
};
