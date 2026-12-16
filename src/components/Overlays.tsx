'use client';

import { useEffect, useRef } from 'react';
import { useDialogBehavior } from '@/lib/use-dialog';
import { useQA } from '@/context/QAContext';
import { useOverlays } from '@/context/Overlays';
import { CartPanel } from '@/components/CartPanel';

export function CartDrawer() {
  const { cartOpen, closeCart } = useOverlays();
  const { domId } = useQA();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = domId('cart-drawer-title');
  useDialogBehavior(cartOpen, ref, closeCart);

  if (!cartOpen) return null;

  return (
    <div data-testid="cart-backdrop" className="fixed inset-0 z-50 bg-zinc-950/40" onClick={closeCart}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        id={domId('cart-drawer')}
        data-testid="cart-drawer"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 id={titleId} data-testid="cart-drawer-title" className="text-lg font-semibold">
            Shopping cart
          </h2>
          <button type="button" data-testid="cart-close" className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100" onClick={closeCart}>
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <CartPanel showViewCart />
        </div>
      </div>
    </div>
  );
}

export function QAPanel() {
  const { qaOpen, closeQa } = useOverlays();
  const qa = useQA();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = qa.domId('qa-panel-title');
  useDialogBehavior(qaOpen, ref, closeQa);

  if (!qaOpen) return null;

  return (
    <div data-testid="qa-backdrop" className="fixed inset-0 z-50 bg-zinc-950/40" onClick={closeQa}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        id={qa.domId('qa-panel')}
        data-testid="qa-panel"
        className="absolute inset-y-0 left-0 w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} data-testid="qa-panel-title" className="text-lg font-semibold">
              QA control panel
            </h2>
            <p className="mt-1 text-sm text-zinc-600">Inject edge cases without changing the test ids.</p>
          </div>
          <button type="button" data-testid="qa-panel-close" className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100" onClick={closeQa}>
            Close
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-zinc-200 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold">Dynamic IDs</h3>
                <p className="mt-1 text-sm text-zinc-600">Randomize DOM id attributes. data-testid values stay stable.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={qa.dynamicIds}
                id={qa.domId('qa-dynamic-ids-toggle')}
                data-testid="qa-dynamic-ids-toggle"
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${qa.dynamicIds ? 'bg-amber-500 text-white' : 'bg-zinc-200 text-zinc-800'}`}
                onClick={() => qa.setDynamicIds(!qa.dynamicIds)}
              >
                {qa.dynamicIds ? 'On' : 'Off'}
              </button>
            </div>
            <p className="mt-3 text-sm text-zinc-600">
              ID seed <span data-testid="qa-id-seed" className="font-mono font-semibold text-zinc-950">{qa.idSeed}</span>
            </p>
            <button
              type="button"
              data-testid="qa-shuffle-ids"
              className="mt-3 text-sm font-semibold text-indigo-700 disabled:text-zinc-400"
              disabled={!qa.dynamicIds}
              onClick={qa.shuffleIds}
            >
              Shuffle IDs now
            </button>
          </div>

          <fieldset className="rounded-2xl border border-zinc-200 p-4">
            <legend className="px-1 text-sm font-semibold">Network latency</legend>
            <div role="radiogroup" aria-label="Network latency" className="mt-3 grid grid-cols-3 gap-2">
              {[0, 1500, 4000].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={qa.latencyMs === value}
                  data-testid={`qa-latency-${value}`}
                  className={`rounded-lg border px-2 py-2 text-sm font-semibold ${qa.latencyMs === value ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-zinc-300 text-zinc-800'}`}
                  onClick={() => qa.setLatencyMs(value as 0 | 1500 | 4000)}
                >
                  {value}ms
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 p-4">
            <div>
              <h3 className="font-semibold">Random API 500 errors</h3>
              <p className="mt-1 text-sm text-zinc-600">About 45% of mock API calls fail with CHAOS_500.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={qa.randomErrors}
              id={qa.domId('qa-random-errors-toggle')}
              data-testid="qa-random-errors-toggle"
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${qa.randomErrors ? 'bg-red-600 text-white' : 'bg-zinc-200 text-zinc-800'}`}
              onClick={() => qa.setRandomErrors(!qa.randomErrors)}
            >
              {qa.randomErrors ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toast() {
  const { toast, dismissToast } = useOverlays();

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(dismissToast, 2500);
    return () => window.clearTimeout(timeout);
  }, [toast, dismissToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      data-testid="toast"
      data-tone={toast.tone}
      className={`fixed bottom-4 right-4 z-[60] max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${toast.tone === 'error' ? 'bg-red-700 text-white' : 'bg-zinc-950 text-white'}`}
    >
      {toast.message}
    </div>
  );
}
