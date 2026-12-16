import { EXPIRED_PROMO, FREE_SHIPPING_CENTS, SAVE_PROMO, SHIPPING_CENTS, TAX_RATE } from '@/lib/constants';
import { toMoney } from '@/lib/format';
import type { Totals } from '@/lib/types';

export function normalizePromo(code: string | null | undefined): string {
  return (code ?? '').trim().toUpperCase();
}

export function promoError(code: string): string | null {
  if (!code) return null;
  if (code === SAVE_PROMO) return null;
  if (code === EXPIRED_PROMO) return 'Promo code EXPIRED is no longer valid.';
  return `Promo code ${code} is not recognized.`;
}

export function calculateTotals(unitPricesCents: { unitPriceCents: number; quantity: number }[], promoCode: string | null): Totals {
  const subtotalCents = unitPricesCents.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const normalized = normalizePromo(promoCode);
  const discountCents = normalized === SAVE_PROMO ? Math.round(subtotalCents * 0.1) : 0;
  const shippingCents = subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
  const taxable = subtotalCents - discountCents + shippingCents;
  const taxCents = Math.round(taxable * TAX_RATE);
  const totalCents = taxable + taxCents;

  return {
    subtotal: toMoney(subtotalCents),
    discount: toMoney(discountCents),
    shipping: toMoney(shippingCents),
    tax: toMoney(taxCents),
    total: toMoney(totalCents),
  };
}
