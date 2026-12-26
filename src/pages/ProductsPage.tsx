import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ProductCategoryId } from '../data/mitsData';
import { EDITORIAL_EASE, ScrollFadeUp } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
type FormatOption = 'all' | 'Powder Tin' | 'Tablet / Capsule' | 'Oral Liquid / Oil';

export const ProductsPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { products, categories } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  // Derive category directly from URL searchParams so Footer/Navbar category links always sync
  const category = (searchParams.get('category') as 'all' | ProductCategoryId) || 'all';
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<FormatOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.categoryId !== category) return false;
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.descriptor.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.compositionSummary.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, category, formatFilter, sortBy, query]);

  const handleCategoryChange = (next: 'all' | ProductCategoryId) => {
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', next);
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36 sm:pb-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollFadeUp className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Live Product Catalogue
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-5xl">
              Clinical &amp; daily nutrition range
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#46544E] sm:text-base">
              Showing {filtered.length} of {products.length} clinical &amp; daily nutrition
              formulations.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or nutrients..."
              className="w-full rounded-full border border-[#14201B]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#14201B] transition-shadow focus:border-[#0F3D2E] focus:shadow-[0_0_0_3px_rgba(15,61,46,0.08)] focus:outline-none"
            />
          </div>
        </ScrollFadeUp>

        {/* Category Filter Chips + Format & Sort Controls */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`relative isolate shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                category === 'all'
                  ? 'text-[#F7F4ED]'
                  : 'text-[#46544E] hover:text-[#14201B]'
              }`}
            >
              {category === 'all' ? (
                <motion.span
                  layoutId="products-filter-pill"
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="absolute inset-0 z-0 rounded-full bg-[#0F3D2E]"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-0 rounded-full border border-[#14201B]/12 bg-white"
                />
              )}
              <span className="relative z-10">All ({products.length})</span>
            </button>
            {categories.map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`relative isolate shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    selected
                      ? 'text-[#F7F4ED]'
                      : 'text-[#46544E] hover:text-[#14201B]'
                  }`}
                >
                  {selected ? (
                    <motion.span
                      layoutId="products-filter-pill"
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 z-0 rounded-full bg-[#0F3D2E]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 z-0 rounded-full border border-[#14201B]/12 bg-white"
                    />
                  )}
                  <span className="relative z-10">{cat.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#46544E]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F3D2E]" />
              <span>Filter:</span>
            </span>
            <select
              aria-label="Filter by dosage format"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as FormatOption)}
              className="rounded-full border border-[#14201B]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
            >
              <option value="all">All Formats</option>
              <option value="Powder Tin">Powder Tin</option>
              <option value="Tablet / Capsule">Tablet / Capsule</option>
              <option value="Oral Liquid / Oil">Oral Liquid / Oil</option>
            </select>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-[#14201B]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div
              key="empty-products"
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="mx-auto mt-10 max-w-lg rounded-[22px] border border-[#14201B]/10 bg-white p-10 text-center"
            >
              <p className="font-serif text-2xl text-[#14201B]">No matching formulations</p>
              <p className="mt-2 text-sm text-[#46544E]">
                Try clearing your search or switching category and format filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFormatFilter('all');
                  setSortBy('featured');
                  handleCategoryChange('all');
                }}
                className="mt-5 rounded-full bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED]"
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${category}-${formatFilter}-${sortBy}`}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto mt-8 grid max-w-[1040px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((product, idx) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.4,
                    delay: prefersReduced ? 0 : Math.min(idx * 0.035, 0.24),
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.main>
  );
};
