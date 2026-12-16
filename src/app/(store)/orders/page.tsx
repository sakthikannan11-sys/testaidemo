'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RequireAuth } from '@/components/RequireAuth';
import { Banner } from '@/components/Fields';
import { buttonSecondary, cardClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';
import { downloadInvoice } from '@/lib/download-invoice';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useAppState } from '@/context/AppState';

function OrdersList() {
  usePageTitle('Orders');
  const { orders, session } = useAppState();
  const { requestQa } = useApi();
  const [error, setError] = useState<string | null>(null);
  const mine = orders.filter((order) => order.username === session?.username);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Orders</h1>
      {error ? <Banner testId="orders-invoice-error" tone="error">{error}</Banner> : null}
      {mine.length === 0 ? (
        <div data-testid="orders-empty" className={`${cardClass} p-6`}>
          <p>No orders yet for this persona.</p>
          <Link href="/catalog" className={`${buttonSecondary} mt-4`}>Browse the catalog</Link>
        </div>
      ) : (
        <ul data-testid="orders-list" className="space-y-3">
          {mine.map((order) => (
            <li key={order.id} data-testid={`order-row-${order.id}`} className={`${cardClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
              <div>
                <Link href={`/orders/${order.id}`} data-testid={`order-link-${order.id}`} className="font-semibold text-indigo-700">
                  {order.id}
                </Link>
                <p className="text-sm text-zinc-600">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <p data-testid={`order-total-${order.id}`} className="font-semibold">{formatCurrency(order.totals.total.cents)}</p>
              <button
                type="button"
                data-testid={`order-invoice-${order.id}`}
                className={buttonSecondary}
                onClick={() => {
                  setError(null);
                  downloadInvoice(order, requestQa()).catch((caught) => {
                    setError(caught instanceof ApiError ? caught.message : 'Invoice download failed.');
                  });
                }}
              >
                Download invoice
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth>
      <OrdersList />
    </RequireAuth>
  );
}
