'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isPersona, profileFor, tokenFor } from '@/lib/personas';
import { QA_STORAGE_KEY, STATE_STORAGE_KEY } from '@/lib/storage';
import type { CartItem, Order, Product, Session } from '@/lib/types';

type AddResult = { ok: true } | { ok: false; error: string };

type AppStateValue = {
  ready: boolean;
  session: Session | null;
  cart: CartItem[];
  wishlist: Product[];
  orders: Order[];
  promoCode: string | null;
  flagged: string[];
  cartCount: number;
  login: (session: Session) => void;
  logout: () => void;
  resetApp: () => void;
  addToCart: (product: Product, quantity?: number) => AddResult;
  setQuantity: (slug: string, quantity: number) => void;
  removeFromCart: (slug: string) => void;
  setPromoCode: (code: string | null) => void;
  toggleWishlist: (product: Product) => boolean;
  moveWishlist: (slug: string, direction: -1 | 1) => void;
  reorderWishlist: (sourceSlug: string, targetSlug: string) => void;
  saveOrder: (order: Order) => void;
  flagMany: (slugs: string[]) => void;
  clearFlags: () => void;
};

const AppStateContext = createContext<AppStateValue | null>(null);

type Persisted = {
  version: 1;
  session: Session | null;
  cart: CartItem[];
  wishlist: Product[];
  orders: Order[];
  promoCode: string | null;
  flagged: string[];
};

