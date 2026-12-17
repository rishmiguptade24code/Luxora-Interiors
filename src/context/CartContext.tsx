import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { calculateOrderTotals, validateCouponCode } from '../lib/pricing';
import { useAuth } from './AuthContext';
import type { CartItem, CouponValidationResult, WishlistItem } from '../types/luxora';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface CartContextValue {
  items: CartItem[];
  couponCode: string;
  couponResult: CouponValidationResult | null;
  wishlist: WishlistItem[];
  compareDesignIds: string[];
  cartOpen: boolean;
  toasts: ToastMessage[];
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  addManyToCart: (itemsToAdd: Array<Omit<CartItem, 'quantity'>>) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<CouponValidationResult>;
  removeCoupon: () => void;
  toggleWishlist: (item: Omit<WishlistItem, 'userId' | 'createdAt'>) => Promise<void>;
  isInWishlist: (itemId: string) => boolean;
  toggleCompareDesign: (designId: string) => void;
  addToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  subtotalInr: number;
  discountInr: number;
  taxInr: number;
  deliveryInr: number;
  totalInr: number;
  totalCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const LOCAL_CART_KEY = 'luxora_guest_cart_v1';
const LOCAL_COUPON_KEY = 'luxora_guest_coupon_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, openAuthModal } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [couponCode, setCouponCode] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_COUPON_KEY) || '';
    } catch {
      return '';
    }
  });
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [compareDesignIds, setCompareDesignIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load Firestore cart & wishlist when authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setWishlist([]);
      return;
    }

    const loadUserCartAndWishlist = async () => {
      try {
        const cartRef = doc(db, 'users', user.uid, 'carts', 'current');
        const cartSnap = await getDoc(cartRef);
        if (cartSnap.exists()) {
          const remoteItems = (cartSnap.data().items as CartItem[]) || [];
          setItems((localItems) => {
            if (localItems.length === 0) return remoteItems;
            const merged = new Map<string, CartItem>();
            remoteItems.forEach((ri) => merged.set(ri.id, ri));
            localItems.forEach((li) => {
              const existing = merged.get(li.id);
              merged.set(li.id, existing ? { ...li, quantity: existing.quantity + li.quantity } : li);
            });
            return Array.from(merged.values()).slice(0, 30);
          });
          if (cartSnap.data().couponCode && !couponCode) {
            setCouponCode(String(cartSnap.data().couponCode));
          }
        }
      } catch (err) {
        console.error('Cart sync warning:', err);
      }

      try {
        const wSnap = await getDocs(query(collection(db, 'users', user.uid, 'wishlists'), limit(50)));
        const list: WishlistItem[] = [];
        wSnap.forEach((d) => list.push({ ...(d.data() as WishlistItem), id: d.id }));
        setWishlist(list);
      } catch (err) {
        console.error('Wishlist load warning:', err);
      }
    };

    void loadUserCartAndWishlist();
  }, [authReady, user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist cart cleanly on changes
  const persistCart = async (nextItems: CartItem[], nextCoupon: string) => {
    try {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextItems));
      localStorage.setItem(LOCAL_COUPON_KEY, nextCoupon);
    } catch {
      // ignore storage quota
    }
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'carts', 'current'), {
          userId: user.uid,
          items: nextItems.slice(0, 30),
          couponCode: nextCoupon,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/carts/current`);
      }
    }
  };

  const addToCart = (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id && (i.variant || '') === (item.variant || ''));
      let next: CartItem[];
      if (idx >= 0) {
        next = prev.map((i, k) => (k === idx ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i));
      } else {
        next = [...prev, { ...item, quantity: Math.min(20, Math.max(1, quantity)) }].slice(0, 30);
      }
      void persistCart(next, couponCode);
      return next;
    });
    addToast(`Added "${item.title}"${item.variant ? ` (${item.variant})` : ''} to your LUXORA bag.`, 'success');
  };

  const addManyToCart = (itemsToAdd: Array<Omit<CartItem, 'quantity'>>) => {
    setItems((prev) => {
      const map = new Map<string, CartItem>(prev.map((i) => [i.id, i]));
      for (const item of itemsToAdd) {
        const existing = map.get(item.id);
        map.set(
          item.id,
          existing ? { ...existing, quantity: Math.min(20, existing.quantity + 1) } : { ...item, quantity: 1 }
        );
      }
      const next = Array.from(map.values()).slice(0, 30);
      void persistCart(next, couponCode);
      return next;
    });
    addToast(`Added ${itemsToAdd.length} curated pieces to your LUXORA bag.`, 'success');
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(20, quantity) } : i));
      void persistCart(next, couponCode);
      return next;
    });
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      const nextCoupon = next.length === 0 ? '' : couponCode;
      if (next.length === 0) setCouponCode('');
      void persistCart(next, nextCoupon);
      return next;
    });
  };

  const clearCart = async () => {
    setItems([]);
    setCouponCode('');
    await persistCart([], '');
  };

  const pricing = useMemo(
    () =>
      calculateOrderTotals({
        items,
        couponCode,
      }),
    [items, couponCode]
  );

  const applyCoupon = async (code: string): Promise<CouponValidationResult> => {
    const clean = code.trim().toUpperCase();
    let result: CouponValidationResult;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, subtotalInr: pricing.subtotalInr }),
      });
      if (res.ok) {
        result = (await res.json()) as CouponValidationResult;
      } else {
        result = validateCouponCode(clean, pricing.subtotalInr);
      }
    } catch {
      result = validateCouponCode(clean, pricing.subtotalInr);
    }

    if (result.valid) {
      setCouponCode(result.code);
      void persistCart(items, result.code);
      addToast(result.message, 'success');
    } else {
      addToast(result.message, 'error');
    }
    return result;
  };

  const removeCoupon = () => {
    setCouponCode('');
    void persistCart(items, '');
    addToast('Coupon removed.', 'info');
  };

  const toggleWishlist = async (item: Omit<WishlistItem, 'userId' | 'createdAt'>) => {
    if (!user) {
      addToast('Please sign in to save designs and pieces to your wishlist.', 'info');
      openAuthModal('login');
      return;
    }
    const existing = wishlist.find((w) => w.itemId === item.itemId);
    const docId = item.itemId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const path = `users/${user.uid}/wishlists/${docId}`;
    try {
      if (existing) {
        await deleteDoc(doc(db, 'users', user.uid, 'wishlists', docId));
        setWishlist((prev) => prev.filter((w) => w.itemId !== item.itemId));
        addToast(`Removed "${item.title}" from saved items.`, 'info');
      } else {
        const record: WishlistItem = {
          id: docId,
          userId: user.uid,
          itemId: item.itemId,
          itemType: item.itemType,
          title: item.title,
          subtitle: item.subtitle || '',
          priceInr: item.priceInr || 0,
          imageUrl: item.imageUrl || '',
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'users', user.uid, 'wishlists', docId), {
          userId: user.uid,
          itemId: item.itemId,
          itemType: item.itemType,
          title: item.title,
          subtitle: item.subtitle || '',
          priceInr: item.priceInr || 0,
          imageUrl: item.imageUrl || '',
          createdAt: serverTimestamp(),
        });
        setWishlist((prev) => [record, ...prev]);
        addToast(`Saved "${item.title}" to your LUXORA wishlist.`, 'success');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const isInWishlist = (itemId: string) => wishlist.some((w) => w.itemId === itemId);

  const toggleCompareDesign = (designId: string) => {
    setCompareDesignIds((prev) => {
      if (prev.includes(designId)) {
        return prev.filter((id) => id !== designId);
      }
      if (prev.length >= 3) {
        addToast('You can compare up to 3 interior designs at a time.', 'info');
        return prev;
      }
      addToast('Added design to comparison tray.', 'success');
      return [...prev, designId];
    });
  };

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        couponCode,
        couponResult: pricing.couponResult,
        wishlist,
        compareDesignIds,
        cartOpen,
        toasts,
        setCartOpen,
        addToCart,
        addManyToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        toggleWishlist,
        isInWishlist,
        toggleCompareDesign,
        addToast,
        dismissToast,
        subtotalInr: pricing.subtotalInr,
        discountInr: pricing.discountInr,
        taxInr: pricing.taxInr,
        deliveryInr: pricing.deliveryInr,
        totalInr: pricing.totalInr,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
