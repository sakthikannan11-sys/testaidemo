'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api-client';
import { buttonPrimary, buttonSecondary, inputClass } from '@/lib/classes';
import { formatCurrency } from '@/lib/format';
import { calculateTotals } from '@/lib/pricing';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import { useAppState } from '@/context/AppState';

export function CartPanel({ showViewCart = false }: { showViewCart?: boolean }) {
  const { domId } = useQA();
  const { cart, promoCode, setQuantity, removeFromCart, setPromoCode } = useAppState();
  const { fetchJson } = useApi();
  const [code, setCode] = useState(promoCode ?? '');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [qtyErrors, setQtyErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setCode(promoCode ?? '');
  }, [promoCode]);

  const totals = calculateTotals(
    cart.map((item) => ({ unitPriceCents: item.product.priceCents, quantity: item.quantity })),
    promoCode,
  );

  async function applyPromo(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) {
      setError('Enter a promo code.');
      return;
    }
    setPending(true);
    setError(null);
    try {
      await fetchJson('/api/promo/validate', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ code, subtotalCents: totals.subtotal.cents }),
      });
      setPromoCode(code.trim().toUpperCase());
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Promo code could not be applied.');
    } finally {
      setPending(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div data-testid="cart-empty" className="space-y-4">
        <p className="text-sm text-zinc-600">Your cart is empty.</p>
        <Link href="/catalog" data-testid="continue-shopping" className={buttonPrimary}>
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="space-y-4">
        {cart.map((item) => (
          <li
            key={item.slug}
            data-testid={`cart-item-${item.slug}`}
            className="flex gap-3 border-b border-zinc-200 pb-4"
          >
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.slug}`} className="font-semibold text-zinc-950">
                {item.product.title}
              </Link>
              <p data-testid={`cart-line-total-${item.slug}`} className="mt-1 text-sm text-zinc-600">
                {formatCurrency(item.product.priceCents * item.quantity)}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <label htmlFor={domId(`cart-qty-${item.slug}`)} className="text-sm text-zinc-700">
                  Qty
                </label>
                <input
                  id={domId(`cart-qty-${item.slug}`)}
                  data-testid={`cart-qty-${item.slug}`}
                  type="number"
                  min={1}
                  max={item.product.stock}
                  value={item.quantity}
                  className={`${inputClass} w-20`}
                  onChange={(event) => {
                    if (event.target.value === '') return;
                    const parsed = Math.floor(Number(event.target.value));
                    if (!Number.isFinite(parsed)) return;
                    if (parsed > item.product.stock) {
                      setQtyErrors((current) => ({ ...current, [item.slug]: `Only ${item.product.stock} in stock.` }));
                      setQuantity(item.slug, item.product.stock);
                      return;
                    }
                    setQtyErrors((current) => ({ ...current, [item.slug]: '' }));
                    setQuantity(item.slug, Math.max(1, parsed));
                  }}
                />
                <button
                  type="button"
                  id={domId(`cart-remove-${item.slug}`)}
                  data-testid={`cart-remove-${item.slug}`}
                  className="text-sm font-semibold text-red-700"
                  onClick={() => removeFromCart(item.slug)}
                >
                  Remove
                </button>
              </div>
              {qtyErrors[item.slug] ? (
                <p role="alert" data-testid={`cart-qty-error-${item.slug}`} className="mt-1 text-sm text-red-700">
                  {qtyErrors[item.slug]}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={applyPromo} className="space-y-2" noValidate>
        <label htmlFor={domId('promo-code-input')} className="text-sm font-medium text-zinc-800">
          Promo code
        </label>
        <div className="flex gap-2">
          <input
            id={domId('promo-code-input')}
            data-testid="promo-code-input"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className={inputClass}
            autoComplete="off"
            placeholder="SAVE10"
          />
          <button
            type="submit"
            id={domId('promo-apply-btn')}
            data-testid="promo-apply-btn"
            className={buttonSecondary}
            disabled={pending}
          >
            {pending ? 'Applying…' : 'Apply'}
          </button>
        </div>
        {error ? (
          <p role="alert" data-testid="promo-error" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
        {promoCode ? (
          <div className="flex items-center gap-3">
            <p data-testid="promo-success" className="text-sm text-emerald-800">
              {promoCode} applied — 10% off
            </p>
            <button
              type="button"
              data-testid="promo-remove-btn"
              className="text-sm font-semibold text-zinc-700 underline"
              onClick={() => setPromoCode(null)}
            >
              Remove
            </button>
          </div>
        ) : null}
      </form>

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd data-testid="cart-subtotal">{formatCurrency(totals.subtotal.cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Discount</dt>
          <dd data-testid="cart-discount">{formatCurrency(totals.discount.cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Shipping</dt>
          <dd data-testid="cart-shipping">{formatCurrency(totals.shipping.cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Tax</dt>
          <dd data-testid="cart-tax">{formatCurrency(totals.tax.cents)}</dd>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <dt>Total</dt>
          <dd data-testid="cart-total">{formatCurrency(totals.total.cents)}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2">
        <Link href="/checkout" data-testid="checkout-link" className={buttonPrimary}>
          Checkout
        </Link>
        {showViewCart ? (
          <Link href="/cart" data-testid="view-cart-link" className={`${buttonSecondary} text-center`}>
            View cart page
          </Link>
        ) : (
          <Link href="/catalog" data-testid="continue-shopping" className={`${buttonSecondary} text-center`}>
            Continue shopping
          </Link>
        )}
      </div>
    </div>
  );
}
