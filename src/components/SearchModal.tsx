import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ShoppingCart,
  ArrowUpRight,
  Minus,
  Plus,
  Sparkles,
  Zap,
  Heart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { Product } from '../data/mitsData';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const { products, categories } = useCatalog();
  const { addItem, getQuantity, updateQuantity } = useEnquiry();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return products.filter((p) => p.featured).slice(0, 6);
    }
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.descriptor.toLowerCase().includes(q) ||
        p.compositionSummary.toLowerCase().includes(q) ||
        p.flavourOrVariant.toLowerCase().includes(q) ||
        p.format.toLowerCase().includes(q),
    );
  }, [products, query]);

  const handleBuyNow = (product: Product) => {
    onClose();
    if (!user) {
      addItem(product);
      return;
    }
    if (getQuantity(product.id) === 0) {
      addItem(product);
    }
    navigate('/enquiry');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search and buy formulations"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#14201B]/70 px-3 pt-16 pb-6 backdrop-blur-sm sm:px-6 sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[#14201B]/15 bg-[#F7F4ED] shadow-2xl"
          >
            {/* Search Input Header */}
            <div className="flex shrink-0 items-center gap-3 border-b border-[#14201B]/10 bg-white px-4 py-3.5 sm:px-6">
              <Search className="h-5 w-5 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine / nutrition (e.g., MITSPRO, Renal, Calcium, Protein)..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[#14201B] placeholder:text-[#46544E]/75 focus:outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-full px-2 py-1 text-xs font-medium text-[#46544E] hover:bg-[#EFEAE0]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#14201B]/12 text-[#14201B] hover:bg-[#EFEAE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Category Filter Pills */}
            <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#14201B]/8 bg-[#EFEAE0]/50 px-4 py-2.5 sm:px-6">
              <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#7A5C22]">
                Quick Search:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setQuery(cat.name)}
                  className="shrink-0 rounded-full border border-[#14201B]/12 bg-white px-3 py-1 text-[11px] font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-[#F7F4ED]"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Results Area */}
            <div
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B8934A]" />
                  <span>
                    {query.trim()
                      ? `${results.length} matching formulation${results.length === 1 ? '' : 's'}`
                      : 'Popular formulations'}
                  </span>
                </p>
                <Link
                  to="/products"
                  onClick={onClose}
                  className="text-xs font-semibold text-[#0F3D2E] hover:underline"
                >
                  View all {products.length} →
                </Link>
              </div>

              {results.length === 0 ? (
                <div className="rounded-[18px] border border-[#14201B]/10 bg-white p-8 text-center">
                  <p className="font-serif text-lg text-[#14201B]">
                    No products matched &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-[#46544E]">
                    Try searching by category (Protein, Renal, Diabetes, Bones) or nutrient name.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((prod) => {
                    const qty = getQuantity(prod.id);
                    const wishlisted = isWishlisted(prod.id);
                    return (
                      <div
                        key={prod.id}
                        className="flex flex-col gap-3 rounded-[18px] border border-[#14201B]/10 bg-white p-3.5 shadow-xs transition-colors hover:border-[#0F3D2E]/30 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleWishlist(prod)}
                            aria-label={wishlisted ? `Remove ${prod.name} from wishlist` : `Save ${prod.name} to wishlist`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                              wishlisted
                                ? 'border-red-200 bg-red-50 text-red-500'
                                : 'border-[#14201B]/12 text-[#46544E] hover:border-red-300 hover:text-red-500'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                          </button>

                          <Link
                            to={`/products/${prod.slug}`}
                            onClick={onClose}
                            className="shrink-0"
                          >
                            <img
                              src={prod.image}
                              alt={prod.imageAlt}
                              className="h-16 w-16 rounded-[12px] border border-[#14201B]/8 bg-[#EFEAE0] object-cover"
                            />
                          </Link>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/products/${prod.slug}`}
                                onClick={onClose}
                                className="font-serif text-base font-medium text-[#14201B] hover:text-[#0F3D2E]"
                              >
                                {prod.name}
                              </Link>
                              <span className="rounded-full bg-[#DCE5DC]/75 px-2 py-0.5 text-[10px] font-medium text-[#0F3D2E]">
                                {prod.categoryName}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[#46544E]">
                              {prod.descriptor} · {prod.packSize}
                            </p>
                            <div className="mt-1 flex items-baseline gap-2">
                              <span className="font-serif text-base font-semibold text-[#0F3D2E]">
                                ₹{prod.price.toLocaleString('en-IN')}
                              </span>
                              {prod.mrp && prod.mrp > prod.price && (
                                <span className="text-[11px] text-[#46544E] line-through">
                                  ₹{prod.mrp.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (!user) onClose();
                                addItem(prod);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/25 bg-[#F7F4ED] px-3.5 py-2 text-xs font-semibold text-[#0F3D2E] hover:bg-[#DCE5DC]"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>Add to Cart</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/25 bg-[#DCE5DC]/60 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(prod.id, -1)}
                                aria-label={`Decrease ${prod.name}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F3D2E]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-4 text-center text-xs font-semibold text-[#0F3D2E]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(prod.id, 1)}
                                aria-label={`Increase ${prod.name}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F3D2E]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleBuyNow(prod)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E] px-3.5 py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                          >
                            <Zap className="h-3 w-3 text-[#B8934A]" />
                            <span>Buy Now</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleWishlist(prod)}
                            aria-label={wishlisted ? `Remove ${prod.name} from wishlist` : `Save ${prod.name} to wishlist`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                              wishlisted
                                ? 'border-red-200 bg-red-50 text-red-500'
                                : 'border-[#14201B]/12 text-[#46544E] hover:border-red-300 hover:text-red-500'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                          </button>

                          <Link
                            to={`/products/${prod.slug}`}
                            onClick={onClose}
                            aria-label={`View ${prod.name} details`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 text-[#46544E] hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
