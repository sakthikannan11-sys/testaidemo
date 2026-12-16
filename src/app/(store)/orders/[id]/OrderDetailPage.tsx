'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { Banner } from '@/components/Fields';
import { buttonPrimary, buttonSecondary, cardClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';
import { downloadInvoice } from '@/lib/download-invoice';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useAppState } from '@/context/AppState';

function OrderDetail() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { orders } = useAppState();
  const { requestQa } = useApi();
  const order = orders.find((item) => item.id === id);
  const [error, setError] = useState<string | null>(null);
  usePageTitle(order ? order.id : 'Order');

  if (!order) {
    return (
      <div data-testid="order-missing" className="space-y-4">
        <h1 className="text-3xl font-semibold">Order not found</h1>
        <Link href="/orders" className="text-sm font-semibold text-indigo-700">Back to orders</Link>
      </div>
    );
  }

  return (
    <article data-testid="order-detail" className={`${cardClass} space-y-4 p-6`}>
      <h1 className="text-3xl font-semibold">Order <span data-testid="order-detail-id">{order.id}</span></h1>
      <p data-testid="order-detail-status">{order.status}</p>
      <ul className="space-y-2 text-sm">
        {order.items.map((item) => (
          <li key={item.slug} data-testid={`order-detail-item-${item.slug}`}>
            {item.quantity} × {item.title} — {formatCurrency(item.unitPriceCents * item.quantity)}
          </li>
        ))}
      </ul>
      <p data-testid="order-detail-total" className="text-lg font-semibold">{formatCurrency(order.totals.total.cents)}</p>
      {error ? <Banner testId="invoice-error" tone="error">{error}</Banner> : null}
      <div className="flex gap-3">
        <button
          type="button"
          data-testid="download-invoice-btn"
          className={buttonPrimary}
          onClick={() => {
            setError(null);
            downloadInvoice(order, requestQa()).catch((caught) => {
              setError(caught instanceof ApiError ? caught.message : 'Invoice download failed.');
            });
          }}
        >
          Download invoice
        </button>
        <Link href="/orders" data-testid="order-back" className={buttonSecondary}>All orders</Link>
      </div>
    </article>
  );
}

export default function OrderDetailPage() {
  return (
    <RequireAuth>
      <OrderDetail />
    </RequireAuth>
  );
}
