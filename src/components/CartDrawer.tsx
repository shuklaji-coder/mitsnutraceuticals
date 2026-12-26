import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useEnquiry } from '../context/EnquiryContext';
import { EDITORIAL_EASE, SPRING_SNAPPY } from './MotionPrimitives';

export const CartDrawer: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const { coupons } = useCatalog();
  const {
    items,
    totalCount,
    subtotal,
    appliedCoupon,
    couponDiscount,
    finalTotal,
    applyCoupon,
    removeCoupon,
    updateQuantity,
    removeItem,
    isCartDrawerOpen,
    closeCartDrawer,
  } = useEnquiry();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );

  const activeCoupons = coupons.filter((c) => c.active);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, closeCartDrawer]);

  const handleApplyCoupon = (codeToTry?: string) => {
    const code = (codeToTry ?? couponInput).trim();
    const res = applyCoupon(code);
    setCouponFeedback(res);
    if (res.ok) {
      setCouponInput('');
    }
  };

  const handleGoToCheckout = () => {
    closeCartDrawer();
    navigate('/enquiry');
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            onClick={closeCartDrawer}
            className="fixed inset-0 z-[70] bg-[#14201B]/55 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            key="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart drawer"
            data-lenis-prevent
            initial={prefersReduced ? { opacity: 1 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReduced ? 0 : 0.32, ease: EDITORIAL_EASE }}
            className="fixed inset-y-0 right-0 z-[75] flex w-full max-w-md flex-col border-l border-[#14201B]/12 bg-[#F7F4ED] text-[#14201B] shadow-2xl will-change-transform"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#14201B]/10 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F3D2E] text-[#B8934A]">
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#14201B]">
                    Your Cart ({totalCount})
                  </h2>
                  <p className="text-[11px] text-[#46544E]">
                    Free Pan-India shipping on all orders
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close cart drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#14201B]/12 bg-[#F7F4ED] text-[#14201B] transition-colors hover:bg-[#EFEAE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DCE5DC]/70 text-[#0F3D2E]">
                    <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl text-[#14201B]">Your cart is empty</h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#46544E]">
                    Add clinical or daily nutrition formulations to book COD or online orders.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <Link
                      to="/products"
                      onClick={closeCartDrawer}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                    >
                      <span>Explore Products</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/track-order"
                      onClick={closeCartDrawer}
                      className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F3D2E] hover:border-[#0F3D2E]"
                    >
                      <span>Track Order</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map(({ product, quantity }) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
                        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                        className="flex items-center gap-3 rounded-[16px] border border-[#14201B]/10 bg-white p-3 shadow-xs"
                      >
                        <Link
                          to={`/products/${product.slug}`}
                          onClick={closeCartDrawer}
                          className="shrink-0"
                        >
                          <img
                            src={product.image}
                            alt={product.imageAlt}
                            className="h-16 w-16 rounded-[12px] bg-[#EFEAE0] object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/products/${product.slug}`}
                            onClick={closeCartDrawer}
                            className="block truncate font-serif text-sm font-medium text-[#14201B] hover:text-[#0F3D2E]"
                          >
                            {product.name}
                          </Link>
                          <p className="text-[11px] text-[#46544E]">
                            {product.packSize} · ₹{product.price.toLocaleString('en-IN')}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/20 bg-[#F7F4ED] px-1.5 py-0.5">
                              <motion.button
                                type="button"
                                whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                                onClick={() => updateQuantity(product.id, -1)}
                                aria-label={`Decrease ${product.name} quantity`}
                                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                              >
                                <Minus className="h-2.5 w-2.5" />
                              </motion.button>
                              <span className="min-w-4 text-center text-xs font-semibold text-[#14201B]">
                                {quantity}
                              </span>
                              <motion.button
                                type="button"
                                whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                                onClick={() => updateQuantity(product.id, 1)}
                                aria-label={`Increase ${product.name} quantity`}
                                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                              >
                                <Plus className="h-2.5 w-2.5" />
                              </motion.button>
                            </div>
                            <span className="font-serif text-sm font-semibold tabular-nums text-[#0F3D2E]">
                              ₹{(product.price * quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-red-500 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Coupon Box inside Drawer */}
                  <div className="mt-4 rounded-[16px] border border-[#14201B]/10 bg-white p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7A5C22]">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Promo / Coupon Code</span>
                    </div>

                    {appliedCoupon ? (
                      <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#0F3D2E]/20 bg-[#DCE5DC]/55 px-3 py-2 text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-[#0F3D2E]">
                          <Check className="h-3.5 w-3.5" />
                          {appliedCoupon.code} ({appliedCoupon.discountPercent}% OFF)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removeCoupon();
                            setCouponFeedback(null);
                          }}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Enter code (e.g. MITS10)"
                          className="min-w-0 flex-1 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-1.5 text-xs font-medium uppercase focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon()}
                          className="rounded-full bg-[#0F3D2E] px-4 py-1.5 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                        >
                          Apply
                        </button>
                      </div>
                    )}

                    {couponFeedback && !appliedCoupon && (
                      <p
                        className={`mt-1.5 text-[11px] font-medium ${
                          couponFeedback.ok ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {couponFeedback.message}
                      </p>
                    )}

                    {!appliedCoupon && activeCoupons.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {activeCoupons.map((cp) => (
                          <button
                            key={cp.id}
                            type="button"
                            onClick={() => handleApplyCoupon(cp.code)}
                            className="rounded-full border border-dashed border-[#B8934A]/70 bg-[#F7F4ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#7A5C22] transition-colors hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/40 hover:text-[#0F3D2E]"
                          >
                            {cp.code} · {cp.discountPercent}% OFF
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Checkout Summary */}
            {items.length > 0 && (
              <div className="border-t border-[#14201B]/10 bg-white px-5 py-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#46544E]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#14201B]">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {couponDiscount > 0 && appliedCoupon && (
                    <div className="flex justify-between font-medium text-[#0F3D2E]">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span>- ₹{couponDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#46544E]">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-[#0F3D2E]" />
                      Shipping
                    </span>
                    <span className="font-semibold text-[#0F3D2E]">FREE</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#14201B]/10 pt-2">
                    <span className="font-serif text-base font-medium text-[#14201B]">
                      Total Payable
                    </span>
                    <motion.span
                      key={finalTotal}
                      initial={prefersReduced ? false : { scale: 0.92 }}
                      animate={{ scale: 1 }}
                      transition={SPRING_SNAPPY}
                      className="font-serif text-xl font-semibold tabular-nums text-[#0F3D2E]"
                    >
                      ₹{finalTotal.toLocaleString('en-IN')}
                    </motion.span>
                  </div>
                </div>

                <div className="mt-3.5 flex gap-2">
                  <button
                    type="button"
                    onClick={handleGoToCheckout}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-5 py-3 text-xs font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#0A2A20]"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#B8934A]" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
