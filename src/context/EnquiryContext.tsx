import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product } from '../data/mitsData';

export interface EnquiryItem {
  product: Product;
  quantityNote: string;
}

interface EnquiryContextValue {
  items: EnquiryItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantityNote: (productId: string, note: string) => void;
  clearItems: () => void;
  hasItem: (productId: string) => boolean;
  totalCount: number;
  lastAddedName: string | null;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export const EnquiryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<EnquiryItem[]>([]);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      if (prev.some((item) => item.product.id === product.id)) {
        return prev;
      }
      return [...prev, { product, quantityNote: 'Sample / Pack enquiry' }];
    });
    setLastAddedName(product.name);
    window.setTimeout(() => {
      setLastAddedName((current) => (current === product.name ? null : current));
    }, 2400);
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantityNote = useCallback((productId: string, note: string) => {
    setItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantityNote: note } : item)),
    );
  }, []);

  const clearItems = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.product.id === productId),
    [items],
  );

  return (
    <EnquiryContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantityNote,
        clearItems,
        hasItem,
        totalCount: items.length,
        lastAddedName,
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
