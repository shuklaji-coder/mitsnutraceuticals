import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Heart, Minus, Plus, ShieldCheck, ShoppingCart } from 'lucide-react';
import { Product } from '../data/mitsData';
import { useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { EDITORIAL_EASE, SPRING_SNAPPY } from './MotionPrimitives';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  className?: string;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  className = '',
  compact = false,
}) => {
  const prefersReduced = useReducedMotion();
  const { addItem, getQuantity, updateQuantity } = useEnquiry();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const qty = getQuantity(product.id);
  const wishlisted = isWishlisted(product.id);

  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPct =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -5 }}
      transition={SPRING_SNAPPY}
      className={`group flex flex-col overflow-hidden rounded-[16px] border border-[#14201B]/10 bg-[#F7F4ED] shadow-[0_6px_20px_-10px_rgba(15,61,46,0.1)] transition-shadow duration-300 hover:border-[#0F3D2E]/25 hover:shadow-[0_18px_36px_-14px_rgba(15,61,46,0.2)] will-change-transform ${className}`}
    >
      <div className="relative">
        <Link to={`/products/${product.slug}`} className="card-sheen relative block overflow-hidden">
          <SmartImage
            src={product.image}
            alt={product.imageAlt}
            aspectClass={compact ? 'h-28 w-full sm:h-36' : 'h-40 w-full sm:h-44'}
            imgClassName="group-hover:scale-[1.06]"
            badgeText={product.categoryName}
          />
          {hasDiscount && discountPct > 0 && (
            <span className="absolute top-2 right-2 z-10 rounded-full bg-[#B8934A] px-2 py-0.5 text-[9px] font-bold tracking-wide text-[#14201B] shadow-xs">
              {discountPct}% OFF
            </span>
          )}
        </Link>

        <motion.button
          type="button"
          onClick={() => toggleWishlist(product)}
          whileTap={prefersReduced ? undefined : { scale: 0.84 }}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          className={`absolute right-2.5 bottom-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-colors duration-200 hover:scale-110 ${
            wishlisted
              ? 'border-red-200 bg-white text-red-500'
              : 'border-[#14201B]/12 bg-[#F7F4ED]/92 text-[#46544E] hover:text-red-500'
          }`}
        >
          <motion.span
            animate={
              wishlisted && !prefersReduced
                ? { scale: [1, 1.35, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="inline-flex items-center justify-center"
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
          </motion.span>
        </motion.button>
      </div>

      <div className={`flex flex-1 flex-col justify-between bg-white ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}>
        <div>
          <div className="flex items-start justify-between gap-1.5">
            <div className="min-w-0">
              <span className="block truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7A5C22]">
                {product.packSize} · {product.format}
              </span>
              <h3
                className={`mt-0.5 truncate font-serif font-medium text-[#14201B] ${
                  compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
                }`}
              >
                <Link to={`/products/${product.slug}`} className="transition-colors hover:text-[#0F3D2E]">
                  {product.name}
                </Link>
              </h3>
            </div>
            <Link
              to={`/products/${product.slug}`}
              aria-label={`View ${product.name} details`}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#14201B]/10 text-[#46544E] transition-all duration-200 group-hover:border-[#0F3D2E]/40 group-hover:bg-[#DCE5DC]/40 group-hover:text-[#0F3D2E]"
            >
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </div>

          {!compact && (
            <p className="mt-1 line-clamp-1 text-xs text-[#46544E]">{product.descriptor}</p>
          )}

          {/* Compact Price Row */}
          <div
            className={`flex flex-wrap items-baseline gap-1.5 rounded-[10px] border border-[#0F3D2E]/10 bg-[#F7F4ED] ${
              compact ? 'mt-2 px-2 py-1' : 'mt-2.5 px-2.5 py-1.5'
            }`}
          >
            <span
              className={`font-serif font-semibold tabular-nums text-[#0F3D2E] ${
                compact ? 'text-base sm:text-lg' : 'text-lg'
              }`}
            >
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && product.mrp && (
              <>
                <span className="text-[10px] tabular-nums text-[#46544E] line-through">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                {!compact && (
                  <span className="ml-auto rounded-full bg-[#DCE5DC]/85 px-1.5 py-0.5 text-[9px] font-semibold text-[#0F3D2E]">
                    Save ₹{(product.mrp - product.price).toLocaleString('en-IN')}
                  </span>
                )}
              </>
            )}
          </div>

          {!compact && (
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#46544E]">
              <span className="truncate font-medium text-[#14201B]">{product.flavourOrVariant}</span>
              {product.clinicalSupervision && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#DCE5DC]/65 px-2 py-0.5 text-[10px] font-medium text-[#0F3D2E]">
                  <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                  Clinical
                </span>
              )}
            </div>
          )}
        </div>

        {/* Add to Cart / Quantity Stepper */}
        <div className={compact ? 'mt-2.5' : 'mt-3'}>
          <AnimatePresence mode="wait" initial={false}>
            {qty === 0 ? (
              <motion.button
                key="add-btn"
                type="button"
                onClick={() => addItem(product)}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0F3D2E] font-semibold text-[#F7F4ED] shadow-xs transition-colors duration-200 hover:bg-[#0A2A20] ${
                  compact ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
                }`}
              >
                <ShoppingCart className="h-3 w-3 text-[#B8934A]" aria-hidden="true" />
                <span>Add to Cart</span>
              </motion.button>
            ) : (
              <motion.div
                key="stepper-row"
                initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                className="flex items-center gap-1.5"
              >
                <div className="inline-flex flex-1 items-center justify-between rounded-full border border-[#0F3D2E]/25 bg-[#DCE5DC]/60 px-1.5 py-0.5">
                  <motion.button
                    type="button"
                    whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                    onClick={() => updateQuantity(product.id, -1)}
                    aria-label={`Decrease ${product.name} quantity`}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs transition-colors hover:bg-[#0F3D2E] hover:text-white"
                  >
                    <Minus className="h-2.5 w-2.5" />
                  </motion.button>
                  <motion.span
                    key={qty}
                    initial={prefersReduced ? false : { scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={SPRING_SNAPPY}
                    className="text-[10px] font-semibold text-[#0F3D2E]"
                  >
                    {qty} in Cart
                  </motion.span>
                  <motion.button
                    type="button"
                    whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                    onClick={() => updateQuantity(product.id, 1)}
                    aria-label={`Increase ${product.name} quantity`}
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs transition-colors hover:bg-[#0F3D2E] hover:text-white"
                  >
                    <Plus className="h-2.5 w-2.5" />
                  </motion.button>
                </div>
                <Link
                  to="/enquiry"
                  className="inline-flex items-center justify-center rounded-full bg-[#0F3D2E] px-2.5 py-1 text-[10px] font-semibold text-[#F7F4ED] transition-colors hover:bg-[#0A2A20]"
                >
                  Cart
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};
