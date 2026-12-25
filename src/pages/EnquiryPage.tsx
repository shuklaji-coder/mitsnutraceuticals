import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Minus,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useCatalog } from '../context/CatalogContext';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

export const EnquiryPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { user, loading: authLoading } = useAuth();
  const { items, removeItem, updateQuantity, updateQuantityNote, clearItems, subtotal, totalCount } =
    useEnquiry();
  const { submitEnquiry } = useCatalog();

  const [role, setRole] = useState('Doctor / Clinician');
  const [name, setName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!name && user.displayName) setName(user.displayName);
    if (!contact && user.email) setContact(user.email);
  }, [user, name, contact]);

  if (!authLoading && !user) {
    return <Navigate to="/login?redirect=/enquiry" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError('Please enter your name and phone or email.');
      return;
    }
    setError(null);
    await submitEnquiry({
      source: 'enquiry-cart',
      role,
      name: name.trim(),
      organisation: organisation.trim(),
      contact: contact.trim(),
      notes: `${notes.trim() ? notes.trim() + ' | ' : ''}Cart Subtotal: ₹${subtotal.toLocaleString(
        'en-IN',
      )} (${totalCount} units)`,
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
    setSubmitted(true);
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
              Your Cart &amp; Booking
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-5xl">
              Shopping Cart ({totalCount})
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

        {submitted ? (
          <div className="mt-8 rounded-[24px] border border-[#0F3D2E]/15 bg-white p-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#0F3D2E]" />
            <h2 className="mt-4 font-serif text-2xl text-[#14201B]">
              Booking &amp; order request submitted
            </h2>
            <p className="mt-2 text-sm text-[#46544E]">
              Thank you, {name}! Your product order/enquiry has been recorded.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/products"
                className="rounded-full bg-[#0F3D2E] px-6 py-2.5 text-sm font-medium text-[#F7F4ED]"
              >
                Browse Products
              </Link>
              <Link
                to="/"
                className="rounded-full border border-[#14201B]/18 px-6 py-2.5 text-sm font-medium text-[#14201B]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-[#14201B]/10 bg-white p-10 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-[#0F3D2E]/45" />
            <h2 className="mt-3 font-serif text-2xl text-[#14201B]">Your cart is empty</h2>
            <p className="mt-1 text-sm text-[#46544E]">
              Add formulations from the Home page or Complete Catalogue to book or enquire.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED]"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {items.map(({ product, quantity, quantityNote }) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 rounded-[20px] border border-[#14201B]/10 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                >
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    className="h-20 w-20 shrink-0 rounded-[14px] bg-[#EFEAE0] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-serif text-lg font-medium text-[#14201B]">{product.name}</p>
                      <p className="font-serif text-lg font-semibold tabular-nums text-[#0F3D2E]">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <p className="text-xs text-[#46544E]">
                      {product.categoryName} · {product.packSize} · ₹
                      {product.price.toLocaleString('en-IN')} / unit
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
                        placeholder="Pack / delivery note"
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

              {/* Order Subtotal Card */}
              <div className="flex items-center justify-between rounded-[18px] border border-[#0F3D2E]/15 bg-[#DCE5DC]/45 px-5 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0F3D2E]">
                    Estimated Cart Total ({totalCount} units)
                  </p>
                  <p className="text-[11px] text-[#46544E]">
                    Institutional / bulk pricing confirmed by Mits team
                  </p>
                </div>
                <p className="font-serif text-2xl font-semibold tabular-nums text-[#0F3D2E]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 self-start rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-serif text-xl text-[#14201B]">Confirm Booking / Order</h2>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#46544E]">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2.5 text-sm"
                >
                  <option>Doctor / Clinician</option>
                  <option>Clinical Dietitian</option>
                  <option>Hospital Procurement</option>
                  <option>Distributor / Pharmacy</option>
                  <option>Patient / Caregiver</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#46544E]">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#46544E]">
                  Hospital / Clinic / City
                </label>
                <input
                  type="text"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#46544E]">
                  Phone or Email *
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#46544E]">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2.5 text-sm"
                />
              </div>
              {error && <p className="text-xs font-medium text-red-600">{error}</p>}
              <button
                type="submit"
                className="w-full rounded-full bg-[#0F3D2E] py-3 text-sm font-semibold text-[#F7F4ED] shadow-sm hover:bg-[#0A2A20]"
              >
                Confirm Booking · ₹{subtotal.toLocaleString('en-IN')}
              </button>
            </form>
          </div>
        )}
      </div>
    </motion.main>
  );
};
