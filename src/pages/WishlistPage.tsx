import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { EDITORIAL_EASE, ScrollFadeUp } from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useEnquiry();
  const { wishlistProducts, clearWishlist } = useWishlist();

  const handleMoveAllToCart = () => {
    if (wishlistProducts.length === 0) return;
    if (!user) {
      addItem(wishlistProducts[0]);
      return;
    }
    wishlistProducts.forEach((product) => addItem(product));
    navigate('/enquiry');
  };

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Saved Formulations
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-5xl">
              Your Wishlist ({wishlistProducts.length})
            </h1>
            <p className="mt-2 text-sm text-[#46544E]">
              Save clinical &amp; daily nutrition formulations here to compare or move to your cart
              anytime.
            </p>
          </div>

          {wishlistProducts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleMoveAllToCart}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-xs hover:bg-[#0A2A20]"
              >
                <ShoppingCart className="h-3.5 w-3.5 text-[#B8934A]" />
                <span>Add All to Cart</span>
              </button>
              <button
                type="button"
                onClick={clearWishlist}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-white px-4 py-2.5 text-xs font-medium text-[#46544E] hover:border-red-300 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="mt-10 rounded-[24px] border border-[#14201B]/10 bg-white p-12 text-center shadow-xs">
            <Heart className="mx-auto h-10 w-10 text-[#B8934A]" />
            <h2 className="mt-3 font-serif text-2xl text-[#14201B]">Your wishlist is empty</h2>
            <p className="mt-1 text-sm text-[#46544E]">
              Tap the heart icon on any product card to save formulations for quick access.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED]"
            >
              <span>Browse Formulations</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <ScrollFadeUp className="mx-auto mt-8 grid max-w-[1040px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {wishlistProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </ScrollFadeUp>
        )}
      </div>
    </motion.main>
  );
};
