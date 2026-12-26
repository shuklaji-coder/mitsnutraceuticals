import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  Product,
  ProductCategory,
  ProductCategoryId,
} from '../data/mitsData';
import { db, storage, trackAnalyticsEvent } from '../lib/firebase';
import type { InvoiceData } from '../lib/invoicePdf';

export type EnquiryStatus = 'new' | 'reviewed' | 'contacted' | 'archived';

export interface EnquirySubmission {
  id: string;
  source: 'healthcare-form' | 'enquiry-cart';
  role: string;
  name: string;
  organisation: string;
  contact: string;
  notes: string;
  userId?: string;
  userEmail?: string;
  invoiceData?: InvoiceData;
  items?: { id: string; name: string; categoryName: string; quantityNote: string }[];
  status: EnquiryStatus;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface CouponConfig {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  active: boolean;
}

export interface OrderTrackingRecord {
  invoiceNo: string;
  phoneDigits: string;
  phoneLast4: string;
  customerName: string;
  citySummary: string;
  paymentMethod: string;
  subtotal: number;
  couponCode?: string;
  couponDiscount?: number;
  finalTotal: number;
  status: EnquiryStatus;
  createdAt: string;
  items: { name: string; packSize: string; quantity: number; price: number }[];
}

export type FirestoreSyncState = 'connecting' | 'connected' | 'local-fallback';

interface CatalogContextValue {
  products: Product[];
  categories: ProductCategory[];
  enquiries: EnquirySubmission[];
  activities: ActivityLog[];
  coupons: CouponConfig[];
  syncState: FirestoreSyncState;
  syncError: string | null;
  analyticsSupported: boolean | null;
  saveProduct: (product: Product) => Promise<{ syncedToCloud: boolean }>;
  deleteProduct: (productId: string) => Promise<{ syncedToCloud: boolean }>;
  toggleFeatured: (productId: string) => Promise<void>;
  saveCategory: (category: ProductCategory) => Promise<{ syncedToCloud: boolean }>;
  deleteCategory: (categoryId: string) => Promise<{ syncedToCloud: boolean }>;
  saveCoupon: (coupon: CouponConfig) => Promise<{ syncedToCloud: boolean }>;
  toggleCouponActive: (couponId: string) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  submitEnquiry: (
    payload: Omit<EnquirySubmission, 'id' | 'status' | 'createdAt'>,
  ) => Promise<EnquirySubmission>;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus) => Promise<void>;
  deleteEnquiry: (enquiryId: string) => Promise<void>;
  seedDefaultsToFirestore: () => Promise<{ ok: boolean; message: string }>;
  resetToDefaults: () => Promise<void>;
  uploadProductImage: (file: File) => Promise<{ url: string; storedInFirebase: boolean }>;
}

const DEFAULT_COUPONS: CouponConfig[] = [
  {
    id: 'coupon-mits10',
    code: 'MITS10',
    description: '10% off on clinical & wellness orders above ₹500',
    discountPercent: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 300,
    active: true,
  },
  {
    id: 'coupon-care15',
    code: 'CARE15',
    description: '15% off on nutrition orders above ₹1,200',
    discountPercent: 15,
    minOrderAmount: 1200,
    maxDiscountAmount: 500,
    active: true,
  },
  {
    id: 'coupon-clinic20',
    code: 'CLINIC20',
    description: '20% institutional & recovery bundle savings above ₹2,500',
    discountPercent: 20,
    minOrderAmount: 2500,
    maxDiscountAmount: 900,
    active: false,
  },
];

const STORAGE_KEYS = {
  products: 'mits_catalog_products_v1',
  categories: 'mits_catalog_categories_v1',
  enquiries: 'mits_admin_enquiries_v1',
  activities: 'mits_admin_activities_v1',
  coupons: 'mits_catalog_coupons_v1',
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors on private browsing / oversized cache
  }
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.86));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.readAsDataURL(file);
  });
}

