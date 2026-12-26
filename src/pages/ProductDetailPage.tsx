import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  Heart,
  Maximize2,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useWishlist } from '../context/WishlistContext';
import { CERTIFICATIONS, COMPANY_INFO } from '../data/mitsData';
import {
  EDITORIAL_EASE,
  ScrollFadeUp,
  ScrollRevealScale,
  SPRING_SNAPPY,
} from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';
import { ProductCard } from '../components/ProductCard';

type DetailTab = 'specs' | 'guidance' | 'quality';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { user } = useAuth();
  const { products, categories } = useCatalog();
  const { addItem, getQuantity, updateQuantity } = useEnquiry();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const product = products.find((p) => p.slug === slug);

  const [selectedQty, setSelectedQty] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('specs');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedQty(1);
    setActiveTab('specs');
    setLightboxOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const categoryInfo = useMemo(
    () => (product ? categories.find((c) => c.id === product.categoryId) : undefined),
    [categories, product],
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.categoryId === product.categoryId,
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.categoryId !== product.categoryId,
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <main className="pt-32 pb-24 sm:pt-40">
        <div className="mx-auto max-w-xl px-5 text-center">
          <h1 className="font-serif text-3xl text-[#14201B]">Product not found</h1>
          <p className="mt-2 text-sm text-[#46544E]">
            This formulation may have been renamed or removed from the catalog.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to all products</span>
          </Link>
        </div>
      </main>
    );
  }

  const inCartQty = getQuantity(product.id);
  const wishlisted = isWishlisted(product.id);
  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPct =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const waHref = `https://wa.me/${COMPANY_INFO.whatsapp.digits}?text=${encodeURIComponent(
    `Hello Mits Nutraceuticals, I would like to enquire about ${product.name} (${product.packSize} · ₹${product.price}).`,
  )}`;

  const handleAddSelectedToCart = () => {
    if (!user) {
      addItem(product);
      return;
    }
    for (let i = 0; i < selectedQty; i++) {
      addItem(product);
    }
    setSelectedQty(1);
  };

  const handleBookNow = () => {
    if (!user) {
      addItem(product);
      return;
    }
    if (inCartQty === 0) {
      for (let i = 0; i < selectedQty; i++) {
        addItem(product);
      }
    }
    navigate('/enquiry');
  };

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-34"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#46544E]">
          <Link to="/" className="hover:text-[#0F3D2E]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <Link to="/products" className="hover:text-[#0F3D2E]">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <Link
            to={`/products?category=${product.categoryId}`}
            className="hover:text-[#0F3D2E]"
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <span className="font-medium text-[#14201B]">{product.name}</span>
        </nav>

        {/* Main 2-Column Product Showcase */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Image Gallery Column */}
          <ScrollRevealScale className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-4">
              <div className="card-sheen group relative overflow-hidden rounded-[26px] border border-[#14201B]/12 bg-white shadow-[0_18px_46px_-20px_rgba(15,61,46,0.18)]">
                <SmartImage
                  src={product.image}
                  alt={product.imageAlt}
                  aspectClass="aspect-square"
                  badgeText={product.categoryName}
                />
                {hasDiscount && discountPct > 0 && (
                  <span className="absolute top-4 right-4 z-10 rounded-full bg-[#B8934A] px-3 py-1 text-xs font-bold text-[#14201B] shadow-sm">
                    {discountPct}% OFF
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Zoom ${product.name} image`}
                  className="absolute right-4 bottom-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#14201B]/15 bg-[#F7F4ED]/95 px-3 py-1.5 text-xs font-medium text-[#14201B] shadow-sm backdrop-blur-xs transition-transform hover:scale-105"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#0F3D2E]" />
                  <span>Zoom</span>
                </button>
              </div>

              {/* Trust Highlights below image */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-[16px] border border-[#14201B]/10 bg-white p-3 text-center">
                  <Truck className="mx-auto h-4 w-4 text-[#0F3D2E]" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#14201B]">Pan-India</p>
                  <p className="text-[10px] text-[#46544E]">Free Shipping</p>
                </div>
                <div className="rounded-[16px] border border-[#14201B]/10 bg-white p-3 text-center">
                  <FlaskConical className="mx-auto h-4 w-4 text-[#0F3D2E]" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#14201B]">WHO-GMP</p>
                  <p className="text-[10px] text-[#46544E]">Quality Tested</p>
                </div>
                <div className="rounded-[16px] border border-[#14201B]/10 bg-white p-3 text-center transition-transform duration-200 hover:-translate-y-0.5">
                  <Package className="mx-auto h-4 w-4 text-[#0F3D2E]" />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#14201B]">
                    {product.packSize}
                  </p>
                  <p className="text-[10px] text-[#46544E]">{product.format}</p>
                </div>
              </div>
            </div>
          </ScrollRevealScale>

          {/* Right Product Details & Purchase Controls */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#DCE5DC]/85 px-3 py-1 text-xs font-semibold text-[#0F3D2E]">
                {product.categoryName}
              </span>
              <span className="rounded-full border border-[#14201B]/12 bg-white px-3 py-1 text-xs font-medium text-[#46544E]">
                {product.format}
              </span>
              {product.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#B8934A]/20 px-3 py-1 text-xs font-semibold text-[#7A5C22]">
                  <Sparkles className="h-3 w-3" />
                  Featured Formulation
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-4xl font-normal tracking-tight text-[#14201B] sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#46544E] sm:text-lg">
              {product.descriptor}
            </p>

            {/* Price Box */}
            <div className="mt-6 rounded-[20px] border border-[#0F3D2E]/15 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-4xl font-semibold tabular-nums text-[#0F3D2E]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {hasDiscount && product.mrp && (
                  <>
                    <span className="text-base tabular-nums text-[#46544E] line-through">
                      MRP ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                    <span className="rounded-full bg-[#B8934A]/25 px-3 py-1 text-xs font-semibold text-[#7A5C22]">
                      Save ₹{(product.mrp - product.price).toLocaleString('en-IN')} ({discountPct}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#46544E]">
                Pack size: <strong className="text-[#14201B]">{product.packSize}</strong> · Profile:{' '}
                <strong className="text-[#14201B]">{product.flavourOrVariant}</strong>
              </p>

              {/* Quantity & Add to Cart Row */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                {inCartQty === 0 ? (
                  <>
                    <div className="inline-flex items-center justify-between gap-3 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-1.5 sm:w-36">
                      <button
                        type="button"
                        onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14201B] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-sm font-semibold tabular-nums text-[#14201B]">
                        {selectedQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedQty((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14201B] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      onClick={handleAddSelectedToCart}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3.5 text-sm font-semibold text-[#F7F4ED] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#0A2A20]"
                    >
                      <ShoppingCart className="h-4 w-4 text-[#B8934A]" />
                      <span>
                        Add to Cart · ₹{(product.price * selectedQty).toLocaleString('en-IN')}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      onClick={handleBookNow}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0F3D2E] bg-[#DCE5DC]/60 px-6 py-3.5 text-sm font-semibold text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#F7F4ED]"
                    >
                      <span>Book Now</span>
                    </motion.button>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center justify-between gap-3 rounded-full border border-[#0F3D2E]/25 bg-[#DCE5DC]/65 px-3 py-1.5 sm:w-44">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, -1)}
                        aria-label={`Decrease ${product.name} in cart`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-semibold text-[#0F3D2E]">
                        {inCartQty} in Cart
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, 1)}
                        aria-label={`Increase ${product.name} in cart`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <Link
                      to="/enquiry"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3.5 text-sm font-semibold text-[#F7F4ED] shadow-sm hover:bg-[#0A2A20]"
                    >
                      <Check className="h-4 w-4 text-[#B8934A]" />
                      <span>
                        Go to Cart · ₹{(product.price * inCartQty).toLocaleString('en-IN')}
                      </span>
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#14201B]/8 pt-4">
                <motion.button
                  type="button"
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  onClick={() => toggleWishlist(product)}
                  aria-pressed={wishlisted}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                    wishlisted
                      ? 'border-red-200 bg-red-50 text-red-600'
                      : 'border-[#14201B]/15 bg-[#F7F4ED] text-[#14201B] hover:border-red-300 hover:text-red-600'
                  }`}
                >
                  <motion.span
                    animate={
                      wishlisted && !prefersReduced
                        ? { scale: [1, 1.35, 1] }
                        : { scale: 1 }
                    }
                    transition={SPRING_SNAPPY}
                    className="inline-flex"
                  >
                    <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                  </motion.span>
                  <span>{wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
                </motion.button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-4 py-2 text-xs font-medium text-[#14201B] hover:border-[#0F3D2E]"
                >
                  <span>WhatsApp Enquiry</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`tel:${COMPANY_INFO.phones[0].replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-4 py-2 text-xs font-medium text-[#14201B] hover:border-[#0F3D2E]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0F3D2E]" />
                  <span>{COMPANY_INFO.phones[0]}</span>
                </a>
              </div>
            </div>

            {/* Medical Supervision Notice */}
            {product.clinicalSupervision && (
              <div className="mt-5 flex items-start gap-3 rounded-[18px] border border-[#0F3D2E]/20 bg-[#DCE5DC]/45 p-4 text-xs leading-relaxed text-[#0F3D2E]">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">Clinical Nutrition · Use under medical supervision</p>
                  <p className="mt-0.5 text-[#14201B]/80">
                    Intended for clinical nutritional support under the guidance of a physician or
                    qualified clinical dietitian.
                  </p>
                </div>
              </div>
            )}

            {/* Tabbed Details: Specifications / Usage & Storage / Quality */}
            <div className="mt-7 overflow-hidden rounded-[22px] border border-[#14201B]/10 bg-white">
              <div
                role="tablist"
                aria-label="Product specification tabs"
                className="flex border-b border-[#14201B]/10 bg-[#EFEAE0]/50 px-3 pt-2"
              >
                {[
                  { id: 'specs', label: 'Specifications' },
                  { id: 'guidance', label: 'Usage & Storage' },
                  { id: 'quality', label: 'Quality & Certifications' },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setActiveTab(tab.id as DetailTab)}
                      className={`relative px-4 py-3 text-xs font-semibold transition-colors sm:text-sm ${
                        active ? 'text-[#0F3D2E]' : 'text-[#46544E] hover:text-[#14201B]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {active && (
                        <motion.span
                          layoutId="product-detail-tab-line"
                          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                          className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#0F3D2E]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'specs' && (
                    <motion.dl
                      key="tab-specs"
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                      <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                          Composition Summary
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-[#14201B]">
                          {product.compositionSummary}
                        </dd>
                      </div>
                      <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                          Flavour / Variant
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-[#14201B]">
                          {product.flavourOrVariant}
                        </dd>
                      </div>
                      <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                          Pack Size
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-[#14201B]">
                          {product.packSize}
                        </dd>
                      </div>
                      <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                          Dosage Format
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-[#14201B]">
                          {product.format}
                        </dd>
                      </div>
                      {categoryInfo && (
                        <div className="rounded-[14px] bg-[#F7F4ED] p-3.5 sm:col-span-2">
                          <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                            Therapeutic Category ({categoryInfo.needLabel})
                          </dt>
                          <dd className="mt-1 text-sm text-[#14201B]">
                            {categoryInfo.shortDescription}
                          </dd>
                        </div>
                      )}
                    </motion.dl>
                  )}

                  {activeTab === 'guidance' && (
                    <motion.div
                      key="tab-guidance"
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="space-y-3 text-sm leading-relaxed text-[#46544E]"
                    >
                      <p>
                        <strong className="text-[#14201B]">Administration:</strong>{' '}
                        {product.format === 'Powder Tin'
                          ? 'Reconstitute the recommended scoop quantity in lukewarm water or milk as advised by a healthcare professional, and consume immediately after preparation.'
                          : product.format === 'Oral Liquid / Oil'
                            ? 'Measure carefully with a clean dosing spoon or enteral feeding guidance provided by your hospital nutritionist.'
                            : 'Take with water after meals or as directed by your physician or clinical dietitian.'}
                      </p>
                      <p>
                        <strong className="text-[#14201B]">Storage:</strong> Store tightly closed in
                        a cool, dry place away from direct sunlight and moisture. Keep out of reach of
                        children.
                      </p>
                      <p className="text-xs text-[#46544E]/85">
                        Note: Not for parenteral use. Consult a qualified clinician for individual
                        nutritional protocols.
                      </p>
                    </motion.div>
                  )}

                  {activeTab === 'quality' && (
                    <motion.div
                      key="tab-quality"
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    >
                      <p className="text-sm text-[#46544E]">
                        Formulated for {COMPANY_INFO.name} (Vasai (W), Est. {COMPANY_INFO.foundedYear})
                        under audited food-safety and quality standards:
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {CERTIFICATIONS.map((cert) => (
                          <div
                            key={cert.code}
                            className="rounded-[14px] border border-[#14201B]/10 bg-[#F7F4ED] p-3"
                          >
                            <p className="font-serif text-sm font-medium text-[#0F3D2E]">
                              {cert.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#46544E]">{cert.scope}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Related Formulations */}
        {relatedProducts.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-20 border-t border-[#14201B]/10 pt-14">
            <ScrollFadeUp className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
                  Explore More
                </span>
                <h2
                  id="related-heading"
                  className="mt-1.5 font-serif text-3xl font-normal text-[#14201B]"
                >
                  Related formulations
                </h2>
              </div>
              <Link
                to="/products"
                className="text-sm font-medium text-[#0F3D2E] hover:underline"
              >
                View all {products.length} products →
              </Link>
            </ScrollFadeUp>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel, idx) => (
                <ScrollFadeUp key={rel.id} index={idx}>
                  <ProductCard product={rel} />
                </ScrollFadeUp>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Image Zoom Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} enlarged image`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201B]/85 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-[24px] bg-[#F7F4ED] p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom"
                className="absolute top-5 right-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#14201B] shadow-md"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={product.image}
                alt={product.imageAlt}
                className="aspect-square w-full rounded-[16px] object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
};
