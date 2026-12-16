import { applyQaHeaders, ApiError, type QaRequestOptions } from '@/lib/api-client';
import type { Order } from '@/lib/types';

export async function downloadInvoice(order: Order, qa: QaRequestOptions) {
  const headers = new Headers({ 'Content-Type': 'application/json', Accept: 'text/plain' });
  applyQaHeaders(headers, qa);
  const response = await fetch('/api/invoices', {
    method: 'POST',
    headers,
    body: JSON.stringify(order),
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = 'Invoice download failed.';
    try {
      const data = (await response.json()) as { error?: string };
      if (typeof data.error === 'string') message = data.error;
    } catch {
      message = 'Invoice download failed.';
    }
    throw new ApiError(message, response.status);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `invoice-${order.id}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
