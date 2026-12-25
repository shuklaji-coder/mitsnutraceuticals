import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus, ShieldCheck, ShoppingCart } from 'lucide-react';
import { Product } from '../data/mitsData';
import { useEnquiry } from '../context/EnquiryContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className = '' }) => {
  const { addItem, getQuantity, updateQuantity } = useEnquiry();
  const qty = getQuantity(product.id);

  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPct =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[22px] border border-[#14201B]/10 bg-[#F7F4ED] shadow-[0_10px_32px_-14px_rgba(15,61,46,0.1)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_-16px_rgba(15,61,46,0.18)] ${className}`}
    >
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden">
        <SmartImage
          src={product.image}
          alt={product.imageAlt}
          aspectClass="aspect-[4/3]"
          imgClassName="group-hover:scale-[1.04]"
          badgeText={product.categoryName}
        />
        {hasDiscount && discountPct > 0 && (
          <span className="absolute top-3 right-3 z-10 rounded-full bg-[#B8934A] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#14201B] shadow-sm">
            {discountPct}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between bg-white p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A5C22]">
                {product.format}
              </span>
              <h3 className="mt-0.5 truncate font-serif text-xl font-medium text-[#14201B]">
                <Link to={`/products/${product.slug}`} className="hover:text-[#0F3D2E]">
                  {product.name}
                </Link>
              </h3>
            </div>
            <Link
              to={`/products/${product.slug}`}
              aria-label={`View ${product.name} details`}
              className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#14201B]/10 text-[#46544E] transition-colors hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#46544E] sm:text-sm">
            {product.descriptor}
          </p>

          {/* Price Block */}
          <div className="mt-3.5 flex flex-wrap items-baseline gap-2 rounded-[14px] border border-[#0F3D2E]/10 bg-[#F7F4ED] px-3.5 py-2.5">
            <span className="font-serif text-2xl font-semibold tabular-nums text-[#0F3D2E]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && product.mrp && (
              <>
                <span className="text-xs tabular-nums text-[#46544E] line-through">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                <span className="ml-auto rounded-full bg-[#DCE5DC]/85 px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                  Save ₹{(product.mrp - product.price).toLocaleString('en-IN')}
                </span>
              </>
            )}
          </div>

          {/* Key Formulation Specs */}
          <div className="mt-3.5 space-y-1.5 border-t border-[#14201B]/8 pt-3 text-xs text-[#46544E]">
            <div className="flex justify-between gap-2">
              <span>Pack size</span>
              <span className="font-medium text-[#14201B]">{product.packSize}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Flavour / Profile</span>
              <span className="truncate font-medium text-[#14201B]">{product.flavourOrVariant}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Key actives</span>
              <span className="truncate font-medium text-[#14201B]">
                {product.compositionSummary}
              </span>
            </div>
          </div>

          {product.clinicalSupervision && (
            <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#DCE5DC]/65 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]">
              <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Use under medical supervision</span>
            </p>
          )}
        </div>

        {/* Add to Cart / Quantity Stepper */}
        <div className="mt-5">
          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(product)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0A2A20] sm:text-sm"
            >
              <ShoppingCart className="h-4 w-4 text-[#B8934A]" aria-hidden="true" />
              <span>Add to Cart</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="inline-flex flex-1 items-center justify-between rounded-full border border-[#0F3D2E]/25 bg-[#DCE5DC]/60 px-2 py-1">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, -1)}
                  aria-label={`Decrease ${product.name} quantity`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-semibold text-[#0F3D2E]">{qty} in Cart</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, 1)}
                  aria-label={`Increase ${product.name} quantity`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center rounded-full bg-[#0F3D2E] px-3.5 py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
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
