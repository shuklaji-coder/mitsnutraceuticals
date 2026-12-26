import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { EDITORIAL_EASE, ScrollFadeUp, SPRING_SNAPPY } from '../MotionPrimitives';

export const CategoriesStripSection: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { categories, products } = useCatalog();

  return (
    <section
      aria-labelledby="home-categories-heading"
      className="py-14 sm:py-18 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Health Categories
            </span>
            <h2
              id="home-categories-heading"
              className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-4xl"
            >
              Browse by nutrition category
            </h2>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#14201B]/16 bg-white px-5 py-2.5 text-xs font-semibold text-[#0F3D2E] transition-colors hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/45 sm:self-auto sm:text-sm"
          >
            <span>All Categories ({categories.length})</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </ScrollFadeUp>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {categories.map((cat, idx) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <motion.div
                key={cat.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={prefersReduced ? undefined : { y: -5 }}
                transition={{
                  ...SPRING_SNAPPY,
                  opacity: { duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : Math.min(idx * 0.045, 0.28), ease: EDITORIAL_EASE },
                  y: { duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : Math.min(idx * 0.045, 0.28), ease: EDITORIAL_EASE },
                }}
                className="will-change-transform"
              >
                <Link
                  to={`/products?category=${cat.id}`}
                  className="card-sheen group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#14201B]/10 bg-white shadow-[0_8px_24px_-14px_rgba(15,61,46,0.12)] transition-shadow duration-300 hover:border-[#0F3D2E]/30 hover:shadow-[0_18px_36px_-16px_rgba(15,61,46,0.22)]"
                >
                  <div className="relative h-28 overflow-hidden bg-[#EFEAE0] sm:h-32">
                    <img
                      src={cat.image}
                      alt={cat.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
                    />
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-[#F7F4ED]/95 px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E] shadow-xs">
                      {count} {count === 1 ? 'SKU' : 'SKUs'}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-2 p-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#7A5C22]">
                        {cat.needLabel}
                      </p>
                      <h3 className="mt-0.5 truncate font-serif text-base font-medium text-[#14201B] transition-colors group-hover:text-[#0F3D2E] sm:text-lg">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F7F4ED] text-[#0F3D2E] transition-colors group-hover:bg-[#0F3D2E] group-hover:text-[#F7F4ED]">
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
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
