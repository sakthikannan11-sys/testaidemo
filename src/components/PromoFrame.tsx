'use client';

import { useEffect, useState } from 'react';

export function PromoFrame() {
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { source?: string; code?: string } | null;
      if (!data || data.source !== 'testaidemo-promo' || typeof data.code !== 'string') return;
      setCode(data.code);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <section className="space-y-3" aria-label="Promotional banner">
      <h2 className="text-lg font-semibold text-zinc-950">Promotion</h2>
      <p className="text-sm text-zinc-600">This offer is rendered in an iframe so tests can switch browsing contexts.</p>
      <iframe
        title="Promotional offer"
        src="/widgets/promo"
        data-testid="promo-iframe"
        className="h-44 w-full rounded-xl border border-zinc-200 bg-white"
      />
      <p data-testid="iframe-message" className="text-sm font-medium text-zinc-800">
        {code ? `Iframe sent code ${code}` : 'No iframe message yet'}
      </p>
    </section>
  );
}
