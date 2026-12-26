import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PRODUCTS, Product } from '../data/mitsData';
import { useAuth } from './AuthContext';
import { CouponConfig, useCatalog } from './CatalogContext';

export interface EnquiryItem {
  product: Product;
  quantity: number;
  quantityNote: string;
}

interface EnquiryContextValue {
  items: EnquiryItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  updateQuantityNote: (productId: string, note: string) => void;
  clearItems: () => void;
  hasItem: (productId: string) => boolean;
  getQuantity: (productId: string) => number;
  totalCount: number;
  subtotal: number;
  appliedCoupon: CouponConfig | null;
  couponDiscount: number;
  finalTotal: number;
  applyCoupon: (rawCode: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  lastAddedName: string | null;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const CART_STORAGE_KEY = 'mits_enquiry_cart_v1';
const EnquiryContext = createContext<EnquiryContextValue | null>(null);

function normalizeCartItem(item: Partial<EnquiryItem> & { product: Product }): EnquiryItem {
  const fallback = PRODUCTS.find((p) => p.id === item.product.id);
  const price =
    typeof item.product.price === 'number' && item.product.price > 0
      ? item.product.price
      : (fallback?.price ?? 599);
  return {
    product: {
      ...item.product,
      price,
      mrp: item.product.mrp ?? fallback?.mrp,
    },
    quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
    quantityNote: item.quantityNote || 'Standard Pack',
  };
}

function loadCart(): EnquiryItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as (Partial<EnquiryItem> & { product: Product })[];
    return parsed.map(normalizeCartItem);
  } catch {
    return [];
  }
}

export const EnquiryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, pendingProduct, setPendingProduct } = useAuth();
  const { coupons } = useCatalog();
  const navigate = useNavigate();

  const [items, setItems] = useState<EnquiryItem[]>(loadCart);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const commitAddProduct = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1, quantityNote: 'Standard Pack' }];
    });
    setLastAddedName(product.name);
    window.setTimeout(() => {
      setLastAddedName((current) => (current === product.name ? null : current));
    }, 2400);
  }, []);

  // Automatically fulfill pending add-to-cart action once the user finishes signing in
  useEffect(() => {
    if (user && pendingProduct) {
      commitAddProduct(pendingProduct);
      setPendingProduct(null);
    }
  }, [user, pendingProduct, commitAddProduct, setPendingProduct]);

  const addItem = useCallback(
    (product: Product) => {
      if (!user) {
        setPendingProduct(product);
        navigate('/login?redirect=/enquiry');
        return;
      }
      commitAddProduct(product);
    },
    [user, setPendingProduct, navigate, commitAddProduct],
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const updateQuantityNote = useCallback((productId: string, note: string) => {
    setItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantityNote: note } : item)),
    );
  }, []);

  const clearItems = useCallback(() => {
    setItems([]);
    setAppliedCouponCode(null);
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.product.id === productId),
    [items],
  );

  const getQuantity = useCallback(
    (productId: string) => items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [items],
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item.product.price || 0) * item.quantity, 0),
    [items],
  );

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    const match = coupons.find(
      (c) => c.active && c.code.toUpperCase() === appliedCouponCode.toUpperCase(),
    );
    if (!match || subtotal < match.minOrderAmount) return null;
    return match;
  }, [appliedCouponCode, coupons, subtotal]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    const raw = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    return appliedCoupon.maxDiscountAmount ? Math.min(raw, appliedCoupon.maxDiscountAmount) : raw;
  }, [appliedCoupon, subtotal]);

  const finalTotal = Math.max(0, subtotal - couponDiscount);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
      if (!normalized) {
        return { ok: false, message: 'Please enter a coupon code.' };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!found) {
        return { ok: false, message: `Coupon "${normalized}" not found.` };
      }
      if (!found.active) {
        return { ok: false, message: `Coupon "${normalized}" is currently paused by admin.` };
      }
      if (subtotal < found.minOrderAmount) {
        return {
          ok: false,
          message: `Minimum order ₹${found.minOrderAmount.toLocaleString('en-IN')} required for ${found.code}.`,
        };
      }
      setAppliedCouponCode(found.code);
      return {
        ok: true,
        message: `${found.code} applied (${found.discountPercent}% OFF)!`,
      };
    },
    [coupons, subtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
  }, []);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  return (
    <EnquiryContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        updateQuantityNote,
        clearItems,
        hasItem,
        getQuantity,
        totalCount,
        subtotal,
        appliedCoupon,
        couponDiscount,
        finalTotal,
        applyCoupon,
        removeCoupon,
        lastAddedName,
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
      }}
    >
      {children}
    </EnquiryContext.Provider>
  );
};

export const useEnquiry = () => {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error('useEnquiry must be used within EnquiryProvider');
  }
  return ctx;
};
