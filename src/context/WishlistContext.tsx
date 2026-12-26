import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { Product } from '../data/mitsData';
import { db, trackAnalyticsEvent } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const WISHLIST_STORAGE_KEY = 'mits_wishlist_ids_v1';
const WishlistContext = createContext<WishlistContextValue | null>(null);

function loadLocalWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { products } = useCatalog();
  const [wishlistIds, setWishlistIds] = useState<string[]>(loadLocalWishlist);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  // Sync wishlist with Firestore per signed-in user when available
  useEffect(() => {
    if (!user?.uid) return;
    const ref = doc(db, 'wishlists', user.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const remoteIds = (snap.data()?.productIds as string[]) || [];
          setWishlistIds((prev) => Array.from(new Set([...remoteIds, ...prev])));
        }
      },
      () => {
        // Keep local wishlist if Firestore permissions are restricted
      },
    );
    return () => unsub();
  }, [user?.uid]);

  const persistRemote = useCallback(
    (nextIds: string[]) => {
      if (!user?.uid) return;
      void setDoc(
        doc(db, 'wishlists', user.uid),
        { productIds: nextIds, updatedAt: new Date().toISOString() },
        { merge: true },
      ).catch(() => null);
    },
    [user?.uid],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
        persistRemote(next);
        void trackAnalyticsEvent(exists ? 'remove_from_wishlist' : 'add_to_wishlist', {
          product_id: product.id,
          product_name: product.name,
        });
        return next;
      });
    },
    [persistRemote],
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const next = prev.filter((id) => id !== productId);
        persistRemote(next);
        return next;
      });
    },
    [persistRemote],
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    persistRemote([]);
  }, [persistRemote]);

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds, products],
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistProducts,
        wishlistCount: wishlistProducts.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextValue => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
};