const emptyState: Persisted = {
  version: 1,
  session: null,
  cart: [],
  wishlist: [],
  orders: [],
  promoCode: null,
  flagged: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProduct(value: unknown): value is Product {
  return isRecord(value) && typeof value.slug === 'string' && typeof value.title === 'string' && typeof value.priceCents === 'number';
}

function sanitize(value: unknown): Persisted {
  if (!isRecord(value) || value.version !== 1) return emptyState;

  let session: Session | null = null;
  if (isRecord(value.session) && typeof value.session.username === 'string' && isPersona(value.session.username)) {
    const profile = profileFor(value.session.username);
    if (profile && value.session.username !== 'locked_out_user' && value.session.token === tokenFor(value.session.username)) {
      session = {
        username: value.session.username,
        token: tokenFor(value.session.username),
        displayName: profile.displayName,
      };
    }
  }

  const cart = Array.isArray(value.cart)
    ? value.cart.flatMap((item) => {
        if (!isRecord(item) || typeof item.slug !== 'string' || typeof item.quantity !== 'number' || !isProduct(item.product)) {
          return [];
        }
        const quantity = Math.min(item.product.stock, Math.max(1, Math.floor(item.quantity)));
        if (item.product.stock < 1 || quantity < 1) return [];
        return [{ slug: item.slug, quantity, product: item.product }];
      })
    : [];

  const wishlist = Array.isArray(value.wishlist) ? value.wishlist.filter(isProduct) : [];
  const orders = Array.isArray(value.orders)
    ? value.orders.filter((order): order is Order => isRecord(order) && typeof order.id === 'string' && Array.isArray(order.items))
    : [];
  const promoCode = value.promoCode === 'SAVE10' ? 'SAVE10' : null;
  const flagged = Array.isArray(value.flagged) ? value.flagged.filter((item): item is string => typeof item === 'string') : [];

  return { version: 1, session, cart, wishlist, orders, promoCode, flagged };
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persisted>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (raw) setState(sanitize(JSON.parse(raw)));
    } catch {
      setState(emptyState);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  useEffect(() => {
    document.body.dataset.stateReady = ready ? 'true' : 'false';
    if (!ready) return;
    document.body.dataset.persona = state.session?.username ?? 'guest';
  }, [ready, state.session]);

  const value = useMemo<AppStateValue>(() => {
    const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

    return {
      ready,
      session: state.session,
      cart: state.cart,
      wishlist: state.wishlist,
      orders: state.orders,
      promoCode: state.promoCode,
      flagged: state.flagged,
      cartCount,
      login: (session) => setState((current) => ({ ...current, session })),
      logout: () => setState((current) => ({ ...current, session: null })),
      resetApp: () => {
        localStorage.removeItem(STATE_STORAGE_KEY);
        localStorage.removeItem(QA_STORAGE_KEY);
        const resetStock = fetch('/api/admin/inventory/reset', { method: 'POST', keepalive: true }).catch(() => undefined);
        const timeout = new Promise((resolve) => window.setTimeout(resolve, 1500));
        void Promise.race([resetStock, timeout]).finally(() => {
          window.location.assign('/');
        });
      },
      addToCart: (product, quantity = 1) => {
        if (product.stock <= 0) return { ok: false, error: `${product.title} is out of stock.` };
        if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, error: 'Quantity must be at least 1.' };
        const existing = state.cart.find((item) => item.slug === product.slug);
        if ((existing?.quantity ?? 0) + quantity > product.stock) {
          return { ok: false, error: `Only ${product.stock} in stock.` };
        }
        setState((current) => {
          const currentItem = current.cart.find((item) => item.slug === product.slug);
          const nextQuantity = (currentItem?.quantity ?? 0) + quantity;
          if (nextQuantity > product.stock) return current;
          const cart = currentItem
            ? current.cart.map((item) => (item.slug === product.slug ? { ...item, quantity: nextQuantity, product } : item))
            : [...current.cart, { slug: product.slug, quantity, product }];
          return { ...current, cart };
        });
        return { ok: true };
      },
      setQuantity: (slug, quantity) => {
        setState((current) => ({
          ...current,
          cart: current.cart.flatMap((item) => {
            if (item.slug !== slug) return [item];
            const next = Math.min(item.product.stock, Math.floor(quantity));
            if (next < 1) return [];
            return [{ ...item, quantity: next }];
          }),
        }));
      },
      removeFromCart: (slug) => setState((current) => ({ ...current, cart: current.cart.filter((item) => item.slug !== slug) })),
      setPromoCode: (code) => setState((current) => ({ ...current, promoCode: code === 'SAVE10' ? 'SAVE10' : null })),
      toggleWishlist: (product) => {
        const exists = state.wishlist.some((item) => item.slug === product.slug);
        setState((current) => ({
          ...current,
          wishlist: exists
            ? current.wishlist.filter((item) => item.slug !== product.slug)
            : [...current.wishlist, product],
        }));
        return !exists;
      },
      moveWishlist: (slug, direction) => {
        setState((current) => {
          const index = current.wishlist.findIndex((item) => item.slug === slug);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= current.wishlist.length) return current;
          const wishlist = [...current.wishlist];
          const [moved] = wishlist.splice(index, 1);
          wishlist.splice(target, 0, moved);
          return { ...current, wishlist };
        });
      },
      reorderWishlist: (sourceSlug, targetSlug) => {
        setState((current) => {
          const from = current.wishlist.findIndex((item) => item.slug === sourceSlug);
          if (from < 0 || sourceSlug === targetSlug) return current;
          const wishlist = [...current.wishlist];
          const [moved] = wishlist.splice(from, 1);
          const to = wishlist.findIndex((item) => item.slug === targetSlug);
          if (to < 0) return current;
          wishlist.splice(to, 0, moved);
          return { ...current, wishlist };
        });
      },
      saveOrder: (order) =>
        setState((current) => ({
          ...current,
          orders: [order, ...current.orders.filter((item) => item.id !== order.id)],
          cart: [],
          promoCode: null,
        })),
      flagMany: (slugs) =>
        setState((current) => ({ ...current, flagged: [...new Set([...current.flagged, ...slugs])] })),
      clearFlags: () => setState((current) => ({ ...current, flagged: [] })),
    };
  }, [ready, state]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within AppStateProvider');
  return context;
}
