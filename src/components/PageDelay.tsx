'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GLITCH_DELAY_MS } from '@/lib/constants';
import { useAppState } from '@/context/AppState';

export function PageDelay() {
  const pathname = usePathname();
  const { ready, session } = useAppState();
  const glitch = ready && session?.username === 'performance_glitch_user';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!glitch) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), GLITCH_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [glitch, pathname]);

  if (!visible) return null;

  return (
    <div
      data-testid="page-loading-indicator"
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 top-16 z-30 flex items-start justify-center bg-white/75 pt-24"
    >
      <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow">Loading page…</p>
    </div>
  );
}
