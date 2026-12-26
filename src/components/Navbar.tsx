import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
  useReducedMotion,
} from 'framer-motion';
import { Menu, X, ShoppingCart, LogIn, LogOut, User as UserIcon, Search, PackageCheck, Heart } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { SearchModal } from './SearchModal';
import { useAuth } from '../context/AuthContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { EDITORIAL_EASE, SPRING_SNAPPY } from './MotionPrimitives';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/categories' },
  { label: 'Products', to: '/products' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { totalCount, lastAddedName, openCartDrawer } = useEnquiry();
  const { wishlistCount } = useWishlist();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const isNowScrolled = latest > 36;
    if (isNowScrolled !== scrolled) {
      setScrolled(isNowScrolled);
    }
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#0F3D2E] via-[#B8934A] to-[#0F3D2E] will-change-transform"
      />
      <div
        className={`mx-auto max-w-[1280px] rounded-full border transition-all duration-300 ${
          scrolled
            ? 'border-[#14201B]/12 bg-[#F7F4ED]/88 py-2.5 shadow-[0_10px_30px_-14px_rgba(15,61,46,0.16)] backdrop-blur-md'
            : 'border-transparent bg-[#F7F4ED]/65 py-3.5 backdrop-blur-sm'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3 sm:px-6">
          <Link
            to="/"
            className="min-w-0 shrink rounded-full focus-visible:outline-2 focus-visible:outline-[#0F3D2E]"
            aria-label="Mits Nutraceuticals Home"
          >
            <motion.div
              animate={{ scale: scrolled ? 0.94 : 1 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="origin-left will-change-transform"
            >
              <BrandMark />
            </motion.div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative isolate rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active ? 'text-[#0F3D2E]' : 'text-[#46544E] hover:text-[#14201B]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 z-0 rounded-full bg-[#DCE5DC]/85"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search medicines and products"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#14201B]/15 bg-white/85 px-2.5 text-xs font-medium text-[#46544E] transition-colors hover:border-[#0F3D2E] hover:text-[#14201B] sm:px-3.5"
            >
              <Search className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
              <span className="hidden lg:inline">Search medicine...</span>
            </button>

            {user ? (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/12 bg-white/85 py-1 pr-3 pl-1.5 text-xs font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E]"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0F3D2E] text-[11px] font-semibold text-[#F7F4ED]">
                      {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[96px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: prefersReduced ? 0 : 0.2, ease: EDITORIAL_EASE }}
                      className="absolute right-0 mt-2 w-60 origin-top-right rounded-[18px] border border-[#14201B]/12 bg-[#F7F4ED] p-3 shadow-xl will-change-transform"
                    >
                      <div className="border-b border-[#14201B]/10 pb-2.5">
                        <p className="truncate text-xs font-semibold text-[#14201B]">
                          {user.displayName || 'Signed in'}
                        </p>
                        <p className="truncate text-[11px] text-[#46544E]">{user.email}</p>
                      </div>
                      <Link
                        to="/orders"
                        onClick={() => setAccountOpen(false)}
                        className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#0F3D2E] transition-colors hover:bg-[#DCE5DC]/60"
                      >
                        <PackageCheck className="h-3.5 w-3.5" />
                        <span>My Orders</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          void signOut();
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-white/85 px-3.5 py-2 text-xs font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E] hover:text-[#0F3D2E] sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
                <span>Sign in</span>
              </Link>
            )}

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-white/85 px-2.5 text-xs font-medium text-[#14201B] transition-colors hover:border-[#0F3D2E] sm:px-3"
            >
              <motion.span
                key={`wl-${wishlistCount}`}
                initial={prefersReduced ? false : { scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={SPRING_SNAPPY}
                className="inline-flex items-center"
              >
                <Heart
                  className={`h-3.5 w-3.5 transition-colors ${
                    wishlistCount > 0 ? 'fill-red-500 text-red-500' : 'text-[#0F3D2E]'
                  }`}
                  aria-hidden="true"
                />
              </motion.span>
              {wishlistCount > 0 && (
                <motion.span
                  key={`wlc-${wishlistCount}`}
                  initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0F3D2E] px-1 text-[10px] font-semibold text-[#F7F4ED]"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Open cart drawer (${totalCount} items)`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/15 bg-[#0F3D2E] px-3 py-1.5 text-xs font-medium text-[#F7F4ED] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
            >
              <ShoppingCart className="h-3.5 w-3.5 text-[#DCE5DC] sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <motion.span
                key={`cart-${totalCount}`}
                initial={prefersReduced ? false : { scale: 0.65 }}
                animate={{ scale: 1 }}
                transition={SPRING_SNAPPY}
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B8934A] px-1.5 text-[11px] font-semibold text-[#14201B]"
              >
                {totalCount}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#14201B]/12 bg-[#F7F4ED] text-[#14201B] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lastAddedName && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            role="status"
            aria-live="polite"
            className="mx-auto mt-2 max-w-[1280px] flex justify-end px-2"
          >
            <div className="rounded-full border border-[#0F3D2E]/15 bg-[#0F3D2E] px-4 py-1.5 text-xs font-medium text-[#F7F4ED] shadow-md">
              Added <span className="text-[#DCE5DC]">{lastAddedName}</span> to cart
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="mx-auto mt-2 max-w-[1280px] rounded-[20px] border border-[#14201B]/10 bg-[#F7F4ED]/98 p-4 shadow-xl backdrop-blur-md md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-full px-4 py-3 text-base font-medium ${
                      active
                        ? 'bg-[#DCE5DC]/75 text-[#0F3D2E]'
                        : 'text-[#14201B] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className={`rounded-full px-4 py-3 text-base font-medium ${
                  location.pathname === '/track-order'
                    ? 'bg-[#DCE5DC]/75 text-[#0F3D2E]'
                    : 'text-[#0F3D2E] hover:bg-[#EFEAE0]'
                }`}
              >
                Track Order
              </Link>
              {user ? (
                <>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-full px-4 py-3 text-base font-medium text-[#0F3D2E] hover:bg-[#EFEAE0]"
                  >
                    <PackageCheck className="h-4 w-4" />
                    <span>My Orders</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut();
                    }}
                    className="flex items-center gap-2 rounded-full px-4 py-3 text-left text-base font-medium text-red-700 hover:bg-[#EFEAE0]"
                  >
                    <UserIcon className="h-4 w-4" />
                    <span>Sign out ({user.displayName?.split(' ')[0] || user.email})</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full px-4 py-3 text-base font-medium text-[#0F3D2E] hover:bg-[#EFEAE0]"
                >
                  Sign in with Google
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};
