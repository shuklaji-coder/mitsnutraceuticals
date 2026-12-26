import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  FileDown,
  MessageCircle,
  Package,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { EnquiryStatus, OrderTrackingRecord, useCatalog } from '../context/CatalogContext';
import { COMPANY_INFO } from '../data/mitsData';
import { db } from '../lib/firebase';
import { downloadInvoicePdf, type InvoiceData } from '../lib/invoicePdf';
import { EDITORIAL_EASE, ScrollFadeUp, SPRING_SNAPPY } from '../components/MotionPrimitives';

const TRACKING_STEPS: { key: EnquiryStatus; label: string; desc: string }[] = [
  { key: 'new', label: 'Order Placed', desc: 'Order received & invoice generated' },
  { key: 'reviewed', label: 'Verified & Packed', desc: 'Formulation check at Vasai (W)' },
  { key: 'contacted', label: 'Dispatched / Confirmed', desc: 'Out for Pan-India delivery' },
];

function getStepIndex(status: EnquiryStatus): number {
  if (status === 'new') return 0;
  if (status === 'reviewed') return 1;
  if (status === 'contacted' || status === 'archived') return 2;
  return 0;
}

export const TrackOrderPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [searchParams] = useSearchParams();
  const { enquiries } = useCatalog();

  const [invoiceInput, setInvoiceInput] = useState(() => searchParams.get('invoice') || '');
  const [phoneInput, setPhoneInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<OrderTrackingRecord | null>(null);
  const [matchedInvoicePdf, setMatchedInvoicePdf] = useState<InvoiceData | null>(null);

  const runLookup = async (invRaw: string, phoneRaw: string) => {
    const cleanInvoice = invRaw.trim().toUpperCase();
    const cleanPhoneDigits = phoneRaw.replace(/\D/g, '');
    if (!cleanInvoice || cleanPhoneDigits.length < 4) {
      setError('Please enter your Invoice Number and at least the last 4 digits of your phone number.');
      setMatchedRecord(null);
      setMatchedInvoicePdf(null);
      return;
    }

    setError(null);
    setSearching(true);

    // 1. Check local browser orders first (works offline and supports full PDF download)
    const localMatch = enquiries.find((entry) => {
      const entryInv = entry.invoiceData?.invoiceNo?.toUpperCase();
      if (entryInv !== cleanInvoice) return false;
      const entryDigits = (entry.invoiceData?.phone || entry.contact || '').replace(/\D/g, '');
      return (
        entryDigits.endsWith(cleanPhoneDigits) ||
        cleanPhoneDigits.endsWith(entryDigits) ||
        entryDigits === cleanPhoneDigits
      );
    });

    if (localMatch?.invoiceData) {
      const inv = localMatch.invoiceData;
      const digits = inv.phone.replace(/\D/g, '');
      setMatchedRecord({
        invoiceNo: inv.invoiceNo,
        phoneDigits: digits,
        phoneLast4: digits.slice(-4),
        customerName: inv.customerName,
        citySummary: inv.address,
        paymentMethod: inv.paymentMethod,
        subtotal: inv.subtotal,
        couponCode: inv.couponCode,
        couponDiscount: inv.couponDiscount,
        finalTotal: inv.finalTotal ?? inv.subtotal,
        status: localMatch.status,
        createdAt: localMatch.createdAt,
        items: inv.items.map((item) => ({
          name: item.name,
          packSize: item.packSize,
          quantity: item.quantity,
          price: item.price,
        })),
      });
      setMatchedInvoicePdf(inv);
      setSearching(false);
      return;
    }

    // 2. Fallback to Firestore single-doc public tracking lookup
    try {
      const snap = await getDoc(doc(db, 'order_tracking', cleanInvoice));
      if (!snap.exists()) {
        setError(
          `No order found for invoice "${cleanInvoice}". Please verify the invoice number on your PDF bill.`,
        );
        setMatchedRecord(null);
        setMatchedInvoicePdf(null);
        setSearching(false);
        return;
      }

      const data = snap.data() as OrderTrackingRecord;
      const storedDigits = (data.phoneDigits || '').replace(/\D/g, '');
      const phoneMatches =
        storedDigits.endsWith(cleanPhoneDigits) ||
        cleanPhoneDigits.endsWith(storedDigits) ||
        (data.phoneLast4 && cleanPhoneDigits.endsWith(data.phoneLast4));

      if (!phoneMatches) {
        setError('Phone number does not match this invoice. Please check and try again.');
        setMatchedRecord(null);
        setMatchedInvoicePdf(null);
        setSearching(false);
        return;
      }

      setMatchedRecord(data);
      setMatchedInvoicePdf(null);
    } catch {
      setError('Unable to reach order tracking right now. Please contact our support team.');
      setMatchedRecord(null);
      setMatchedInvoicePdf(null);
    } finally {
      setSearching(false);
    }
  };

  // Auto-populate recent local invoice hint if pre-filled via URL query
  useEffect(() => {
    const prefill = searchParams.get('invoice');
    if (prefill) {
      setInvoiceInput(prefill);
    }
  }, [searchParams]);

  const activeStepIdx = matchedRecord ? getStepIndex(matchedRecord.status) : 0;

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[920px] px-5 sm:px-8">
        <ScrollFadeUp className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/65 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#0F3D2E]">
            <Truck className="h-3.5 w-3.5 text-[#7A5C22]" aria-hidden="true" />
            <span>No Login Required</span>
          </span>
          <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#14201B] sm:text-5xl">
            Track Your Order
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#46544E] sm:text-base">
            Enter your Invoice Number (from your order confirmation or PDF bill) and mobile number
            to check live dispatch status.
          </p>
        </ScrollFadeUp>

        {/* Lookup Form */}
        <ScrollFadeUp index={1}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runLookup(invoiceInput, phoneInput);
            }}
            className="mt-8 rounded-[24px] border border-[#14201B]/12 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(15,61,46,0.16)] sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="track-invoice"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]"
                >
                  Invoice Number *
                </label>
                <input
                  id="track-invoice"
                  type="text"
                  required
                  value={invoiceInput}
                  onChange={(e) => setInvoiceInput(e.target.value.toUpperCase())}
                  placeholder="e.g. MITS-20261226-4821"
                  className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-4 py-2.5 font-mono text-sm uppercase focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="track-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]"
                >
                  Registered Phone (or last 4 digits) *
                </label>
                <input
                  id="track-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="e.g. 9892878916 or 8916"
                  className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED]/65 px-4 py-2.5 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#46544E]">
                Already signed in?{' '}
                <Link to="/orders" className="font-semibold text-[#0F3D2E] hover:underline">
                  View My Orders →
                </Link>
              </p>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-7 py-3 text-sm font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#0A2A20] disabled:opacity-60"
              >
                <Search className="h-4 w-4 text-[#B8934A]" />
                <span>{searching ? 'Checking...' : 'Track Order'}</span>
              </button>
            </div>
          </form>
        </ScrollFadeUp>

        {/* Result Card */}
        {matchedRecord && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_SNAPPY}
            className="mt-8 overflow-hidden rounded-[24px] border border-[#0F3D2E]/15 bg-white shadow-[0_18px_46px_-20px_rgba(15,61,46,0.2)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#14201B]/10 bg-[#0F3D2E] px-6 py-5 text-[#F7F4ED]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8934A]">
                  Invoice Status
                </p>
                <h2 className="mt-0.5 font-mono text-lg font-semibold">
                  {matchedRecord.invoiceNo}
                </h2>
                <p className="mt-0.5 text-xs text-[#DCE5DC]/85">
                  Placed on {new Date(matchedRecord.createdAt).toLocaleString('en-IN')} ·{' '}
                  {matchedRecord.paymentMethod}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {matchedInvoicePdf && (
                  <button
                    type="button"
                    onClick={() => void downloadInvoicePdf(matchedInvoicePdf)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#B8934A] px-4 py-2 text-xs font-semibold text-[#14201B] hover:bg-[#c8a258]"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Download Bill PDF</span>
                  </button>
                )}
                <a
                  href={`https://wa.me/${COMPANY_INFO.whatsapp.digits}?text=${encodeURIComponent(
                    `Hello Mits Nutraceuticals, checking status for Invoice ${matchedRecord.invoiceNo}.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F4ED]/30 bg-[#F7F4ED]/10 px-4 py-2 text-xs font-semibold text-[#F7F4ED] hover:bg-[#F7F4ED]/20"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#B8934A]" />
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </div>

            <div className="p-6">
              {/* 3-Step Visual Progress */}
              <div className="grid grid-cols-1 gap-4 rounded-[18px] bg-[#F7F4ED] p-5 sm:grid-cols-3">
                {TRACKING_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIdx;
                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          completed
                            ? 'border-[#0F3D2E] bg-[#0F3D2E] text-[#F7F4ED]'
                            : 'border-[#14201B]/20 bg-white text-[#46544E]'
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="h-4 w-4 text-[#B8934A]" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`font-serif text-sm font-medium ${
                            completed ? 'text-[#0F3D2E]' : 'text-[#46544E]'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-[#46544E]">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Customer & Summary */}
              <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-[16px] border border-[#14201B]/10 p-4">
                  <p className="font-semibold uppercase tracking-wider text-[#46544E]">Customer</p>
                  <p className="mt-1 font-serif text-base font-medium text-[#14201B]">
                    {matchedRecord.customerName}
                  </p>
                  {matchedRecord.citySummary && (
                    <p className="mt-0.5 text-[#46544E]">{matchedRecord.citySummary}</p>
                  )}
                </div>

                <div className="rounded-[16px] border border-[#14201B]/10 p-4">
                  <p className="font-semibold uppercase tracking-wider text-[#46544E]">
                    Billing Summary
                  </p>
                  <div className="mt-1.5 space-y-1">
                    <div className="flex justify-between text-[#46544E]">
                      <span>Items Subtotal</span>
                      <span>₹{matchedRecord.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {matchedRecord.couponCode && matchedRecord.couponDiscount ? (
                      <div className="flex justify-between text-[#0F3D2E]">
                        <span>Coupon ({matchedRecord.couponCode})</span>
                        <span>- ₹{matchedRecord.couponDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between border-t border-[#14201B]/10 pt-1.5 font-serif text-base font-semibold text-[#0F3D2E]">
                      <span>Total Payable</span>
                      <span>₹{matchedRecord.finalTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items List */}
              {matchedRecord.items && matchedRecord.items.length > 0 && (
                <div className="mt-5 rounded-[16px] border border-[#14201B]/10 bg-[#F7F4ED]/60 p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    <Package className="h-3.5 w-3.5 text-[#0F3D2E]" />
                    <span>Ordered Formulations</span>
                  </p>
                  <div className="divide-y divide-[#14201B]/8">
                    {matchedRecord.items.map((item, i) => (
                      <div
                        key={`${item.name}-${i}`}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[#14201B]">{item.name}</span>{' '}
                          <span className="text-[#46544E]">
                            ({item.packSize} · {item.quantity}x)
                          </span>
                        </div>
                        <span className="font-semibold text-[#0F3D2E]">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between text-[11px] text-[#46544E]">
                <span className="inline-flex items-center gap-1 text-[#0F3D2E]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Dispatched from Vasai (W), Palghar</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <PackageCheck className="h-3.5 w-3.5 text-[#B8934A]" />
                  <span>Free Pan-India Delivery</span>
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.main>
  );
};
