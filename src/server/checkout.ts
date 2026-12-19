import { getLiveProduct } from '@/server/stock';
import { calculateTotals, normalizePromo, promoError } from '@/lib/pricing';
import type { Order, PaymentDetails, ShippingAddress } from '@/lib/types';
import { cardBrand, digitsOnly, normalizeShipping, validatePayment, validateShipping } from '@/lib/validate';
import { isRecord } from '@/server/http';

export function createOrderId(): string {
  const time = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `ORD-${time}${suffix}`;
}

type Failure = {
  ok: false;
  status: number;
  body: Record<string, unknown>;
};

function fail(status: number, error: string, code: string, extra?: Record<string, unknown>): Failure {
  return { ok: false, status, body: { error, code, ...extra } };
}

export function buildOrder(payload: unknown, username: string): { ok: true; order: Order } | Failure {
  if (!isRecord(payload) || !Array.isArray(payload.items) || payload.items.length === 0) {
    return fail(400, 'Your cart is empty.', 'EMPTY_CART');
  }

  const quantities = new Map<string, number>();
  for (const item of payload.items) {
    if (!isRecord(item) || typeof item.slug !== 'string' || typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return fail(400, 'Each item quantity must be a whole number of at least 1.', 'INVALID_QUANTITY');
    }
    if (!getLiveProduct(item.slug)) return fail(400, `Unknown product: ${item.slug}`, 'UNKNOWN_PRODUCT');
    quantities.set(item.slug, (quantities.get(item.slug) ?? 0) + item.quantity);
  }

  const promoCode = normalizePromo(typeof payload.promoCode === 'string' ? payload.promoCode : '');
  const promoMessage = promoError(promoCode);
  const shippingInput = isRecord(payload.shipping) ? (payload.shipping as Partial<ShippingAddress>) : {};
  const paymentInput = isRecord(payload.payment) ? (payload.payment as Partial<PaymentDetails>) : {};
  const fieldErrors: Record<string, string> = {
    ...validateShipping(shippingInput),
    ...validatePayment(paymentInput),
  };
  if (promoMessage) fieldErrors.promoCode = promoMessage;

  if (Object.keys(fieldErrors).length > 0) {
    const declinedOnly = Object.keys(fieldErrors).length === 1 && fieldErrors.cardNumber === 'Your card was declined.';
    if (declinedOnly) {
      return fail(402, 'Your card was declined.', 'CARD_DECLINED', { fields: fieldErrors, field: 'cardNumber' });
    }
    return fail(400, 'Please correct the highlighted fields.', 'VALIDATION_ERROR', { fields: fieldErrors });
  }

  const lines = [...quantities.entries()].map(([slug, quantity]) => ({
    product: getLiveProduct(slug)!,
    quantity,
  }));

  for (const line of lines) {
    if (line.quantity > line.product.stock) {
      return fail(409, `Not enough stock for ${line.product.title}.`, 'INSUFFICIENT_STOCK', { slug: line.product.slug });
    }
  }

  const cardNumber = digitsOnly(String(paymentInput.cardNumber ?? ''));
  const order: Order = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    username,
    items: lines.map((line) => ({
      slug: line.product.slug,
      title: line.product.title,
      sku: line.product.sku,
      unitPriceCents: line.product.priceCents,
      quantity: line.quantity,
    })),
    totals: calculateTotals(
      lines.map((line) => ({ unitPriceCents: line.product.priceCents, quantity: line.quantity })),
      promoCode || null,
    ),
    promoCode: promoCode || null,
    shipping: normalizeShipping(shippingInput),
    payment: {
      brand: cardBrand(cardNumber),
      last4: cardNumber.slice(-4),
      cardName: String(paymentInput.cardName ?? '').trim(),
    },
    status: 'confirmed',
  };

  return { ok: true, order };
}
