import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Search, ShieldCheck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { EDITORIAL_EASE, ScrollFadeUp, SPRING_SNAPPY } from '../components/MotionPrimitives';

export const CategoriesPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { categories, products } = useCatalog();
  const [query, setQuery] = useState('');

  const enrichedCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .map((cat) => {
        const items = products.filter((p) => p.categoryId === cat.id);
        return { ...cat, items };
      })
      .filter((cat) => {
        if (!q) return true;
        return (
          cat.name.toLowerCase().includes(q) ||
          cat.needLabel.toLowerCase().includes(q) ||
          cat.shortDescription.toLowerCase().includes(q)
        );
      });
  }, [categories, products, query]);

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Health &amp; Clinical Ranges
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-5xl">
              Product Categories ({categories.length})
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#46544E] sm:text-base">
              Browse Mits Nutraceuticals formulations organised by clinical need and daily wellness
              support.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-full border border-[#14201B]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#14201B] transition-shadow focus:border-[#0F3D2E] focus:shadow-[0_0_0_3px_rgba(15,61,46,0.08)] focus:outline-none"
            />
          </div>
        </ScrollFadeUp>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enrichedCategories.map((cat, idx) => (
            <motion.article
              key={cat.id}
              layout
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={prefersReduced ? undefined : { y: -5 }}
              transition={{
                ...SPRING_SNAPPY,
                opacity: { duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : Math.min(idx * 0.05, 0.3), ease: EDITORIAL_EASE },
                y: { duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : Math.min(idx * 0.05, 0.3), ease: EDITORIAL_EASE },
              }}
              className="group flex flex-col overflow-hidden rounded-[22px] border border-[#14201B]/10 bg-white shadow-[0_12px_34px_-16px_rgba(15,61,46,0.12)] transition-shadow duration-300 hover:border-[#0F3D2E]/25 hover:shadow-[0_22px_46px_-18px_rgba(15,61,46,0.22)] will-change-transform"
            >
              <Link to={`/products?category=${cat.id}`} className="card-sheen relative block h-48 overflow-hidden bg-[#EFEAE0]">
                <img
                  src={cat.image}
                  alt={cat.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#0F3D2E]/90 px-3 py-1 text-[11px] font-medium text-[#F7F4ED] backdrop-blur-xs">
                  {cat.needLabel}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-[#F7F4ED]/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2E] shadow-xs">
                  {cat.items.length} {cat.items.length === 1 ? 'Product' : 'Products'}
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-serif text-2xl font-medium text-[#14201B]">
                      <Link to={`/products?category=${cat.id}`} className="hover:text-[#0F3D2E]">
                        {cat.name}
                      </Link>
                    </h2>
                    <Link
                      to={`/products?category=${cat.id}`}
                      aria-label={`Browse ${cat.name}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#14201B]/12 text-[#0F3D2E] transition-colors group-hover:bg-[#0F3D2E] group-hover:text-[#F7F4ED]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#46544E]">
                    {cat.shortDescription}
                  </p>

                  {cat.items.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cat.items.slice(0, 3).map((prod) => (
                        <Link
                          key={prod.id}
                          to={`/products/${prod.slug}`}
                          className="rounded-full border border-[#14201B]/10 bg-[#F7F4ED] px-2.5 py-1 text-[11px] font-medium text-[#14201B] hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
                        >
                          {prod.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#14201B]/8 pt-4">
                  {cat.isClinicalCategory ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F3D2E]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Medical supervision</span>
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#46544E]">Daily wellness</span>
                  )}

                  <Link
                    to={`/products?category=${cat.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </motion.main>
  );
};
