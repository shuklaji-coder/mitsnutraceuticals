import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowUpRight } from 'lucide-react';
import { Product, ProductCategoryId } from '../../data/mitsData';
import { useCatalog } from '../../context/CatalogContext';
import { EDITORIAL_EASE, ScrollFadeUp } from '../MotionPrimitives';
import { ProductCard } from '../ProductCard';

type FilterValue = 'all' | ProductCategoryId;

const ROW_SPEEDS = [46, 38]; // px/sec left-to-right per row
const ROW_STAGGER = [0.85, 0.45];

function buildRowHalves(items: Product[]): Product[] {
  if (items.length === 0) return [];
  let base = [...items];
  while (base.length < 7) {
    base = [...base, ...items];
  }
  return [...base, ...base];
}

export const FeaturedProductsCarousel: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<FilterValue>('all');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([null, null]);
  const offsetsRef = useRef<number[]>([0, 0]);
  const initializedRef = useRef<boolean[]>([false, false]);
  const prefersReduced = useReducedMotion();
  const { products, categories } = useCatalog();

  const filterChips: { id: FilterValue; label: string }[] = useMemo(
    () => [
      { id: 'all', label: 'All formulations' },
      ...categories.map((c) => ({ id: c.id, label: c.name })),
    ],
    [categories],
  );

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'all') {
      return products;
    }
    return products.filter((p) => p.categoryId === activeCategory);
  }, [activeCategory, products]);

  const useTwoRowMarquee = visibleProducts.length > 3;

  // Distribute products cleanly across 2 horizontal lines
  const twoRows = useMemo(() => {
    const buckets: Product[][] = [[], []];
    visibleProducts.forEach((p, idx) => {
      buckets[idx % 2].push(p);
    });
    return buckets.map((b) => buildRowHalves(b));
  }, [visibleProducts]);

  // Reset initial offsets when category or product list changes
  useEffect(() => {
    initializedRef.current = [false, false];
  }, [activeCategory, visibleProducts.length]);

  // Continuous GPU-accelerated left-to-right animation across both rows
  useEffect(() => {
    if (prefersReduced || !useTwoRowMarquee) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      twoRows.forEach((_, rowIdx) => {
        const track = trackRefs.current[rowIdx];
        if (!track) return;
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth <= 0) return;

        if (!initializedRef.current[rowIdx]) {
          offsetsRef.current[rowIdx] = -halfWidth * ROW_STAGGER[rowIdx];
          initializedRef.current[rowIdx] = true;
        }

        if (isAutoPlaying && !isInteracting) {
          offsetsRef.current[rowIdx] += ROW_SPEEDS[rowIdx] * dt;
          if (offsetsRef.current[rowIdx] >= 0) {
            offsetsRef.current[rowIdx] -= halfWidth;
          }
        }

        track.style.transform = `translate3d(${offsetsRef.current[rowIdx]}px, 0, 0)`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced, isAutoPlaying, isInteracting, useTwoRowMarquee, twoRows]);

  const nudgeRows = (direction: 'prev' | 'next') => {
    const delta = direction === 'next' ? 280 : -280;
    twoRows.forEach((_, rowIdx) => {
      const track = trackRefs.current[rowIdx];
      if (!track) return;
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth <= 0) return;
      let next = offsetsRef.current[rowIdx] + delta;
      while (next >= 0) next -= halfWidth;
      while (next < -halfWidth) next += halfWidth;
      offsetsRef.current[rowIdx] = next;
      track.style.transform = `translate3d(${next}px, 0, 0)`;
    });
  };

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="border-y border-[#14201B]/8 bg-[#EFEAE0]/45 py-16 sm:py-20 lg:py-[104px]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Formulation Portfolio
            </span>
            <h2
              id="featured-products-heading"
              className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl lg:text-5xl"
            >
              Featured clinical &amp; daily products
            </h2>
            <p className="mt-3 text-sm text-[#46544E] sm:text-base">
              Explore formulations across every category with pack sizes and pricing. Add items to
              your cart for direct booking.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {useTwoRowMarquee && (
              <>
                <button
                  type="button"
                  onClick={() => nudgeRows('prev')}
                  aria-label="Shift products backward"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#14201B]/15 bg-[#F7F4ED] text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  aria-label={isAutoPlaying ? 'Pause product flow' : 'Resume product flow'}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-4 text-xs font-medium text-[#0F3D2E] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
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
                  onClick={() => nudgeRows('next')}
                  aria-label="Shift products forward"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#14201B]/15 bg-[#F7F4ED] text-[#14201B] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3D2E]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </ScrollFadeUp>

        {/* Sliding Filter Indicator */}
        <div
          role="tablist"
          aria-label="Filter featured products by category"
          className="no-scrollbar mt-7 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {filterChips.map((chip) => {
            const isSelected = activeCategory === chip.id;
            return (
              <button
                key={chip.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setActiveCategory(chip.id)}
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

        {/* 2 Stacked Continuous Left-to-Right Rows (Phone & Desktop) */}
        <AnimatePresence mode="wait">
          {useTwoRowMarquee ? (
            <motion.div
              key={activeCategory}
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
              className="mt-7 space-y-5 overflow-hidden"
            >
              {twoRows.map((rowItems, rowIdx) => (
                <div key={`row-${rowIdx}`} className="overflow-hidden py-1">
                  <div
                    ref={(el) => {
                      trackRefs.current[rowIdx] = el;
                    }}
                    className="flex w-max gap-4 pr-4 will-change-transform sm:gap-5 sm:pr-5"
                  >
                    {rowItems.map((product, idx) => (
                      <div
                        key={`r${rowIdx}-${product.id}-${idx}`}
                        className="flex w-[240px] shrink-0 sm:w-[275px] lg:w-[300px]"
                      >
                        <ProductCard product={product} className="w-full" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`grid-${activeCategory}`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} className="w-full" />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex justify-center sm:justify-end">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/18 bg-[#F7F4ED] px-6 py-3 text-sm font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
          >
            <span>Browse complete catalogue ({products.length} products)</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
