import type { Order } from '@/lib/types';
import { formatAmount } from '@/lib/format';

export function renderInvoice(order: Order): string {
  const itemLines = order.items.map((item) => {
    const lineTotal = item.unitPriceCents * item.quantity;
    return `${item.quantity} x ${item.title} (${item.sku}) @ ${formatAmount(item.unitPriceCents)} = ${formatAmount(lineTotal)}`;
  });

  const shippingLines = [
    order.shipping.fullName,
    order.shipping.line1,
    order.shipping.line2,
    `${order.shipping.city}, ${order.shipping.region} ${order.shipping.postalCode}`,
    order.shipping.country,
    order.shipping.email,
    order.shipping.phone,
  ].filter((line) => line.trim().length > 0);

  return [
    'TESTAIDEMO',
    'Mock invoice — not a tax document',
    '',
    `Order ID: ${order.id}`,
    `Date: ${order.createdAt}`,
    `Customer: ${order.username}`,
    `Status: ${order.status}`,
    '',
    'Ship to:',
    ...shippingLines,
    '',
    'Items:',
    ...itemLines,
    '',
    `Subtotal: ${order.totals.subtotal.amount}`,
    `Discount: ${order.totals.discount.amount}`,
    `Promo: ${order.promoCode ?? 'none'}`,
    `Shipping: ${order.totals.shipping.amount}`,
    `Tax: ${order.totals.tax.amount}`,
    `Total: ${order.totals.total.amount}`,
    '',
    `Payment: ${order.payment.brand} **** ${order.payment.last4}`,
    '',
    'Thank you for practicing with TestAIdemo.',
    '',
  ].join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function orderIdIsValid(value: string): boolean {
  return /^ORD-[A-Z0-9]+$/.test(value);
}

export function parseOrder(value: unknown): Order | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || !orderIdIsValid(value.id)) return null;
  if (typeof value.createdAt !== 'string' || typeof value.username !== 'string') return null;
  if (!Array.isArray(value.items) || value.items.length === 0) return null;
  if (!isRecord(value.totals) || !isRecord(value.shipping) || !isRecord(value.payment)) return null;
  return value as Order;
}
