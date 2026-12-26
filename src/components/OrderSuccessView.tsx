import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  FileDown,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { downloadInvoicePdf, type InvoiceData } from '../lib/invoicePdf';

interface OrderSuccessViewProps {
  invoice: InvoiceData;
}

const CELEBRATION_DOTS = [
  { x: -64, y: -38, color: '#B8934A', size: 8, delay: 0.15 },
  { x: 68, y: -42, color: '#0F3D2E', size: 7, delay: 0.22 },
  { x: -78, y: 18, color: '#DCE5DC', size: 9, delay: 0.28 },
  { x: 76, y: 22, color: '#B8934A', size: 6, delay: 0.34 },
  { x: -34, y: -64, color: '#0F3D2E', size: 6, delay: 0.2 },
  { x: 38, y: -66, color: '#DCE5DC', size: 8, delay: 0.26 },
];

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({ invoice }) => {
  const prefersReduced = useReducedMotion();
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadInvoicePdf(invoice);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3200);
    } finally {
      setDownloading(false);
    }
  };

  const totalUnits = invoice.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.5, ease: EDITORIAL_EASE }}
      className="mx-auto mt-4 max-w-3xl"
    >
      {/* Animated Celebration Header */}
      <div className="relative overflow-hidden rounded-[28px] border border-[#0F3D2E]/15 bg-gradient-to-b from-[#0F3D2E] via-[#0F3D2E] to-[#0A2A20] px-6 py-10 text-center text-[#F7F4ED] shadow-[0_28px_70px_-24px_rgba(15,61,46,0.48)] sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,_rgba(184,147,74,0.22)_0%,_transparent_70%)] blur-2xl"
        />

        {/* Animated Checkmark + Pulse Rings */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          {!prefersReduced &&
            [0, 1].map((ring) => (
              <motion.span
                key={ring}
                aria-hidden="true"
                initial={{ scale: 0.65, opacity: 0.6 }}
                animate={{ scale: 1.75, opacity: 0 }}
                transition={{
                  duration: 1.8,
                  delay: ring * 0.45,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="pointer-events-none absolute inset-0 rounded-full border border-[#B8934A]/65"
              />
            ))}

          {!prefersReduced &&
            CELEBRATION_DOTS.map((dot, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{
                  x: dot.x,
                  y: dot.y,
                  scale: [0, 1.2, 0.9],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1.4,
                  delay: dot.delay,
                  ease: EDITORIAL_EASE,
                }}
                style={{
                  width: dot.size,
                  height: dot.size,
                  backgroundColor: dot.color,
                }}
                className="pointer-events-none absolute rounded-full"
              />
            ))}

          <motion.div
            initial={prefersReduced ? { scale: 1 } : { scale: 0.4, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#B8934A] bg-[#F7F4ED] shadow-xl"
          >
            <svg viewBox="0 0 36 36" className="h-10 w-10" fill="none" aria-hidden="true">
              <motion.path
                d="M9 18.5L15.2 24.5L27 12"
                stroke="#0F3D2E"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="40"
                initial={{ strokeDashoffset: prefersReduced ? 0 : 40 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.55, delay: 0.2, ease: EDITORIAL_EASE }}
              />
            </svg>
          </motion.div>
        </div>

        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25, ease: EDITORIAL_EASE }}
          className="relative z-10"
        >
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#B8934A]/50 bg-[#B8934A]/18 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F7F4ED]">
            <Sparkles className="h-3.5 w-3.5 text-[#B8934A]" />
            <span>ORDER CONFIRMED · {invoice.invoiceNo}</span>
          </span>

          <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight text-[#F7F4ED] sm:text-4xl">
            Thank you, {invoice.customerName}!
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#DCE5DC]/90">
            Your order of{' '}
            <strong className="text-[#F7F4ED]">
              ₹{(invoice.finalTotal ?? invoice.subtotal).toLocaleString('en-IN')}
            </strong>{' '}
            ({totalUnits} {totalUnits === 1 ? 'unit' : 'units'} · {invoice.paymentMethod}) has been
            placed. Download your official invoice bill below.
          </p>

          {/* Primary Actions */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-full bg-[#B8934A] px-6 py-3 text-sm font-semibold text-[#14201B] shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#c8a258] disabled:opacity-70"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Invoice Downloaded!</span>
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4" />
                  <span>{downloading ? 'Generating PDF...' : 'Download Bill (PDF)'}</span>
                </>
              )}
            </button>

            <Link
              to={`/track-order?invoice=${encodeURIComponent(invoice.invoiceNo)}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#F7F4ED]/30 bg-[#F7F4ED]/10 px-5 py-3 text-sm font-medium text-[#F7F4ED] transition-colors hover:bg-[#F7F4ED]/20"
            >
              <Truck className="h-4 w-4 text-[#B8934A]" />
              <span>Track Order</span>
            </Link>

            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-full border border-[#F7F4ED]/30 bg-[#F7F4ED]/10 px-5 py-3 text-sm font-medium text-[#F7F4ED] transition-colors hover:bg-[#F7F4ED]/20"
            >
              <PackageCheck className="h-4 w-4 text-[#B8934A]" />
              <span>View My Orders</span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Digital Invoice / Bill Preview Card */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35, ease: EDITORIAL_EASE }}
        className="mt-6 overflow-hidden rounded-[24px] border border-[#14201B]/12 bg-white shadow-[0_16px_42px_-18px_rgba(15,61,46,0.16)]"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#14201B]/10 bg-[#F7F4ED] px-6 py-5 sm:flex-row sm:items-center">
          <BrandMark />
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A5C22]">
              Official Order Bill
            </p>
            <p className="font-mono text-xs font-semibold text-[#14201B]">{invoice.invoiceNo}</p>
            <p className="text-[11px] text-[#46544E]">
              {new Date(invoice.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-4 rounded-[16px] bg-[#F7F4ED]/75 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" />
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#46544E]">
                  Deliver To
                </p>
                <p className="mt-1 font-medium text-[#14201B]">{invoice.customerName}</p>
                <p className="text-[#46544E]">{invoice.address}</p>
                <p className="mt-0.5 text-[#46544E]">
                  {invoice.phone}
                  {invoice.email ? ` · ${invoice.email}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" />
              <div>
                <p className="font-semibold uppercase tracking-wider text-[#46544E]">
                  Payment &amp; Dispatch
                </p>
                <p className="mt-1 font-medium text-[#14201B]">{invoice.paymentMethod}</p>
                <p className="text-[#0F3D2E] font-medium">Free Pan-India Delivery</p>
                {invoice.notes && (
                  <p className="mt-0.5 text-[#46544E]">Note: {invoice.notes}</p>
                )}
              </div>
            </div>
          </div>

          {/* Itemized List */}
          <div className="mt-5 divide-y divide-[#14201B]/8">
            {invoice.items.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-serif text-base font-medium text-[#14201B]">{item.name}</p>
                  <p className="text-xs text-[#46544E]">
                    {item.packSize} · Qty {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>
                <p className="shrink-0 font-serif text-base font-semibold tabular-nums text-[#0F3D2E]">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-4 space-y-2 border-t border-[#14201B]/10 pt-4 text-sm">
            {invoice.couponCode && invoice.couponDiscount && invoice.couponDiscount > 0 && (
              <>
                <div className="flex justify-between text-[#46544E]">
                  <span>Items Subtotal</span>
                  <span>₹{invoice.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-medium text-[#0F3D2E]">
                  <span>Coupon ({invoice.couponCode})</span>
                  <span>- ₹{invoice.couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-[#46544E]">
              <span>Shipping</span>
              <span className="font-semibold text-[#0F3D2E]">FREE</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg font-medium text-[#14201B]">Total Payable</span>
              <span className="font-serif text-2xl font-semibold tabular-nums text-[#0F3D2E]">
                ₹{(invoice.finalTotal ?? invoice.subtotal).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-[#14201B]/8 pt-4 text-xs text-[#46544E] sm:flex-row">
            <span className="inline-flex items-center gap-1.5 text-[#0F3D2E]">
              <ShieldCheck className="h-4 w-4" />
              <span>WHO-GMP · ISO 22000:2018 · FSSAI Certified Formulations</span>
            </span>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 font-semibold text-[#0F3D2E] hover:underline"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