export function getCategoryName(
  categoryId: ProductCategoryId,
  categoryList: ProductCategory[] = PRODUCT_CATEGORIES,
): string {
  return categoryList.find((c) => c.id === categoryId)?.name ?? 'Protein';
}

function normalizeProduct(p: Product): Product {
  const fallback = PRODUCTS.find((def) => def.id === p.id);
  return {
    ...p,
    price: typeof p.price === 'number' && p.price > 0 ? p.price : (fallback?.price ?? 599),
    mrp: typeof p.mrp === 'number' && p.mrp > 0 ? p.mrp : fallback?.mrp,
    packSize:
      p.packSize && p.packSize !== 'To be provided'
        ? p.packSize
        : (fallback?.packSize ?? p.packSize ?? '400g Tin'),
    flavourOrVariant:
      p.flavourOrVariant && p.flavourOrVariant !== 'To be provided'
        ? p.flavourOrVariant
        : (fallback?.flavourOrVariant ?? p.flavourOrVariant ?? 'Standard'),
  };
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>(STORAGE_KEYS.products, PRODUCTS).map(normalizeProduct),
  );
  const [categories, setCategories] = useState<ProductCategory[]>(() =>
    loadFromStorage<ProductCategory[]>(STORAGE_KEYS.categories, PRODUCT_CATEGORIES),
  );
  const [enquiries, setEnquiries] = useState<EnquirySubmission[]>(() =>
    loadFromStorage<EnquirySubmission[]>(STORAGE_KEYS.enquiries, []),
  );
  const [activities, setActivities] = useState<ActivityLog[]>(() =>
    loadFromStorage<ActivityLog[]>(STORAGE_KEYS.activities, [
      {
        id: 'init-1',
        action: 'Catalog Ready',
        detail: 'Initialized 15 MITSPro clinical & daily nutrition formulations.',
        timestamp: new Date().toISOString(),
      },
    ]),
  );
  const [coupons, setCoupons] = useState<CouponConfig[]>(() =>
    loadFromStorage<CouponConfig[]>(STORAGE_KEYS.coupons, DEFAULT_COUPONS),
  );
  const [syncState, setSyncState] = useState<FirestoreSyncState>('connecting');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [analyticsSupported, setAnalyticsSupported] = useState<boolean | null>(null);

  const pushActivity = useCallback((action: string, detail: string) => {
    setActivities((prev) => {
      const next: ActivityLog[] = [
        {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          action,
          detail,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 40);
      saveToStorage(STORAGE_KEYS.activities, next);
      return next;
    });
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.categories, categories);
  }, [categories]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.enquiries, enquiries);
  }, [enquiries]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.coupons, coupons);
  }, [coupons]);

  // Check Firebase Analytics browser support
  useEffect(() => {
    import('../lib/firebase')
      .then(({ analyticsReady }) => analyticsReady)
      .then((inst) => setAnalyticsSupported(Boolean(inst)))
      .catch(() => setAnalyticsSupported(false));
  }, []);

  // Subscribe to Firestore live products and enquiries collections
  useEffect(() => {
    const productsQuery = query(collection(db, 'products'));
    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        setSyncState('connected');
        setSyncError(null);
        if (!snapshot.empty) {
          const remote = snapshot.docs.map((d) => normalizeProduct(d.data() as Product));
          remote.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
          setProducts(remote);
        }
      },
      (err) => {
        setSyncState('local-fallback');
        setSyncError(err.message || 'Firestore unavailable; synced locally in browser.');
      },
    );

    const categoriesQuery = query(collection(db, 'categories'));
    const unsubCategories = onSnapshot(
      categoriesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remote = snapshot.docs.map((d) => d.data() as ProductCategory);
          setCategories(remote);
        }
      },
      () => {
        // Keep local categories when Firestore permissions are restricted
      },
    );

    const enquiriesQuery = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'));
    const unsubEnquiries = onSnapshot(
      enquiriesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remote = snapshot.docs.map((d) => d.data() as EnquirySubmission);
          setEnquiries(remote);
        }
      },
      () => {
        // Keep local enquiries when Firestore permissions are restricted
      },
    );

    const couponsQuery = query(collection(db, 'coupons'));
    const unsubCoupons = onSnapshot(
      couponsQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remote = snapshot.docs.map((d) => d.data() as CouponConfig);
          setCoupons(remote);
        }
      },
      () => {
        // Keep local coupons when Firestore rules restrict read
      },
    );

    return () => {
      unsubProducts();
      unsubCategories();
      unsubEnquiries();
      unsubCoupons();
    };
  }, []);

  const saveProduct = useCallback(
    async (product: Product): Promise<{ syncedToCloud: boolean }> => {
      const normalized: Product = {
        ...product,
        categoryName: getCategoryName(product.categoryId, categories),
        imageAlt: product.imageAlt.trim() || `${product.name} clinical nutrition formulation`,
      };

      const isUpdate = products.some((p) => p.id === normalized.id);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === normalized.id);
        return exists
          ? prev.map((p) => (p.id === normalized.id ? normalized : p))
          : [normalized, ...prev];
      });

      pushActivity(
        isUpdate ? 'Product Updated' : 'Product Added',
        `${normalized.name} (${normalized.categoryName} · ${normalized.format})`,
      );

      void trackAnalyticsEvent(isUpdate ? 'admin_product_updated' : 'admin_product_created', {
        product_id: normalized.id,
        product_name: normalized.name,
        category: normalized.categoryName,
      });

      try {
        await setDoc(doc(db, 'products', normalized.id), normalized, { merge: true });
        setSyncState('connected');
        setSyncError(null);
        return { syncedToCloud: true };
      } catch (err) {
        setSyncState('local-fallback');
        setSyncError(err instanceof Error ? err.message : 'Saved locally (Firestore write blocked).');
        return { syncedToCloud: false };
      }
    },
    [products, categories, pushActivity],
  );

  const deleteProduct = useCallback(
    async (productId: string): Promise<{ syncedToCloud: boolean }> => {
      const target = products.find((p) => p.id === productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));

      pushActivity('Product Deleted', target ? `${target.name} removed from catalog.` : productId);
      void trackAnalyticsEvent('admin_product_deleted', { product_id: productId });

      try {
        await deleteDoc(doc(db, 'products', productId));
        return { syncedToCloud: true };
      } catch {
        return { syncedToCloud: false };
      }
    },
    [products, pushActivity],
  );

  const toggleFeatured = useCallback(
    async (productId: string): Promise<void> => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      await saveProduct({ ...target, featured: !target.featured });
    },
    [products, saveProduct],
  );

  const saveCategory = useCallback(
    async (category: ProductCategory): Promise<{ syncedToCloud: boolean }> => {
      const normalized: ProductCategory = {
        ...category,
        imageAlt: category.imageAlt.trim() || `${category.name} nutrition category`,
      };
      const isUpdate = categories.some((c) => c.id === normalized.id);
      setCategories((prev) =>
        isUpdate
          ? prev.map((c) => (c.id === normalized.id ? normalized : c))
          : [...prev, normalized],
      );

      // Keep product categoryName in sync if category name was edited
      if (isUpdate) {
        setProducts((prev) =>
          prev.map((p) =>
            p.categoryId === normalized.id ? { ...p, categoryName: normalized.name } : p,
          ),
        );
      }

      pushActivity(
        isUpdate ? 'Category Updated' : 'Category Added',
        `${normalized.name} (${normalized.needLabel})`,
      );

      try {
        await setDoc(doc(db, 'categories', normalized.id), normalized, { merge: true });
        setSyncState('connected');
        setSyncError(null);
        return { syncedToCloud: true };
      } catch (err) {
        setSyncState('local-fallback');
        setSyncError(err instanceof Error ? err.message : 'Saved locally (Firestore write blocked).');
        return { syncedToCloud: false };
      }
    },
    [categories, pushActivity],
  );

  const deleteCategory = useCallback(
    async (categoryId: string): Promise<{ syncedToCloud: boolean }> => {
      const target = categories.find((c) => c.id === categoryId);
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      pushActivity('Category Deleted', target ? `${target.name} removed.` : categoryId);
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
        return { syncedToCloud: true };
      } catch {
        return { syncedToCloud: false };
      }
    },
    [categories, pushActivity],
  );

  const saveCoupon = useCallback(
    async (coupon: CouponConfig): Promise<{ syncedToCloud: boolean }> => {
      const normalized: CouponConfig = {
        ...coupon,
        code: coupon.code.trim().toUpperCase().replace(/\s+/g, ''),
      };
      const exists = coupons.some((c) => c.id === normalized.id);
      setCoupons((prev) =>
        exists ? prev.map((c) => (c.id === normalized.id ? normalized : c)) : [normalized, ...prev],
      );
      pushActivity(
        exists ? 'Coupon Updated' : 'Coupon Added',
        `${normalized.code} (${normalized.discountPercent}% OFF · ${normalized.active ? 'Active' : 'Paused'})`,
      );
      try {
        await setDoc(doc(db, 'coupons', normalized.id), normalized, { merge: true });
        return { syncedToCloud: true };
      } catch {
        return { syncedToCloud: false };
      }
    },
    [coupons, pushActivity],
  );

  const toggleCouponActive = useCallback(
    async (couponId: string): Promise<void> => {
      const target = coupons.find((c) => c.id === couponId);
      if (!target) return;
      await saveCoupon({ ...target, active: !target.active });
    },
    [coupons, saveCoupon],
  );

  const deleteCoupon = useCallback(
    async (couponId: string): Promise<void> => {
      const target = coupons.find((c) => c.id === couponId);
      setCoupons((prev) => prev.filter((c) => c.id !== couponId));
      pushActivity('Coupon Deleted', target ? `Removed coupon ${target.code}` : couponId);
      try {
        await deleteDoc(doc(db, 'coupons', couponId));
      } catch {
        // Local state updated
      }
    },
    [coupons, pushActivity],
  );

  const submitEnquiry = useCallback(
    async (
      payload: Omit<EnquirySubmission, 'id' | 'status' | 'createdAt'>,
    ): Promise<EnquirySubmission> => {
      const entry: EnquirySubmission = {
        ...payload,
        id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      setEnquiries((prev) => [entry, ...prev]);
      pushActivity('New Enquiry', `${entry.name} (${entry.role})`);
      void trackAnalyticsEvent('enquiry_submitted', {
        source: entry.source,
        role: entry.role,
        item_count: entry.items?.length ?? 0,
      });

      try {
        await setDoc(doc(db, 'enquiries', entry.id), entry);
        if (entry.invoiceData?.invoiceNo) {
          const digits = entry.invoiceData.phone.replace(/\D/g, '');
          const trackingDoc: OrderTrackingRecord = {
            invoiceNo: entry.invoiceData.invoiceNo.toUpperCase(),
            phoneDigits: digits,
            phoneLast4: digits.slice(-4),
            customerName: entry.invoiceData.customerName,
            citySummary: entry.invoiceData.address.split(',').slice(-2).join(',').trim(),
            paymentMethod: entry.invoiceData.paymentMethod,
            subtotal: entry.invoiceData.subtotal,
            couponCode: entry.invoiceData.couponCode,
            couponDiscount: entry.invoiceData.couponDiscount,
            finalTotal: entry.invoiceData.finalTotal ?? entry.invoiceData.subtotal,
            status: 'new',
            createdAt: entry.createdAt,
            items: entry.invoiceData.items.map((item) => ({
              name: item.name,
              packSize: item.packSize,
              quantity: item.quantity,
              price: item.price,
            })),
          };
          await setDoc(
            doc(db, 'order_tracking', trackingDoc.invoiceNo),
            trackingDoc,
          );
        }
      } catch {
        // Saved locally in browser storage if Firestore rules are locked
      }

      return entry;
    },
    [pushActivity],
  );

  const updateEnquiryStatus = useCallback(
    async (enquiryId: string, status: EnquiryStatus): Promise<void> => {
      const target = enquiries.find((e) => e.id === enquiryId);
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiryId ? { ...item, status } : item)),
      );
      pushActivity('Enquiry Status Updated', `${enquiryId} marked as ${status}.`);

      try {
        await setDoc(doc(db, 'enquiries', enquiryId), { status }, { merge: true });
        if (target?.invoiceData?.invoiceNo) {
          await setDoc(
            doc(db, 'order_tracking', target.invoiceData.invoiceNo.toUpperCase()),
            { status },
            { merge: true },
          );
        }
      } catch {
        // Local state updated
      }
    },
    [enquiries, pushActivity],
  );

  const deleteEnquiry = useCallback(
    async (enquiryId: string): Promise<void> => {
      setEnquiries((prev) => prev.filter((item) => item.id !== enquiryId));
      pushActivity('Enquiry Deleted', `Removed enquiry ${enquiryId}.`);

      try {
        await deleteDoc(doc(db, 'enquiries', enquiryId));
      } catch {
        // Local state updated
      }
    },
    [pushActivity],
  );

  const seedDefaultsToFirestore = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    try {
      const batch = writeBatch(db);
      products.forEach((p) => {
        batch.set(doc(db, 'products', p.id), p, { merge: true });
      });
      categories.forEach((c) => {
        batch.set(doc(db, 'categories', c.id), c, { merge: true });
      });
      coupons.forEach((cp) => {
        batch.set(doc(db, 'coupons', cp.id), cp, { merge: true });
      });
      await batch.commit();
      setSyncState('connected');
      setSyncError(null);
      pushActivity(
        'Firestore Sync',
        `Pushed ${products.length} products & ${categories.length} categories to Cloud Firestore.`,
      );
      return {
        ok: true,
        message: `Successfully synced ${products.length} products & ${categories.length} categories to Firestore (mits-website-11334).`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firestore write failed.';
      setSyncState('local-fallback');
      setSyncError(msg);
      return {
        ok: false,
        message: `Could not write to Firestore (${msg}). Your catalog remains saved locally in this browser.`,
      };
    }
  }, [products, categories, pushActivity]);

  const resetToDefaults = useCallback(async (): Promise<void> => {
    setProducts(PRODUCTS);
    setCategories(PRODUCT_CATEGORIES);
    saveToStorage(STORAGE_KEYS.products, PRODUCTS);
    saveToStorage(STORAGE_KEYS.categories, PRODUCT_CATEGORIES);
    pushActivity('Catalog Reset', 'Restored original 15 formulations & 7 categories.');
    try {
      const batch = writeBatch(db);
      PRODUCTS.forEach((p) => {
        batch.set(doc(db, 'products', p.id), p);
      });
      PRODUCT_CATEGORIES.forEach((c) => {
        batch.set(doc(db, 'categories', c.id), c);
      });
      coupons.forEach((cp) => {
        batch.set(doc(db, 'coupons', cp.id), cp, { merge: true });
      });
      await batch.commit();
    } catch {
      // Local reset completed
    }
  }, [pushActivity]);

  const uploadProductImage = useCallback(
    async (file: File): Promise<{ url: string; storedInFirebase: boolean }> => {
      try {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const storageRef = ref(storage, `products/${Date.now()}-${safeName}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        return { url, storedInFirebase: true };
      } catch {
        const dataUrl = await compressImageToDataUrl(file);
        return { url: dataUrl, storedInFirebase: false };
      }
    },
    [],
  );

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        enquiries,
        activities,
        coupons,
        syncState,
        syncError,
        analyticsSupported,
        saveProduct,
        deleteProduct,
        toggleFeatured,
        saveCategory,
        deleteCategory,
        saveCoupon,
        toggleCouponActive,
        deleteCoupon,
        submitEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        seedDefaultsToFirestore,
        resetToDefaults,
        uploadProductImage,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = (): CatalogContextValue => {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
};
