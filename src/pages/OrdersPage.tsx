import React, { useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, FileDown, PackageCheck, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { downloadInvoicePdf } from '../lib/invoicePdf';
import { EDITORIAL_EASE, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

const STATUS_BADGE: Record<string, string> = {
  new: 'bg-[#B8934A]/20 text-[#7A5C22] border-[#B8934A]/40',
  reviewed: 'bg-[#DCE5DC]/80 text-[#0F3D2E] border-[#0F3D2E]/20',
  contacted: 'bg-[#0F3D2E] text-[#F7F4ED] border-[#0F3D2E]',
  archived: 'bg-[#EFEAE0] text-[#46544E] border-[#14201B]/15',
};

export const OrdersPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { user, loading: authLoading } = useAuth();
  const { enquiries } = useCatalog();

  const myOrders = useMemo(() => {
    if (!user) return [];
    const emailLower = user.email?.toLowerCase();
    return enquiries.filter(
      (entry) =>
        entry.userId === user.uid ||
        (emailLower &&
          (entry.userEmail?.toLowerCase() === emailLower ||
            entry.contact.toLowerCase().includes(emailLower))),
    );
  }, [enquiries, user]);

  if (!authLoading && !user) {
    return <Navigate to="/login?redirect=/orders" replace />;
  }

  return (
    <motion.main
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReduced ? 0 : 0.35, ease: EDITORIAL_EASE }}
      className="pt-28 pb-24 sm:pt-36"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5C22]">
              Account Activity
            </span>
            <h1 className="mt-2 font-serif text-3xl font-normal text-[#14201B] sm:text-5xl">
              My Orders &amp; Enquiries
            </h1>
            <p className="mt-2 text-sm text-[#46544E]">
              Signed in as <strong className="text-[#0F3D2E]">{user?.displayName || user?.email}</strong>
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] sm:self-auto"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#B8934A]" />
            <span>Shop More</span>
          </Link>
        </div>

        {myOrders.length === 0 ? (
          <div className="mt-10 rounded-[24px] border border-[#14201B]/10 bg-white p-12 text-center">
            <PackageCheck className="mx-auto h-10 w-10 text-[#0F3D2E]/45" />
            <h2 className="mt-3 font-serif text-2xl text-[#14201B]">No orders placed yet</h2>
            <p className="mt-1 text-sm text-[#46544E]">
              Once you add products to your cart and place an order, you can track its status here.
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
          <StaggerGrid className="mt-8 space-y-4">
            {myOrders.map((order) => (
              <StaggerItem
                key={order.id}
                className="rounded-[22px] border border-[#14201B]/10 bg-white p-5 shadow-xs transition-shadow hover:shadow-[0_12px_28px_-14px_rgba(15,61,46,0.14)] sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14201B]/8 pb-3">
                  <div>
                    <p className="font-serif text-lg font-medium text-[#14201B]">{order.role}</p>
                    <p className="text-xs text-[#46544E]">
                      {new Date(order.createdAt).toLocaleString()} · {order.contact}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {order.invoiceData && (
                      <button
                        type="button"
                        onClick={() => void downloadInvoicePdf(order.invoiceData!)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#0F3D2E]/20 bg-[#F7F4ED] px-3 py-1 text-xs font-semibold text-[#0F3D2E] hover:bg-[#DCE5DC]"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        <span>Bill PDF</span>
                      </button>
                    )}
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        STATUS_BADGE[order.status] ?? STATUS_BADGE.new
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {order.organisation && (
                  <p className="mt-3 text-xs text-[#46544E]">
                    <strong className="text-[#14201B]">Delivery / Location:</strong> {order.organisation}
                  </p>
                )}

                {order.items && order.items.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.items.map((item) => (
                      <span
                        key={item.id}
                        className="rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/45 px-3 py-1 text-xs font-medium text-[#0F3D2E]"
                      >
                        {item.name} · {item.quantityNote}
                      </span>
                    ))}
                  </div>
                )}

                {order.notes && (
                  <p className="mt-3 rounded-[12px] bg-[#F7F4ED] px-3.5 py-2.5 text-xs text-[#14201B]">
                    {order.notes}
                  </p>
                )}
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </motion.main>
  );
};
