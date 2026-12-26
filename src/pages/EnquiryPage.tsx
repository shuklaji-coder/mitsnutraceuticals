import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Minus,
  Plus,
  Truck,
  CreditCard,
  Banknote,
  Tag,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useCatalog } from '../context/CatalogContext';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';
import { OrderSuccessView } from '../components/OrderSuccessView';
import type { InvoiceData } from '../lib/invoicePdf';

type PaymentMethod = 'Cash on Delivery (COD)' | 'UPI / Online Payment';

function createInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MITS-${y}${m}${d}-${rand}`;
}

export const EnquiryPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { user, loading: authLoading } = useAuth();
  const {
    items,
    removeItem,
    updateQuantity,
    updateQuantityNote,
    clearItems,
    subtotal,
    totalCount,
    appliedCoupon,
    couponDiscount,
    finalTotal,
    applyCoupon,
    removeCoupon,
  } = useEnquiry();
  const { coupons, submitEnquiry } = useCatalog();
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const activeCoupons = coupons.filter((c) => c.active);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery (COD)');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedInvoice, setSubmittedInvoice] = useState<InvoiceData | null>(null);

  useEffect(() => {
    if (!user) return;
    if (!name && user.displayName) setName(user.displayName);
    if (!email && user.email) setEmail(user.email);
  }, [user, name, email]);

  if (!authLoading && !user) {
    return <Navigate to="/login?redirect=/enquiry" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      setError('Please fill in your name, phone number, delivery address, city, and pincode.');
      return;
    }
    setError(null);
    setSubmitting(true);

    const invoiceData: InvoiceData = {
      invoiceNo: createInvoiceNumber(),
      createdAt: new Date().toISOString(),
      customerName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: `${address.trim()}, ${city.trim()} - ${pincode.trim()}`,
      paymentMethod,
      notes: notes.trim() || undefined,
      subtotal,
      couponCode: appliedCoupon?.code,
      couponDiscount: couponDiscount > 0 ? couponDiscount : undefined,
      finalTotal,
      items: items.map((i) => ({
        name: i.product.name,
        categoryName: i.product.categoryName,
        packSize: i.product.packSize,
        quantity: i.quantity,
        price: i.product.price,
        mrp: i.product.mrp,
      })),
    };

    await submitEnquiry({
      source: 'enquiry-cart',
      role: 'Customer Order',
      name: invoiceData.customerName,
      organisation: invoiceData.address,
      contact: `${invoiceData.phone}${invoiceData.email ? ` · ${invoiceData.email}` : ''}`,
      notes: `Invoice: ${invoiceData.invoiceNo} | Payment: ${paymentMethod} | Order Total: ₹${finalTotal.toLocaleString(
        'en-IN',
      )}${
        appliedCoupon && couponDiscount > 0
          ? ` (Coupon ${appliedCoupon.code}: -₹${couponDiscount.toLocaleString('en-IN')})`
          : ''
      } (${totalCount} items)${notes.trim() ? ` | Note: ${notes.trim()}` : ''}`,
      userId: user?.uid,
      userEmail: user?.email ?? undefined,
      invoiceData,
      items: items.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        categoryName: i.product.categoryName,
        quantityNote: `${i.quantity}x · ₹${i.product.price}${
          i.quantityNote ? ` (${i.quantityNote})` : ''
        }`,
      })),
    });

    clearItems();
    setSubmitting(false);
    setSubmittedInvoice(invoiceData);
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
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
        {!submittedInvoice && (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
                Checkout &amp; Delivery
              </span>
              <h1 className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-5xl">
                Your Cart ({totalCount})
              </h1>
            </div>

            {user && (
              <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#0F3D2E]/15 bg-white px-3.5 py-1.5 text-xs text-[#14201B] shadow-xs sm:self-auto">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    className="h-6 w-6 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />
                )}
                <span>
                  Signed in as{' '}
                  <strong className="font-semibold text-[#0F3D2E]">
                    {user.displayName || user.email}
                  </strong>
                </span>
              </div>
            )}
          </div>
        )}

        {submittedInvoice ? (
          <OrderSuccessView invoice={submittedInvoice} />
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-[#14201B]/10 bg-white p-10 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-[#0F3D2E]/45" />
            <h2 className="mt-3 font-serif text-2xl text-[#14201B]">Your cart is empty</h2>
            <p className="mt-1 text-sm text-[#46544E]">
              Add products from our nutrition range to place your order.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED]"
            >
              <span>Shop Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Cart Items */}
            <div className="space-y-4 lg:col-span-7">
              {items.map(({ product, quantity, quantityNote }) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 rounded-[20px] border border-[#14201B]/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                >
                  <Link to={`/products/${product.slug}`} className="shrink-0">
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      className="h-20 w-20 rounded-[14px] bg-[#EFEAE0] object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={`/products/${product.slug}`}
                        className="font-serif text-lg font-medium text-[#14201B] hover:text-[#0F3D2E]"
                      >
                        {product.name}
                      </Link>
                      <p className="font-serif text-lg font-semibold tabular-nums text-[#0F3D2E]">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <p className="text-xs text-[#46544E]">
                      {product.packSize} · {product.flavourOrVariant} · ₹
                      {product.price.toLocaleString('en-IN')} each
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#0F3D2E]/20 bg-[#F7F4ED] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, -1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-semibold text-[#14201B]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0F3D2E] shadow-xs hover:bg-[#0F3D2E] hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={quantityNote}
                        onChange={(e) => updateQuantityNote(product.id, e.target.value)}
                        placeholder="Flavour / gift note (optional)"
                        className="min-w-[160px] flex-1 rounded-lg border border-[#14201B]/12 bg-[#F7F4ED] px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-full border border-[#14201B]/12 text-red-600 hover:bg-red-50 sm:self-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {/* Coupon Code Box */}
              <div className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A5C22]">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Promo / Coupon Code</span>
                </div>

                {appliedCoupon ? (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#0F3D2E]/25 bg-[#DCE5DC]/55 px-4 py-2.5 text-xs">
                    <span className="flex items-center gap-2 font-semibold text-[#0F3D2E]">
                      <Check className="h-4 w-4" />
                      <span>
                        {appliedCoupon.code} applied · {appliedCoupon.discountPercent}% OFF (- ₹
                        {couponDiscount.toLocaleString('en-IN')})
                      </span>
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
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code (e.g. MITS10)"
                      className="min-w-0 flex-1 rounded-full border border-[#14201B]/15 bg-[#F7F4ED]/70 px-4 py-2 text-xs font-medium uppercase focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = applyCoupon(couponInput);
                        setCouponFeedback(res);
                        if (res.ok) setCouponInput('');
                      }}
                      className="rounded-full bg-[#0F3D2E] px-5 py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20]"
                    >
                      Apply Coupon
                    </button>
                  </div>
                )}

                {couponFeedback && !appliedCoupon && (
                  <p
                    className={`mt-2 text-xs font-medium ${
                      couponFeedback.ok ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}

                {!appliedCoupon && activeCoupons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeCoupons.map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => {
                          const res = applyCoupon(cp.code);
                          setCouponFeedback(res);
                        }}
                        className="rounded-full border border-dashed border-[#B8934A]/70 bg-[#F7F4ED] px-3 py-1 text-[11px] font-semibold text-[#7A5C22] transition-colors hover:border-[#0F3D2E] hover:bg-[#DCE5DC]/45 hover:text-[#0F3D2E]"
                      >
                        {cp.code} · {cp.discountPercent}% OFF (Min ₹{cp.minOrderAmount})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Breakdown Summary */}
              <div className="space-y-2 rounded-[20px] border border-[#0F3D2E]/15 bg-[#DCE5DC]/40 p-5 text-sm">
                <div className="flex items-center justify-between text-[#46544E]">
                  <span>Items Subtotal ({totalCount} units)</span>
                  <span className="font-medium text-[#14201B]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {couponDiscount > 0 && appliedCoupon && (
                  <div className="flex items-center justify-between font-medium text-[#0F3D2E]">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>- ₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#46544E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#0F3D2E]" />
                    Delivery (All over India)
                  </span>
                  <span className="font-semibold text-[#0F3D2E]">FREE</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#0F3D2E]/15 pt-3">
                  <span className="font-serif text-lg font-medium text-[#14201B]">
                    Total Payable
                  </span>
                  <span className="font-serif text-2xl font-semibold tabular-nums text-[#0F3D2E]">
                    ₹{finalTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Customer Checkout Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-4 self-start rounded-[22px] border border-[#14201B]/10 bg-white p-6 shadow-xs lg:col-span-5"
            >
              <div>
                <h2 className="font-serif text-2xl text-[#14201B]">Delivery Details</h2>
                <p className="mt-0.5 text-xs text-[#46544E]">
                  Enter your shipping address to place your order
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                  Delivery Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat no., Building, Street, Area"
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    City / State *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Mumbai"
                    className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="400001"
                    className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                  Payment Method
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'Cash on Delivery (COD)' as PaymentMethod,
                      label: 'Cash on Delivery',
                      Icon: Banknote,
                    },
                    {
                      id: 'UPI / Online Payment' as PaymentMethod,
                      label: 'UPI / Online',
                      Icon: CreditCard,
                    },
                  ].map(({ id, label, Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`flex items-center justify-center gap-2 rounded-[12px] border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#F7F4ED]'
                            : 'border-[#14201B]/15 bg-[#F7F4ED]/65 text-[#14201B] hover:border-[#0F3D2E]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                  Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Call before delivery"
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-3.5 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                />
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#0F3D2E] py-3.5 text-sm font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#0A2A20] disabled:opacity-60"
              >
                {submitting ? 'Placing Order...' : `Place Order · ₹${finalTotal.toLocaleString('en-IN')}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </motion.main>
  );
};
