import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ProductCategoryId } from '../data/mitsData';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';

export const ProductsPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { products, categories } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = (searchParams.get('category') as 'all' | ProductCategoryId) || 'all';
  const [category, setCategory] = useState<'all' | ProductCategoryId>(initialCat);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.categoryId !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.descriptor.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.compositionSummary.toLowerCase().includes(q)
      );
    });
  }, [products, category, query]);

  const handleCategoryChange = (next: 'all' | ProductCategoryId) => {
    setCategory(next);
    if (next === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', next);
    }
    setSearchParams(searchParams, { replace: true });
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
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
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
              className="w-full rounded-full border border-[#14201B]/15 bg-white py-2.5 pr-4 pl-10 text-sm text-[#14201B] focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
              category === 'all'
                ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                : 'border border-[#14201B]/12 bg-white text-[#46544E] hover:text-[#14201B]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                category === cat.id
                  ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                  : 'border border-[#14201B]/12 bg-white text-[#46544E] hover:text-[#14201B]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="mx-auto mt-8 grid max-w-[1040px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </motion.main>
  );
};
