'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RequireAuth } from '@/components/RequireAuth';
import { Banner, SelectField, TextField } from '@/components/Fields';
import { buttonPrimary, buttonSecondary, cardClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { formatCurrency } from '@/lib/format';
import { calculateTotals } from '@/lib/pricing';
import { downloadInvoice } from '@/lib/download-invoice';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { COUNTRIES, SAMPLE_PAYMENT, SAMPLE_SHIPPING, validatePayment, validateShipping } from '@/lib/validate';
import { useAppState } from '@/context/AppState';
import type { Order, PaymentDetails, ShippingAddress } from '@/lib/types';

type Step = 'shipping' | 'payment' | 'review' | 'done';

const EMPTY_SHIPPING: ShippingAddress = {
  fullName: '',
  email: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  region: '',
  postalCode: '',
  country: '',
};

const EMPTY_PAYMENT: PaymentDetails = { cardName: '', cardNumber: '', expiry: '', cvv: '' };

const STEP_LABEL: Record<Step, string> = {
  shipping: 'Shipping',
  payment: 'Payment',
  review: 'Review',
  done: 'Confirmation',
};

function CheckoutWizard() {
  usePageTitle('Checkout');
  const { cart, promoCode, saveOrder } = useAppState();
  const { fetchJson, requestQa } = useApi();
  const [step, setStep] = useState<Step>('shipping');
  const [shipping, setShipping] = useState<ShippingAddress>(EMPTY_SHIPPING);
  const [payment, setPayment] = useState<PaymentDetails>(EMPTY_PAYMENT);
  const [shippingErrors, setShippingErrors] = useState<Record<string, string>>({});
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  const totals = calculateTotals(
    cart.map((item) => ({ unitPriceCents: item.product.priceCents, quantity: item.quantity })),
    promoCode,
  );
  const stepKey = step === 'done' ? 'confirmation' : step;

  if (cart.length === 0 && step !== 'done') {
    return (
      <div data-testid="checkout-empty" className="space-y-4">
        <h1 className="text-3xl font-semibold">Your cart is empty</h1>
        <Link href="/catalog" data-testid="continue-shopping" className={buttonPrimary}>Browse the catalog</Link>
      </div>
    );
  }

  function continueStep() {
    setBanner(null);
    if (step === 'shipping') {
      const errors = validateShipping(shipping);
      setShippingErrors(errors);
      if (Object.keys(errors).length > 0) return;
      setStep('payment');
      return;
    }
    if (step === 'payment') {
      const errors = validatePayment(payment);
      setPaymentErrors(errors);
      if (Object.keys(errors).length > 0) return;
      setStep('review');
    }
  }

  async function placeOrder() {
    setPending(true);
    setBanner(null);
    try {
      const result = await fetchJson<{ order: Order }>('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ slug: item.slug, quantity: item.quantity })),
          promoCode,
          shipping,
          payment,
        }),
      });
      saveOrder(result.order);
      setOrder(result.order);
      setStep('done');
    } catch (caught) {
      if (caught instanceof ApiError) {
        setBanner(caught.message);
        const fields = caught.fields ?? {};
        const shippingFields = ['fullName', 'email', 'phone', 'line1', 'line2', 'city', 'region', 'postalCode', 'country'];
        const paymentFields = ['cardName', 'cardNumber', 'expiry', 'cvv'];
        const nextShipping = Object.fromEntries(Object.entries(fields).filter(([key]) => shippingFields.includes(key)));
        const nextPayment = Object.fromEntries(Object.entries(fields).filter(([key]) => paymentFields.includes(key)));
        if (Object.keys(nextShipping).length > 0) {
          setShippingErrors(nextShipping);
          setStep('shipping');
        } else if (Object.keys(nextPayment).length > 0) {
          setPaymentErrors(nextPayment);
          setStep('payment');
        }
      } else {
        setBanner('Checkout failed.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold">Checkout</h1>
      <ol data-testid="checkout-steps" className="grid grid-cols-4 gap-2 text-sm">
        {(['shipping', 'payment', 'review', 'done'] as Step[]).map((item) => (
          <li
            key={item}
            data-testid={item === 'done' ? 'checkout-step-confirmation' : `checkout-step-${item}`}
            data-current={step === item ? 'true' : 'false'}
            aria-current={step === item ? 'step' : undefined}
            className={`rounded-lg border px-2 py-2 text-center ${step === item ? 'border-indigo-600 bg-indigo-50 font-semibold text-indigo-900' : 'border-zinc-200 text-zinc-600'}`}
          >
            {STEP_LABEL[item]}
          </li>
        ))}
      </ol>
      <p data-testid="checkout-progress" data-step={stepKey} className="sr-only">
        <span data-testid="checkout-step-label">{STEP_LABEL[step]}</span>
      </p>
      {banner ? <Banner testId="checkout-error-banner" tone="error">{banner}</Banner> : null}

      {step === 'shipping' ? (
        <form className={`${cardClass} space-y-4 p-5`} noValidate onSubmit={(event) => { event.preventDefault(); continueStep(); }}>
          <h2 className="text-xl font-semibold">Shipping address</h2>
          <TextField testId="shipping-full-name" label="Full name" required autoComplete="name" value={shipping.fullName} error={shippingErrors.fullName} onChange={(event) => setShipping({ ...shipping, fullName: event.target.value })} />
          <TextField testId="shipping-email" label="Email" required autoComplete="email" value={shipping.email} error={shippingErrors.email} onChange={(event) => setShipping({ ...shipping, email: event.target.value })} />
          <TextField testId="shipping-phone" label="Phone" required autoComplete="tel" value={shipping.phone} error={shippingErrors.phone} onChange={(event) => setShipping({ ...shipping, phone: event.target.value })} />
          <TextField testId="shipping-line1" label="Address line 1" required autoComplete="address-line1" value={shipping.line1} error={shippingErrors.line1} onChange={(event) => setShipping({ ...shipping, line1: event.target.value })} />
          <TextField testId="shipping-line2" label="Address line 2" autoComplete="address-line2" value={shipping.line2} error={shippingErrors.line2} onChange={(event) => setShipping({ ...shipping, line2: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField testId="shipping-city" label="City" required autoComplete="address-level2" value={shipping.city} error={shippingErrors.city} onChange={(event) => setShipping({ ...shipping, city: event.target.value })} />
            <TextField testId="shipping-region" label="State or region" required autoComplete="address-level1" value={shipping.region} error={shippingErrors.region} onChange={(event) => setShipping({ ...shipping, region: event.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField testId="shipping-postal-code" label="Postal code" required autoComplete="postal-code" value={shipping.postalCode} error={shippingErrors.postalCode} onChange={(event) => setShipping({ ...shipping, postalCode: event.target.value })} />
            <SelectField testId="shipping-country" label="Country" required autoComplete="country" value={shipping.country} error={shippingErrors.country} onChange={(event) => setShipping({ ...shipping, country: event.target.value })}>
              <option value="">Select a country</option>
              {COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.label}</option>)}
            </SelectField>
          </div>
          <aside data-testid="checkout-sample-data" className="rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700">
            <p className="font-semibold text-zinc-950">Sample data that passes validation</p>
            <p className="mt-2">{SAMPLE_SHIPPING.fullName} · {SAMPLE_SHIPPING.email} · {SAMPLE_SHIPPING.phone}</p>
            <p>{SAMPLE_SHIPPING.line1}, {SAMPLE_SHIPPING.line2}, {SAMPLE_SHIPPING.city}, {SAMPLE_SHIPPING.region} {SAMPLE_SHIPPING.postalCode}, {SAMPLE_SHIPPING.country}</p>
          </aside>
          <button type="submit" data-testid="checkout-continue" className={buttonPrimary}>Continue</button>
        </form>
      ) : null}

      {step === 'payment' ? (
        <form className={`${cardClass} space-y-4 p-5`} noValidate onSubmit={(event) => { event.preventDefault(); continueStep(); }}>
          <h2 className="text-xl font-semibold">Payment details</h2>
          <p data-testid="payment-test-hint" className="text-sm text-zinc-600">
            Success card {SAMPLE_PAYMENT.cardNumber}, expiry {SAMPLE_PAYMENT.expiry}, CVV {SAMPLE_PAYMENT.cvv}. Declined card 4000000000000002.
          </p>
          <TextField testId="payment-card-name" label="Name on card" required autoComplete="cc-name" value={payment.cardName} error={paymentErrors.cardName} onChange={(event) => setPayment({ ...payment, cardName: event.target.value })} />
          <TextField testId="payment-card-number" label="Card number" required autoComplete="cc-number" inputMode="numeric" value={payment.cardNumber} error={paymentErrors.cardNumber} onChange={(event) => setPayment({ ...payment, cardNumber: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField testId="payment-expiry" label="Expiry" required autoComplete="cc-exp" placeholder="MM/YY" value={payment.expiry} error={paymentErrors.expiry} onChange={(event) => setPayment({ ...payment, expiry: event.target.value })} />
            <TextField testId="payment-cvv" label="CVV" required autoComplete="cc-csc" inputMode="numeric" value={payment.cvv} error={paymentErrors.cvv} onChange={(event) => setPayment({ ...payment, cvv: event.target.value })} />
          </div>
          <div className="flex gap-3">
            <button type="button" data-testid="checkout-back" className={buttonSecondary} onClick={() => setStep('shipping')}>Back</button>
            <button type="submit" data-testid="checkout-continue" className={buttonPrimary}>Continue</button>
          </div>
        </form>
      ) : null}

      {step === 'review' ? (
        <section className={`${cardClass} space-y-4 p-5`}>
          <h2 className="text-xl font-semibold">Review order</h2>
          <p data-testid="review-full-name">{shipping.fullName}</p>
          <p data-testid="review-address">{shipping.line1}, {shipping.city}, {shipping.region} {shipping.postalCode}, {shipping.country}</p>
          <p data-testid="review-card">Card ending {payment.cardNumber.replace(/\D/g, '').slice(-4)}</p>
          <p data-testid="review-promo">Promo: {promoCode ?? 'none'}</p>
          <ul className="space-y-2 text-sm">
            {cart.map((item) => (
              <li key={item.slug} data-testid={`review-item-${item.slug}`} className="flex justify-between gap-4">
                <span>{item.quantity} × {item.product.title}</span>
                <span>{formatCurrency(item.product.priceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd data-testid="summary-subtotal">{formatCurrency(totals.subtotal.cents)}</dd></div>
            <div className="flex justify-between"><dt>Discount</dt><dd data-testid="summary-discount">{formatCurrency(totals.discount.cents)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd data-testid="summary-shipping">{formatCurrency(totals.shipping.cents)}</dd></div>
            <div className="flex justify-between"><dt>Tax</dt><dd data-testid="summary-tax">{formatCurrency(totals.tax.cents)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd data-testid="summary-total">{formatCurrency(totals.total.cents)}</dd></div>
          </dl>
          <div className="flex gap-3">
            <button type="button" data-testid="checkout-back" className={buttonSecondary} onClick={() => setStep('payment')}>Back</button>
            <button type="button" data-testid="place-order-btn" className={buttonPrimary} disabled={pending} onClick={() => void placeOrder()}>
              {pending ? 'Placing order…' : 'Place order'}
            </button>
          </div>
        </section>
      ) : null}

      {step === 'done' && order ? (
        <section data-testid="order-confirmation" className={`${cardClass} space-y-4 p-6`}>
          <h2 className="text-2xl font-semibold">Order confirmed</h2>
          <p>Order ID <strong data-testid="order-id">{order.id}</strong></p>
          <p data-testid="order-total">{formatCurrency(order.totals.total.cents)}</p>
          {invoiceError ? <Banner testId="invoice-error" tone="error">{invoiceError}</Banner> : null}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="download-invoice-btn"
              className={buttonPrimary}
              onClick={() => {
                setInvoiceError(null);
                downloadInvoice(order, requestQa()).catch((caught) => {
                  setInvoiceError(caught instanceof ApiError ? caught.message : 'Invoice download failed.');
                });
              }}
            >
              Download invoice
            </button>
            <Link href="/orders" data-testid="confirmation-orders-link" className={buttonSecondary}>View orders</Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutWizard />
    </RequireAuth>
  );
}
