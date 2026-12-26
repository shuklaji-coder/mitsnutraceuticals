import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus, ShieldCheck, ShoppingCart } from 'lucide-react';
import { Product } from '../data/mitsData';
import { useEnquiry } from '../context/EnquiryContext';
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
  const { addItem, getQuantity, updateQuantity } = useEnquiry();
  const qty = getQuantity(product.id);

  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPct =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[16px] border border-[#14201B]/10 bg-[#F7F4ED] shadow-[0_6px_20px_-10px_rgba(15,61,46,0.1)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_rgba(15,61,46,0.18)] ${className}`}
    >
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden">
        <SmartImage
          src={product.image}
          alt={product.imageAlt}
          aspectClass={compact ? 'h-28 w-full sm:h-36' : 'h-40 w-full sm:h-44'}
          imgClassName="group-hover:scale-[1.04]"
          badgeText={product.categoryName}
        />
        {hasDiscount && discountPct > 0 && (
          <span className="absolute top-2 right-2 z-10 rounded-full bg-[#B8934A] px-2 py-0.5 text-[9px] font-bold tracking-wide text-[#14201B] shadow-xs">
            {discountPct}% OFF
          </span>
        )}
      </Link>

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
                <Link to={`/products/${product.slug}`} className="hover:text-[#0F3D2E]">
                  {product.name}
                </Link>
              </h3>
            </div>
            <Link
              to={`/products/${product.slug}`}
              aria-label={`View ${product.name} details`}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#14201B]/10 text-[#46544E] transition-colors hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
            >
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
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
          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(product)}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0F3D2E] font-semibold text-[#F7F4ED] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0A2A20] ${
                compact ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'
              }`}
            >
              <ShoppingCart className="h-3 w-3 text-[#B8934A]" aria-hidden="true" />
              <span>Add to Cart</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <div className="inline-flex flex-1 items-center justify-between rounded-full border border-[#0F3D2E]/25 bg-[#DCE5DC]/60 px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, -1)}
                  aria-label={`Decrease ${product.name} quantity`}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                >
                  <Minus className="h-2.5 w-2.5" />
                </button>
                <span className="text-[10px] font-semibold text-[#0F3D2E]">{qty} in Cart</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, 1)}
                  aria-label={`Increase ${product.name} quantity`}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                >
                  <Plus className="h-2.5 w-2.5" />
                </button>
              </div>
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center rounded-full bg-[#0F3D2E] px-2.5 py-1 text-[10px] font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
              >
                Cart
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
