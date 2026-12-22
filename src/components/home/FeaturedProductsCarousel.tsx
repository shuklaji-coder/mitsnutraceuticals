import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Plus, Check, ArrowUpRight } from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS, ProductCategoryId } from '../../data/mitsData';
import { useEnquiry } from '../../context/EnquiryContext';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';
import { SmartImage } from '../SmartImage';

type FilterValue = 'all' | ProductCategoryId;

export const FeaturedProductsCarousel: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<FilterValue>('all');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { addItem, hasItem } = useEnquiry();

  const filterChips: { id: FilterValue; label: string }[] = useMemo(
    () => [
      { id: 'all', label: 'All formulations' },
      ...PRODUCT_CATEGORIES.map((c) => ({ id: c.id, label: c.name })),
    ],
    [],
  );

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'all') {
      return PRODUCTS;
    }
    return PRODUCTS.filter((p) => p.categoryId === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (prefersReduced || !isAutoPlaying || isInteracting || visibleProducts.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      const el = railRef.current;
      if (!el) return;

      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 12;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const cardWidth = window.innerWidth >= 640 ? 340 : 305;
        el.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }, 2600);

    return () => window.clearInterval(timer);
  }, [prefersReduced, isAutoPlaying, isInteracting, visibleProducts.length, activeCategory]);

  const scrollRail = (direction: 'prev' | 'next') => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="border-y border-[#14201B]/8 bg-[#EFEAE0]/45 py-20 sm:py-24 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Formulation Portfolio
            </span>
            <h2
              id="featured-products-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-5xl"
            >
              Featured clinical & daily products
            </h2>
            <p className="mt-3 text-base text-[#46544E]">
              Explore formulations across every category. Add items to build a consolidated hospital
              or distribution enquiry without pricing commitments.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollRail('prev')}
              aria-label="Scroll products left"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#14201B]/15 bg-[#F7F4ED] text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={isAutoPlaying ? 'Pause product auto-scroll' : 'Resume product auto-scroll'}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-4 text-xs font-medium text-[#0F3D2E] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Auto</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Paused</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollRail('next')}
              aria-label="Scroll products right"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#14201B]/15 bg-[#F7F4ED] text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </ScrollFadeUp>

        {/* Sliding Filter Indicator */}
        <div
          role="tablist"
          aria-label="Filter featured products by category"
          className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {filterChips.map((chip) => {
            const isSelected = activeCategory === chip.id;
            return (
              <button
                key={chip.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => {
                  setActiveCategory(chip.id);
                  if (railRef.current) {
                    railRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                  }
                }}
                className={`relative isolate shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isSelected ? 'text-[#F7F4ED]' : 'text-[#46544E] hover:text-[#14201B]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="featured-filter-pill"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 z-0 rounded-full bg-[#0F3D2E]"
                  />
                )}
                {!isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 z-0 rounded-full border border-[#14201B]/10 bg-[#F7F4ED]/90"
                  />
                )}
                <span className="relative z-10">{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontal Auto-Scrolling Carousel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            ref={railRef}
            onMouseEnter={() => setIsInteracting(true)}
            onMouseLeave={() => setIsInteracting(false)}
            onFocus={() => setIsInteracting(true)}
            onBlur={() => setIsInteracting(false)}
            onTouchStart={() => setIsInteracting(true)}
            onTouchEnd={() => setIsInteracting(false)}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 will-change-transform"
          >
            {visibleProducts.map((product, index) => {
              const added = hasItem(product.id);
              return (
                <motion.article
                  key={product.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.3),
                    ease: EDITORIAL_EASE,
                  }}
                  className="group flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] border border-[#14201B]/10 bg-[#F7F4ED] shadow-[0_8px_30px_-12px_rgba(15,61,46,0.08)] transition-transform duration-300 hover:-translate-y-1 sm:w-[320px]"
                >
                <Link to={`/products/${product.slug}`} className="block overflow-hidden">
                  <SmartImage
                    src={product.image}
                    alt={product.imageAlt}
                    aspectClass="aspect-square"
                    imgClassName="group-hover:scale-[1.04]"
                    conceptLabel
                    badgeText={product.categoryName}
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium text-[#14201B]">
                        <Link
                          to={`/products/${product.slug}`}
                          className="hover:text-[#0F3D2E]"
                        >
                          {product.name}
                        </Link>
                      </h3>
                      <Link
                        to={`/products/${product.slug}`}
                        aria-label={`View ${product.name} details`}
                        className="mt-1 text-[#46544E] hover:text-[#0F3D2E]"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#46544E]">
                      {product.descriptor}
                    </p>

                    <div className="mt-3 space-y-1 border-t border-[#14201B]/8 pt-3 text-xs text-[#46544E]">
                      <div className="flex justify-between gap-2">
                        <span>Pack size</span>
                        <span className="font-medium text-[#14201B]">{product.packSize}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Profile</span>
                        <span className="truncate font-medium text-[#14201B]">
                          {product.flavourOrVariant}
                        </span>
                      </div>
                    </div>

                    {product.clinicalSupervision && (
                      <p className="mt-3 inline-block rounded-full bg-[#DCE5DC]/65 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]">
                        Use under medical supervision
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium transition-colors ${
                        added
                          ? 'border border-[#0F3D2E]/20 bg-[#DCE5DC]/70 text-[#0F3D2E]'
                          : 'bg-[#0F3D2E] text-[#F7F4ED] hover:bg-[#0A2A20]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>In enquiry list</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add to enquiry</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-center sm:justify-end">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/18 bg-[#F7F4ED] px-6 py-3 text-sm font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
          >
            <span>Browse complete catalogue (15 products)</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
