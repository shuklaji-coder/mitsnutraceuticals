import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  Inbox,
  Building2,
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  ShieldCheck,
  ArrowLeft,
  Cloud,
  CloudOff,
  RefreshCw,
  CheckCircle2,
  Lock,
  Unlock,
  ExternalLink,
  Menu,
  X,
  RotateCcw,
  Activity,
  FileDown,
  LogOut,
  ShieldAlert,
  Tag,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ProductEntryModal } from '../components/admin/ProductEntryModal';
import { CategoryEntryModal } from '../components/admin/CategoryEntryModal';
import { formatFirebaseAuthError, useAuth } from '../context/AuthContext';
import { EnquiryStatus, useCatalog } from '../context/CatalogContext';
import { CERTIFICATIONS, COMPANY_INFO, Product, ProductCategory, QUALITY_STEPS } from '../data/mitsData';
import { firebaseConfig } from '../lib/firebase';
import { downloadInvoicePdf } from '../lib/invoicePdf';
import { EDITORIAL_EASE } from '../components/MotionPrimitives';

type AdminTab = 'overview' | 'products' | 'enquiries' | 'coupons' | 'company' | 'firebase';

const ADMIN_SESSION_KEY = 'mits_admin_session_v2';
const ADMIN_PASSWORDS = ['Mits@2013', 'mits2013'];

const DEFAULT_ADMIN_EMAILS = [
  'admin@mitsnutraceuticals.com',
  'info@mitsnutraceuticals.com',
  'shuklarohan388@gmail.com',
];

const ENV_ADMIN_EMAILS = String(import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const AUTHORIZED_ADMIN_EMAILS = Array.from(
  new Set([...DEFAULT_ADMIN_EMAILS, ...ENV_ADMIN_EMAILS]),
);

const NAV_ITEMS: { id: AdminTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'products', label: 'Products & Entry', Icon: Package },
  { id: 'enquiries', label: 'Enquiries & Leads', Icon: Inbox },
  { id: 'coupons', label: 'Coupons & Offers', Icon: Tag },
  { id: 'company', label: 'Categories & Quality', Icon: Building2 },
  { id: 'firebase', label: 'Firebase & Sync', Icon: Database },
];

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: 'bg-[#B8934A]/20 text-[#7A5C22] border-[#B8934A]/40',
  reviewed: 'bg-[#DCE5DC]/70 text-[#0F3D2E] border-[#0F3D2E]/20',
  contacted: 'bg-[#0F3D2E] text-[#F7F4ED] border-[#0F3D2E]',
  archived: 'bg-[#EFEAE0] text-[#46544E] border-[#14201B]/15',
};

