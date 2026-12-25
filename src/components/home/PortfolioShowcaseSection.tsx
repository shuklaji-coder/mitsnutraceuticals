import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { Maximize2, X, Sparkles, Plus, Check, ArrowUpRight } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { useEnquiry } from '../../context/EnquiryContext';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';

export const PortfolioShowcaseSection: React.FC = () => {
  const { products } = useCatalog();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string>(products[0]?.id ?? '');
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { addItem, hasItem } = useEnquiry();

  const activeProduct =
    products.find((p) => p.id === activeProductId) ?? products[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const frameScale = useTransform(
    smoothScroll,
    [0, 1],
    prefersReduced ? [1, 1] : [0.91, 1],
  );
  const frameOpacity = useTransform(
    smoothScroll,
    [0, 0.45],
    prefersReduced ? [1, 1] : [0.45, 1],
  );
  const frameY = useTransform(
    smoothScroll,
    [0, 1],
    prefersReduced ? [0, 0] : [48, 0],
  );
  const frameRotateX = useTransform(
    smoothScroll,
    [0, 1],
    prefersReduced ? [0, 0] : [6, 0],
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const isAdded = activeProduct ? hasItem(activeProduct.id) : false;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="portfolio-showcase-heading"
      className="pt-20 pb-6 sm:pt-24 sm:pb-8 lg:pt-[116px] lg:pb-10"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Complete Range Overview
            </span>
            <h2
              id="portfolio-showcase-heading"
              className="mt-2.5 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-[44px]"
            >
              The MITSPro formulation family
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#46544E] sm:text-base">
              Fifteen clinical and daily nutrition formulations across protein, critical care,
              diabetes, renal, maternal, bone, haematinic, and everyday wellness.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#14201B]/15 bg-[#EFEAE0]/80 px-4 py-2.5 text-xs font-medium text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/60 sm:self-auto"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
            <span>Inspect full size</span>
          </button>
        </ScrollFadeUp>

        {/* Scroll-driven 3D perspective animated showcase frame */}
        <motion.div
          style={{
            scale: frameScale,
            opacity: frameOpacity,
            y: frameY,
            rotateX: frameRotateX,
            transformPerspective: 1200,
          }}
          className="mt-8 will-change-transform"
        >
          <div className="group relative overflow-hidden rounded-[24px] border border-[#14201B]/12 bg-gradient-to-b from-[#EFEAE0]/90 to-[#F7F4ED] p-2.5 shadow-[0_24px_60px_-24px_rgba(15,61,46,0.2)] sm:p-4 lg:rounded-[28px]">
            <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-[#F7F4ED] lg:rounded-[20px]">
              <img
                src="/images/mitspro-range.jpg"
                alt="MITSPro complete clinical nutrition product range including MITSPro 2.0, MITSPro HP, MITSPro Fibre, MITSPro LC, MITSPro Diabetic, MITSPro Peptide, MITSPro G, MCT Oil, Renal, AB, Mytsocal, Mytsofer-XT, Sorovit, Primimom, and Plamopro-D"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
              />

              {/* Subtle floating corner badge */}
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute top-3 left-3 hidden items-center gap-1.5 rounded-full border border-[#0F3D2E]/15 bg-[#F7F4ED]/92 px-3 py-1 text-[11px] font-medium text-[#0F3D2E] shadow-sm backdrop-blur-sm sm:inline-flex"
              >
                <Sparkles className="h-3 w-3 text-[#B8934A]" aria-hidden="true" />
                <span>{products.length} Formulations · Unified Range</span>
              </motion.div>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-size MITSPro range overview"
                className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#0F3D2E]"
              />
            </div>

            {/* Interactive Quick-Inspect Formulation Strip */}
            <div className="mt-4 rounded-[16px] border border-[#14201B]/8 bg-[#F7F4ED]/90 p-3 sm:p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 lg:max-w-[62%]">
                  {products.map((product) => {
                    const selected = activeProduct && product.id === activeProduct.id;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setActiveProductId(product.id)}
                        className={`relative isolate shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected ? 'text-[#F7F4ED]' : 'text-[#46544E] hover:text-[#14201B]'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="showcase-product-pill"
                            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                            className="absolute inset-0 z-0 rounded-full bg-[#0F3D2E]"
                          />
                        )}
                        {!selected && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 z-0 rounded-full border border-[#14201B]/10 bg-[#EFEAE0]/70"
                          />
                        )}
                        <span className="relative z-10">{product.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Animated Active Product Readout */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProduct.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-[#14201B]/8 pt-3 lg:border-t-0 lg:pt-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-sm font-medium text-[#14201B]">
                          {activeProduct.name}
                        </span>
                        <span className="rounded-full bg-[#DCE5DC]/70 px-2 py-0.5 text-[10px] font-medium text-[#0F3D2E]">
                          {activeProduct.categoryName}
                        </span>
                        <span className="rounded-full bg-[#B8934A]/20 px-2 py-0.5 text-[10px] font-semibold text-[#7A5C22]">
                          ₹{activeProduct.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#46544E]">
                        {activeProduct.descriptor}
                        {activeProduct.clinicalSupervision
                          ? ' · Use under medical supervision'
                          : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addItem(activeProduct)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          isAdded
                            ? 'bg-[#DCE5DC] text-[#0F3D2E]'
                            : 'bg-[#0F3D2E] text-[#F7F4ED] hover:bg-[#0A2A20]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>In Cart</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                      <Link
                        to={`/products/${activeProduct.slug}`}
                        aria-label={`Inspect ${activeProduct.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#14201B]/12 text-[#14201B] hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Accessible Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Full-size MITSPro product range overview"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201B]/85 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={prefersReduced ? { scale: 1 } : { scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? { scale: 1 } : { scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl overflow-hidden rounded-[20px] border border-[#F7F4ED]/15 bg-[#F7F4ED] p-2 shadow-2xl sm:p-3"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close full-size view"
                className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#14201B]/15 bg-[#F7F4ED]/95 text-[#14201B] shadow-md transition-transform hover:scale-105"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="aspect-video w-full overflow-hidden rounded-[14px] bg-[#F7F4ED]">
                <img
                  src="/images/mitspro-range.jpg"
                  alt="MITSPro complete product portfolio"
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
