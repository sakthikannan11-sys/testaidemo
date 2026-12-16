'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';

type Toast = { id: number; message: string; tone: 'success' | 'error' };

type OverlayValue = {
  cartOpen: boolean;
  qaOpen: boolean;
  supportOpen: boolean;
  toast: Toast | null;
  openCart: () => void;
  closeCart: () => void;
  openQa: () => void;
  closeQa: () => void;
  openSupport: () => void;
  closeSupport: () => void;
  notify: (message: string, tone?: Toast['tone']) => void;
  dismissToast: () => void;
};

const OverlayContext = createContext<OverlayValue | null>(null);

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    setCartOpen(false);
    setQaOpen(false);
    setSupportOpen(false);
  }, [pathname]);

  useEffect(() => {
    const locked = cartOpen || qaOpen || supportOpen;
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [cartOpen, qaOpen, supportOpen]);

  const value = useMemo<OverlayValue>(
    () => ({
      cartOpen,
      qaOpen,
      supportOpen,
      toast,
      openCart: () => {
        setQaOpen(false);
        setSupportOpen(false);
        setCartOpen(true);
      },
      closeCart: () => setCartOpen(false),
      openQa: () => {
        setCartOpen(false);
        setSupportOpen(false);
        setQaOpen(true);
      },
      closeQa: () => setQaOpen(false),
      openSupport: () => {
        setCartOpen(false);
        setQaOpen(false);
        setSupportOpen(true);
      },
      closeSupport: () => setSupportOpen(false),
      notify: (message, tone = 'success') => setToast({ id: Date.now(), message, tone }),
      dismissToast: () => setToast(null),
    }),
    [cartOpen, qaOpen, supportOpen, toast],
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
}

export function useOverlays() {
  const context = useContext(OverlayContext);
  if (!context) throw new Error('useOverlays must be used within OverlayProvider');
  return context;
}