export const AdminPage: React.FC = () => {
  const {
    products,
    categories,
    enquiries,
    activities,
    coupons,
    syncState,
    syncError,
    analyticsSupported,
    deleteProduct,
    toggleFeatured,
    deleteCategory,
    saveCoupon,
    toggleCouponActive,
    deleteCoupon,
    updateEnquiryStatus,
    deleteEnquiry,
    seedDefaultsToFirestore,
    resetToDefaults,
  } = useCatalog();

  const { user, loading: authLoading, signInWithGoogle, signInWithEmail, signOut } = useAuth();
  const [localUnlocked, setLocalUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAuthorizedAdmin = Boolean(
    localUnlocked ||
      (user?.email && AUTHORIZED_ADMIN_EMAILS.includes(user.email.toLowerCase())),
  );

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Product table filters & modal state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Enquiry filters
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');

  // New coupon form state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPct, setNewCouponPct] = useState('10');
  const [newCouponMin, setNewCouponMin] = useState('500');
  const [newCouponMax, setNewCouponMax] = useState('300');
  const [newCouponDesc, setNewCouponDesc] = useState('');

  // Toast / feedback banner
  const [notice, setNotice] = useState<string | null>(null);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawId = emailInput.trim().toLowerCase();
    const rawPass = passInput.trim();
    if (!rawId || !rawPass) {
      setAuthError('Please enter admin username/email and password.');
      return;
    }
    setAuthError(null);
    setSigningIn(true);

    const isAllowedLocalId =
      rawId === 'admin' || AUTHORIZED_ADMIN_EMAILS.includes(rawId);
    if (isAllowedLocalId && ADMIN_PASSWORDS.includes(rawPass)) {
      if (rawId.includes('@')) {
        try {
          await signInWithEmail(rawId, rawPass);
        } catch {
          // Allow direct admin session unlock even when Firebase Email provider is not yet enabled
        }
      }
      setLocalUnlocked(true);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // Ignore session storage errors
      }
      setSigningIn(false);
      return;
    }

    try {
      await signInWithEmail(rawId, rawPass);
    } catch (err) {
      setAuthError(
        rawId.includes('@')
          ? formatFirebaseAuthError(err)
          : 'Invalid admin username or password.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleAdminSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleLock = () => {
    setLocalUnlocked(false);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
    if (user) {
      void signOut();
    }
  };

  const stats = useMemo(() => {
    const featuredCount = products.filter((p) => p.featured).length;
    const clinicalCount = products.filter((p) => p.clinicalSupervision).length;
    const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
    return {
      totalProducts: products.length,
      featuredCount,
      clinicalCount,
      totalEnquiries: enquiries.length,
      newEnquiries,
    };
  }, [products, enquiries]);

  const categoryCounts = useMemo(
    () =>
      categories.map((cat) => ({
        ...cat,
        count: products.filter((p) => p.categoryId === cat.id).length,
      })),
    [categories, products],
  );

  const formatCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'Powder Tin': 0,
      'Tablet / Capsule': 0,
      'Oral Liquid / Oil': 0,
    };
    products.forEach((p) => {
      counts[p.format] = (counts[p.format] ?? 0) + 1;
    });
    return Object.entries(counts);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (featuredOnly && !p.featured) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.descriptor.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.compositionSummary.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, formatFilter, featuredOnly]);

  const filteredEnquiries = useMemo(() => {
    if (enquiryFilter === 'all') return enquiries;
    return enquiries.filter((e) => e.status === enquiryFilter);
  }, [enquiries, enquiryFilter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleConfirmDelete = async (id: string) => {
    const { syncedToCloud } = await deleteProduct(id);
    setConfirmDeleteId(null);
    showNotice(
      syncedToCloud
        ? 'Product deleted from catalog & Firebase Firestore.'
        : 'Product deleted from catalog (local sync).',
    );
  };

  const openAddCategoryModal = () => {
    setEditingCategory(null);
    setCatModalOpen(true);
  };

  const openEditCategoryModal = (cat: ProductCategory) => {
    setEditingCategory(cat);
    setCatModalOpen(true);
  };

  const handleConfirmDeleteCategory = async (catId: string) => {
    const { syncedToCloud } = await deleteCategory(catId);
    setConfirmDeleteCatId(null);
    showNotice(
      syncedToCloud
        ? 'Category deleted from catalog & Firebase Firestore.'
        : 'Category deleted from catalog (local sync).',
    );
  };

  const handleSyncToFirestore = async () => {
    setSyncingCloud(true);
    const res = await seedDefaultsToFirestore();
    setSyncingCloud(false);
    showNotice(res.message);
  };

  const handleResetDefaults = async () => {
    await resetToDefaults();
    showNotice('Catalog restored to original 15 MITSPro formulations.');
  };

  // ================= ADMIN AUTH GATE =================
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F3D2E] px-4 text-[#F7F4ED]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#F7F4ED]/30 border-t-[#B8934A]" />
          <p className="text-xs uppercase tracking-[0.18em] text-[#DCE5DC]">
            Verifying Admin Session
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F3D2E] px-4 py-12 text-[#F7F4ED]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="w-full max-w-md rounded-[28px] border border-[#F7F4ED]/15 bg-[#F7F4ED] p-7 text-[#14201B] shadow-2xl sm:p-9"
        >
          <div className="flex items-center justify-between gap-3">
            <BrandMark />
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-3 py-1 text-[11px] font-semibold text-[#0F3D2E]">
              <Lock className="h-3 w-3" />
              Admin Login
            </span>
          </div>

          <h1 className="mt-6 font-serif text-3xl font-normal tracking-tight text-[#14201B]">
            Mits Admin Console
          </h1>
          <p className="mt-2 text-sm text-[#46544E]">
            Sign in to manage products, categories, enquiries, and orders for{' '}
            <span className="font-medium text-[#0F3D2E]">{firebaseConfig.projectId}</span>.
          </p>

          {user && !isAuthorizedAdmin && (
            <div className="mt-4 flex items-center justify-between gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-amber-900">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                <p className="text-xs">
                  Signed in as <strong>{user.email}</strong> (customer account).
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-900 px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                <LogOut className="h-3 w-3" />
                <span>Switch</span>
              </button>
            </div>
          )}

          <form onSubmit={(e) => void handleEmailSignIn(e)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                Admin Username or Email
              </label>
              <input
                type="text"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@mitsnutraceuticals.com"
                className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-4 py-2.5 text-sm focus:border-[#0F3D2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                Password
              </label>
              <input
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter admin password"
                className="mt-1.5 w-full rounded-[12px] border border-[#14201B]/15 bg-white px-4 py-2.5 text-sm focus:border-[#0F3D2E] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-medium text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Unlock className="h-4 w-4 text-[#B8934A]" />
              <span>{signingIn ? 'Signing in...' : 'Open Admin Panel'}</span>
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#46544E]">
            <span className="h-px flex-1 bg-[#14201B]/12" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#14201B]/12" />
          </div>

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleAdminSignIn()}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-[#14201B]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#14201B] shadow-xs transition-all hover:border-[#0F3D2E] disabled:opacity-60"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Continue with Google (Admin)</span>
          </button>

          <div className="mt-6 border-t border-[#14201B]/10 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F3D2E] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Mits Website</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ================= MAIN ADMIN WORKSPACE =================
  const SyncBadge = (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
        syncState === 'connected'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-[#B8934A]/40 bg-[#B8934A]/15 text-[#7A5C22]'
      }`}
    >
      {syncState === 'connected' ? (
        <Cloud className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <CloudOff className="h-3.5 w-3.5 text-[#7A5C22]" />
      )}
      <span>
        {syncState === 'connected' ? 'Firebase Live' : 'Local + Firebase Ready'}
      </span>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F4ED] text-[#14201B]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-[#14201B]/10 bg-[#EFEAE0]/60 p-5 lg:flex">
        <div>
          <div className="rounded-[18px] border border-[#14201B]/8 bg-[#F7F4ED] p-3.5">
            <BrandMark />
            <div className="mt-3 flex items-center justify-between border-t border-[#14201B]/8 pt-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A5C22]">
                Admin Console
              </span>
              {SyncBadge}
            </div>
          </div>

          <nav aria-label="Admin navigation" className="mt-6 space-y-1.5">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex w-full items-center justify-between rounded-[14px] px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0F3D2E] text-[#F7F4ED] shadow-sm'
                      : 'text-[#46544E] hover:bg-[#F7F4ED] hover:text-[#14201B]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${active ? 'text-[#B8934A]' : ''}`} />
                    <span>{label}</span>
                  </span>
                  {id === 'products' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        active ? 'bg-[#F7F4ED]/15 text-[#F7F4ED]' : 'bg-[#DCE5DC] text-[#0F3D2E]'
                      }`}
                    >
                      {stats.totalProducts}
                    </span>
                  )}
                  {id === 'enquiries' && stats.newEnquiries > 0 && (
                    <span className="rounded-full bg-[#B8934A] px-2 py-0.5 text-[11px] font-semibold text-[#14201B]">
                      {stats.newEnquiries}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#14201B]/10 pt-4">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/20 bg-[#F7F4ED] px-4 py-2.5 text-xs font-semibold text-[#0F3D2E] hover:bg-[#DCE5DC]/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLock}
            className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#46544E] hover:bg-[#F7F4ED] hover:text-[#14201B]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#14201B]/10 bg-[#F7F4ED]/92 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#14201B]/12 bg-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-serif text-xl font-normal text-[#14201B] sm:text-2xl">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="hidden text-xs text-[#46544E] sm:block">
                Connected to {COMPANY_INFO.shortName} storefront & Firebase ({firebaseConfig.projectId})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">{SyncBadge}</div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#F7F4ED] shadow-sm transition-transform hover:-translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <Plus className="h-4 w-4 text-[#B8934A]" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#14201B]/50 backdrop-blur-xs"
            />
            <div className="relative z-10 flex w-72 flex-col justify-between bg-[#F7F4ED] p-5 shadow-2xl">
              <div>
                <div className="flex items-center justify-between">
                  <BrandMark />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full p-1.5 hover:bg-[#EFEAE0]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="mt-6 space-y-1.5">
                  {NAV_ITEMS.map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-[14px] px-4 py-3 text-sm font-medium ${
                        activeTab === id
                          ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                          : 'text-[#46544E] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </nav>
              </div>
              <Link
                to="/"
                className="flex items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/20 py-2.5 text-xs font-semibold text-[#0F3D2E]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Live Website</span>
              </Link>
            </div>
          </div>
        )}

        {/* Notice Banner */}
        {notice && (
          <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-[14px] border border-[#0F3D2E]/20 bg-[#DCE5DC]/80 px-4 py-3 text-xs font-medium text-[#0F3D2E] sm:mx-8">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </span>
            <button type="button" onClick={() => setNotice(null)} className="text-[#0F3D2E]/70 hover:text-[#0F3D2E]">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Active Tab Content */}
        <main className="flex-1 p-4 sm:p-8">
          {/* ==================== TAB 1: OVERVIEW ==================== */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Total Formulations
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#0F3D2E]">{stats.totalProducts}</p>
                  <p className="mt-1 text-xs text-[#46544E]">Across {categories.length} clinical categories</p>
                </div>

                <div className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Featured Products
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#7A5C22]">{stats.featuredCount}</p>
                  <p className="mt-1 text-xs text-[#46544E]">Highlighted in chatbot & portfolio</p>
                </div>

                <div className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Medical Supervision
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#14201B]">{stats.clinicalCount}</p>
                  <p className="mt-1 text-xs text-[#46544E]">Tagged for clinical oversight</p>
                </div>

                <div className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                    Enquiries Logged
                  </p>
                  <p className="mt-2 font-serif text-4xl text-[#0F3D2E]">{stats.totalEnquiries}</p>
                  <p className="mt-1 text-xs text-[#46544E]">
                    {stats.newEnquiries} pending review
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Category Distribution */}
                <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-xl text-[#14201B]">Category Breakdown</h2>
                      <p className="text-xs text-[#46544E]">Live distribution of formulations</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-semibold text-[#0F3D2E] hover:underline"
                    >
                      Manage products →
                    </button>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    {categoryCounts.map((cat) => {
                      const pct = stats.totalProducts
                        ? Math.round((cat.count / stats.totalProducts) * 100)
                        : 0;
                      return (
                        <div key={cat.id}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#14201B]">
                              {cat.name}{' '}
                              <span className="text-[#46544E]">· {cat.needLabel}</span>
                            </span>
                            <span className="font-semibold text-[#0F3D2E]">
                              {cat.count} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                            <div
                              style={{ width: `${Math.max(pct, 4)}%` }}
                              className="h-full rounded-full bg-[#0F3D2E] transition-all duration-500"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#14201B]/10 pt-4">
                    {formatCounts.map(([fmt, count]) => (
                      <div key={fmt} className="rounded-[14px] bg-[#F7F4ED] p-3">
                        <p className="text-[11px] text-[#46544E]">{fmt}</p>
                        <p className="mt-1 font-serif text-xl text-[#14201B]">{count}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity & Quick Actions */}
                <div className="space-y-6 lg:col-span-5">
                  <div className="rounded-[22px] border border-[#0F3D2E]/15 bg-[#0F3D2E] p-6 text-[#F7F4ED]">
                    <h2 className="font-serif text-xl">Quick Product Entry</h2>
                    <p className="mt-1 text-xs text-[#DCE5DC]/85">
                      Add a new formulation or edit existing SKUs. Changes sync straight to the
                      homepage carousel, portfolio strip, catalogue, and chatbot.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4ED] px-4 py-2 text-xs font-semibold text-[#0F3D2E]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>New Product</span>
                      </button>
                      <button
                        type="button"
                        onClick={openAddCategoryModal}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#B8934A]/60 bg-[#B8934A]/20 px-4 py-2 text-xs font-semibold text-[#F7F4ED]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#B8934A]" />
                        <span>New Category</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSyncToFirestore}
                        disabled={syncingCloud}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F4ED]/25 px-4 py-2 text-xs font-medium text-[#F7F4ED] hover:bg-[#F7F4ED]/10"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${syncingCloud ? 'animate-spin' : ''}`} />
                        <span>Sync to Firestore</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-lg text-[#14201B]">Recent Activity</h2>
                      <Activity className="h-4 w-4 text-[#7A5C22]" />
                    </div>
                    <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                      {activities.slice(0, 8).map((act) => (
                        <div
                          key={act.id}
                          className="border-b border-[#14201B]/8 pb-2.5 last:border-b-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0F3D2E]">{act.action}</span>
                            <span className="text-[10px] text-[#46544E]">
                              {new Date(act.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#46544E]">{act.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: PRODUCTS & ENTRY ==================== */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="flex flex-col gap-3 rounded-[20px] border border-[#14201B]/10 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#46544E]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product name, composition, or category..."
                    className="w-full rounded-full border border-[#14201B]/12 bg-[#F7F4ED] py-2 pr-4 pl-10 text-sm focus:border-[#0F3D2E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-full border border-[#14201B]/12 bg-[#F7F4ED] px-3.5 py-2 text-xs font-medium text-[#14201B]"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={formatFilter}
                    onChange={(e) => setFormatFilter(e.target.value)}
                    className="rounded-full border border-[#14201B]/12 bg-[#F7F4ED] px-3.5 py-2 text-xs font-medium text-[#14201B]"
                  >
                    <option value="all">All Formats</option>
                    <option value="Powder Tin">Powder Tin</option>
                    <option value="Tablet / Capsule">Tablet / Capsule</option>
                    <option value="Oral Liquid / Oil">Oral Liquid / Oil</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setFeaturedOnly((f) => !f)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                      featuredOnly
                        ? 'border-[#B8934A] bg-[#B8934A]/20 text-[#7A5C22]'
                        : 'border-[#14201B]/12 bg-[#F7F4ED] text-[#46544E]'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" />
                    <span>Featured Only</span>
                  </button>
                </div>
              </div>

              {/* Products Table */}
              <div className="overflow-hidden rounded-[22px] border border-[#14201B]/10 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-[#14201B]/10 bg-[#EFEAE0]/60 text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                      <tr>
                        <th className="px-5 py-3.5">Product</th>
                        <th className="px-4 py-3.5">Price</th>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Format &amp; Pack</th>
                        <th className="px-4 py-3.5">Supervision</th>
                        <th className="px-4 py-3.5">Featured</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#14201B]/8">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-[#F7F4ED]/60">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.image}
                                alt={prod.imageAlt}
                                className="h-12 w-12 shrink-0 rounded-[12px] border border-[#14201B]/10 bg-[#EFEAE0] object-cover"
                              />
                              <div className="min-w-0">
                                <p className="font-serif text-base font-medium text-[#14201B]">
                                  {prod.name}
                                </p>
                                <p className="max-w-xs truncate text-xs text-[#46544E]">
                                  {prod.descriptor}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-serif text-base font-semibold tabular-nums text-[#0F3D2E]">
                              ₹{(prod.price || 0).toLocaleString('en-IN')}
                            </p>
                            {prod.mrp && prod.mrp > prod.price && (
                              <p className="text-[11px] tabular-nums text-[#46544E] line-through">
                                ₹{prod.mrp.toLocaleString('en-IN')}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-full bg-[#DCE5DC]/70 px-2.5 py-1 text-xs font-medium text-[#0F3D2E]">
                              {prod.categoryName}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#46544E]">
                            <p className="font-medium text-[#14201B]">{prod.format}</p>
                            <p className="mt-0.5">
                              {prod.packSize} · {prod.flavourOrVariant}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            {prod.clinicalSupervision ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]">
                                <ShieldCheck className="h-3 w-3" />
                                Clinical
                              </span>
                            ) : (
                              <span className="text-xs text-[#46544E]">General</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => void toggleFeatured(prod.id)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                prod.featured
                                  ? 'bg-[#B8934A]/20 text-[#7A5C22]'
                                  : 'bg-[#EFEAE0] text-[#46544E] hover:text-[#14201B]'
                              }`}
                            >
                              <Star className={`h-3 w-3 ${prod.featured ? 'fill-current' : ''}`} />
                              <span>{prod.featured ? 'Featured' : 'Standard'}</span>
                            </button>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                to={`/products/${prod.slug}`}
                                target="_blank"
                                aria-label={`Open ${prod.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 text-[#46544E] hover:border-[#0F3D2E] hover:text-[#0F3D2E]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => openEditModal(prod)}
                                aria-label={`Edit ${prod.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 text-[#0F3D2E] hover:bg-[#DCE5DC]/60"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {confirmDeleteId === prod.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleConfirmDelete(prod.id)}
                                  className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(prod.id)}
                                  aria-label={`Delete ${prod.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-sm text-[#46544E]">
                            No formulations match your current filter. Click &ldquo;Add Product&rdquo;
                            to create one.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: ENQUIRIES & LEADS ==================== */}
          {activeTab === 'enquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'new', 'reviewed', 'contacted', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEnquiryFilter(status)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                        enquiryFilter === status
                          ? 'bg-[#0F3D2E] text-[#F7F4ED]'
                          : 'border border-[#14201B]/12 bg-white text-[#46544E] hover:text-[#14201B]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#46544E]">
                  Includes submissions from Home Healthcare Form & Enquiry Cart
                </p>
              </div>

              {filteredEnquiries.length === 0 ? (
                <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-12 text-center">
                  <Inbox className="mx-auto h-10 w-10 text-[#0F3D2E]/40" />
                  <h2 className="mt-3 font-serif text-xl text-[#14201B]">No enquiries yet</h2>
                  <p className="mt-1 text-sm text-[#46544E]">
                    Any enquiry submitted from the homepage form or the `/enquiry` cart appears here
                    immediately.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-[20px] border border-[#14201B]/10 bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-lg font-medium text-[#14201B]">
                              {enq.name}
                            </h3>
                            <span className="rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-[11px] font-medium text-[#0F3D2E]">
                              {enq.role}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                STATUS_STYLE[enq.status]
                              }`}
                            >
                              {enq.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#46544E]">
                            {enq.organisation ? `${enq.organisation} · ` : ''}
                            <span className="font-medium text-[#14201B]">{enq.contact}</span> ·{' '}
                            {new Date(enq.createdAt).toLocaleString()}
                          </p>
                          {enq.notes && (
                            <p className="mt-3 rounded-[12px] bg-[#F7F4ED] p-3 text-xs leading-relaxed text-[#14201B]">
                              {enq.notes}
                            </p>
                          )}
                          {enq.items && enq.items.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {enq.items.map((item) => (
                                <span
                                  key={item.id}
                                  className="rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/45 px-2.5 py-1 text-[11px] font-medium text-[#0F3D2E]"
                                >
                                  {item.name} ({item.quantityNote})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {enq.invoiceData && (
                            <button
                              type="button"
                              onClick={() => void downloadInvoicePdf(enq.invoiceData!)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#0F3D2E]/20 bg-[#F7F4ED] px-3 py-1.5 text-xs font-semibold text-[#0F3D2E] hover:bg-[#DCE5DC]"
                            >
                              <FileDown className="h-3.5 w-3.5" />
                              <span>Bill PDF</span>
                            </button>
                          )}
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              void updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                            }
                            aria-label={`Update status for ${enq.name}`}
                            className="rounded-full border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-1.5 text-xs font-medium text-[#14201B]"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="contacted">Contacted</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void deleteEnquiry(enq.id)}
                            aria-label={`Delete enquiry from ${enq.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB: COUPONS & OFFERS ==================== */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl text-[#14201B]">
                      Promo &amp; Coupon Controls ({coupons.length})
                    </h2>
                    <p className="text-xs text-[#46544E]">
                      Turn discount coupons ON or OFF anytime — reflected immediately in Cart Drawer
                      &amp; Checkout.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {coupons.map((cp) => (
                    <div
                      key={cp.id}
                      className={`flex flex-wrap items-center justify-between gap-4 rounded-[16px] border p-4 transition-colors ${
                        cp.active
                          ? 'border-[#0F3D2E]/25 bg-[#F7F4ED]'
                          : 'border-[#14201B]/10 bg-[#EFEAE0]/45 opacity-75'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#0F3D2E] px-3 py-0.5 font-mono text-xs font-bold text-[#F7F4ED]">
                            {cp.code}
                          </span>
                          <span className="rounded-full bg-[#B8934A]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5C22]">
                            {cp.discountPercent}% OFF
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              cp.active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {cp.active ? 'ACTIVE' : 'PAUSED'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#14201B]">{cp.description}</p>
                        <p className="mt-0.5 text-[11px] text-[#46544E]">
                          Min order: ₹{cp.minOrderAmount.toLocaleString('en-IN')}
                          {cp.maxDiscountAmount
                            ? ` · Max discount: ₹${cp.maxDiscountAmount.toLocaleString('en-IN')}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            void toggleCouponActive(cp.id);
                            showNotice(
                              `${cp.code} ${cp.active ? 'paused' : 'activated'} on storefront.`,
                            );
                          }}
                          role="switch"
                          aria-checked={cp.active}
                          aria-label={`Toggle ${cp.code}`}
                          className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors ${
                            cp.active
                              ? 'border-[#0F3D2E] bg-[#0F3D2E]'
                              : 'border-[#14201B]/20 bg-stone-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                              cp.active ? 'translate-x-7' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void deleteCoupon(cp.id);
                            showNotice(`Deleted coupon ${cp.code}.`);
                          }}
                          aria-label={`Delete coupon ${cp.code}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#14201B]/12 bg-white text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-5">
                <h2 className="font-serif text-xl text-[#14201B]">Create New Coupon</h2>
                <p className="mt-1 text-xs text-[#46544E]">
                  Launch a festival, doctor referral, or first-order promo code.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = newCouponCode.trim().toUpperCase().replace(/\s+/g, '');
                    if (!code) return;
                    const pct = Math.min(80, Math.max(1, Number(newCouponPct) || 10));
                    const minAmt = Math.max(0, Number(newCouponMin) || 0);
                    const maxAmt = Math.max(0, Number(newCouponMax) || 0);
                    void saveCoupon({
                      id: `coupon-${Date.now()}`,
                      code,
                      description:
                        newCouponDesc.trim() ||
                        `${pct}% off on orders above ₹${minAmt.toLocaleString('en-IN')}`,
                      discountPercent: pct,
                      minOrderAmount: minAmt,
                      maxDiscountAmount: maxAmt > 0 ? maxAmt : undefined,
                      active: true,
                    });
                    setNewCouponCode('');
                    setNewCouponDesc('');
                    showNotice(`Created & activated coupon ${code} (${pct}% OFF).`);
                  }}
                  className="mt-5 space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. WELLNESS25"
                      className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2 font-mono text-sm uppercase focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                        Discount %
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={80}
                        value={newCouponPct}
                        onChange={(e) => setNewCouponPct(e.target.value)}
                        className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-2 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                        Min Order ₹
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={newCouponMin}
                        onChange={(e) => setNewCouponMin(e.target.value)}
                        className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-2 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#46544E]">
                        Max Cap ₹
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={newCouponMax}
                        onChange={(e) => setNewCouponMax(e.target.value)}
                        className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3 py-2 text-sm focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                      Short Offer Note
                    </label>
                    <input
                      type="text"
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      placeholder="e.g. Special discount on protein range"
                      className="mt-1 w-full rounded-[12px] border border-[#14201B]/15 bg-[#F7F4ED] px-3.5 py-2 text-xs focus:border-[#0F3D2E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-xs hover:bg-[#0A2A20]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#B8934A]" />
                    <span>Add &amp; Activate Coupon</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: CATEGORIES & QUALITY ==================== */}
          {activeTab === 'company' && (
            <div className="space-y-8">
              <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl text-[#14201B]">
                      Manage Categories ({categories.length})
                    </h2>
                    <p className="text-xs text-[#46544E]">
                      Add, edit, or remove categories — synced directly with the live website and
                      product entry dropdown.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddCategoryModal}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#F7F4ED] shadow-xs hover:bg-[#0A2A20]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#B8934A]" />
                    <span>Add Category</span>
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {categoryCounts.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#14201B]/10 bg-[#F7F4ED]/70 p-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <img
                          src={cat.image}
                          alt={cat.imageAlt}
                          className="h-14 w-14 shrink-0 rounded-[12px] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-base font-medium text-[#14201B]">
                              {cat.name}
                            </h3>
                            <span className="rounded-full bg-[#DCE5DC] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                              {cat.count} SKUs
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-[#7A5C22]">{cat.needLabel}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-[#46544E]">
                            {cat.shortDescription}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 border-t border-[#14201B]/8 pt-2.5">
                        <button
                          type="button"
                          onClick={() => openEditCategoryModal(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#14201B]/12 bg-white px-3 py-1 text-[11px] font-medium text-[#0F3D2E] hover:bg-[#DCE5DC]/50"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        {confirmDeleteCatId === cat.id ? (
                          <button
                            type="button"
                            onClick={() => void handleConfirmDeleteCategory(cat.id)}
                            className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-semibold text-white"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(cat.id)}
                            aria-label={`Delete ${cat.name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[#14201B]/12 bg-white px-3 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6">
                  <h2 className="font-serif text-xl text-[#14201B]">
                    Certifications & Quality Stages
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {CERTIFICATIONS.map((c) => (
                      <span
                        key={c.code}
                        className="rounded-full border border-[#0F3D2E]/15 bg-[#DCE5DC]/50 px-3 py-1 text-xs font-medium text-[#0F3D2E]"
                      >
                        {c.label} · {c.scope}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 space-y-3">
                    {QUALITY_STEPS.map((q) => (
                      <div key={q.stepNumber} className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                        <p className="text-xs font-semibold text-[#0F3D2E]">
                          {q.stepNumber} · {q.title} — {q.subtitle}
                        </p>
                        <p className="mt-1 text-xs text-[#46544E]">{q.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6">
                  <h2 className="font-serif text-xl text-[#14201B]">Company Profile</h2>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                        Legal Entity
                      </dt>
                      <dd className="mt-0.5 font-medium">{COMPANY_INFO.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                        Registered Office
                      </dt>
                      <dd className="mt-0.5 text-[#46544E]">{COMPANY_INFO.address.full}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                        Phones & WhatsApp
                      </dt>
                      <dd className="mt-0.5 text-[#46544E]">
                        {COMPANY_INFO.phones.join(' / ')} · WhatsApp {COMPANY_INFO.whatsapp.display}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[#46544E]">
                        Official Email & Hours
                      </dt>
                      <dd className="mt-0.5 text-[#46544E]">
                        {COMPANY_INFO.email} · {COMPANY_INFO.hours}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: FIREBASE & SYNC ==================== */}
          {activeTab === 'firebase' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-7">
                <h2 className="font-serif text-xl text-[#14201B]">Firebase Connection Details</h2>
                <p className="mt-1 text-xs text-[#46544E]">
                  Configured with your project credentials in <code className="font-semibold">src/lib/firebase.ts</code>.
                </p>

                <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                    <dt className="text-[11px] font-semibold uppercase text-[#46544E]">Project ID</dt>
                    <dd className="mt-1 font-mono text-xs font-semibold text-[#0F3D2E]">
                      {firebaseConfig.projectId}
                    </dd>
                  </div>
                  <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                    <dt className="text-[11px] font-semibold uppercase text-[#46544E]">Measurement ID</dt>
                    <dd className="mt-1 font-mono text-xs font-semibold text-[#0F3D2E]">
                      {firebaseConfig.measurementId}
                    </dd>
                  </div>
                  <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                    <dt className="text-[11px] font-semibold uppercase text-[#46544E]">Auth Domain</dt>
                    <dd className="mt-1 truncate font-mono text-xs text-[#14201B]">
                      {firebaseConfig.authDomain}
                    </dd>
                  </div>
                  <div className="rounded-[14px] bg-[#F7F4ED] p-3.5">
                    <dt className="text-[11px] font-semibold uppercase text-[#46544E]">Analytics Status</dt>
                    <dd className="mt-1 text-xs font-semibold text-[#0F3D2E]">
                      {analyticsSupported === null
                        ? 'Checking...'
                        : analyticsSupported
                          ? 'Active & Tracking Events'
                          : 'Blocked / Unsupported in Browser'}
                    </dd>
                  </div>
                </dl>

                {syncError && (
                  <div className="mt-5 rounded-[14px] border border-[#B8934A]/40 bg-[#B8934A]/10 p-4 text-xs text-[#7A5C22]">
                    <p className="font-semibold">Firestore Sync Note</p>
                    <p className="mt-1">{syncError}</p>
                    <p className="mt-1.5 text-[11px] opacity-90">
                      Tip: Ensure Cloud Firestore is created in Firebase Console (`mits-website-11334`)
                      and test/open rules allow read & write on <code>products</code> and{' '}
                      <code>enquiries</code>. Until then, all product edits remain saved locally.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-4 rounded-[22px] border border-[#14201B]/10 bg-white p-6 lg:col-span-5">
                <h2 className="font-serif text-xl text-[#14201B]">Sync Controls</h2>
                <p className="text-xs leading-relaxed text-[#46544E]">
                  Push your current {products.length} products into Firestore, or reset the local +
                  cloud catalog back to the original 15 formulations.
                </p>

                <button
                  type="button"
                  onClick={handleSyncToFirestore}
                  disabled={syncingCloud}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-5 py-3 text-xs font-semibold text-[#F7F4ED] hover:bg-[#0A2A20] disabled:opacity-60"
                >
                  <RefreshCw className={`h-4 w-4 ${syncingCloud ? 'animate-spin' : ''}`} />
                  <span>{syncingCloud ? 'Syncing to Firestore...' : 'Push All Products to Firestore'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleResetDefaults()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#14201B]/18 px-5 py-3 text-xs font-medium text-[#14201B] hover:bg-[#EFEAE0]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restore Original 15 Formulations</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Add / Edit Modal */}
      <ProductEntryModal
        open={modalOpen}
        editingProduct={editingProduct}
        onClose={() => setModalOpen(false)}
        onSaved={showNotice}
      />

      {/* Category Add / Edit Modal */}
      <CategoryEntryModal
        open={catModalOpen}
        editingCategory={editingCategory}
        onClose={() => setCatModalOpen(false)}
        onSaved={showNotice}
      />
    </div>
  );
};
