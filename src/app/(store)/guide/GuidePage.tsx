'use client';

import { useState } from 'react';
import { Banner } from '@/components/Fields';
import { buttonSecondary, cardClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { DEMO_PASSWORD, EXPIRED_PROMO, SAVE_PROMO } from '@/lib/constants';
import { PERSONAS } from '@/lib/personas';
import { DECLINED_CARD, SAMPLE_PAYMENT, SAMPLE_SHIPPING, SUCCESS_CARD } from '@/lib/validate';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';

export default function GuidePage() {
  usePageTitle('Test guide');
  const { fetchJson } = useApi();
  const [health, setHealth] = useState('Not checked');
  const [healthError, setHealthError] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">Test guide</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Credentials, promo codes, and the selector contract. The README has the full data-testid cheat sheet.
        </p>
      </div>

      <section className={`${cardClass} space-y-3 p-5`}>
        <h2 className="text-xl font-semibold">Personas</h2>
        <p data-testid="guide-password">Shared password: {DEMO_PASSWORD}</p>
        <ul className="space-y-2 text-sm">
          {PERSONAS.map((persona) => (
            <li key={persona.username} data-testid={`guide-persona-${persona.username}`}>
              <span className="font-mono font-semibold">{persona.username}</span> — {persona.summary}
            </li>
          ))}
        </ul>
      </section>

      <section className={`${cardClass} space-y-2 p-5 text-sm`}>
        <h2 className="text-xl font-semibold">Promo codes and cards</h2>
        <p data-testid="guide-promo-save">{SAVE_PROMO} takes 10% off the subtotal.</p>
        <p data-testid="guide-promo-expired">{EXPIRED_PROMO} is rejected.</p>
        <p data-testid="guide-card-success">Success card {SUCCESS_CARD}, expiry {SAMPLE_PAYMENT.expiry}, CVV {SAMPLE_PAYMENT.cvv}.</p>
        <p data-testid="guide-card-declined">Declined card {DECLINED_CARD}.</p>
        <p data-testid="guide-sample-address">
          {SAMPLE_SHIPPING.fullName}, {SAMPLE_SHIPPING.line1}, {SAMPLE_SHIPPING.city} {SAMPLE_SHIPPING.region} {SAMPLE_SHIPPING.postalCode}
        </p>
      </section>

      <section className={`${cardClass} space-y-3 p-5 text-sm`}>
        <h2 className="text-xl font-semibold">Selector contract</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Prefer <span className="font-mono">data-testid</span>. Dynamic ID mode changes the <span className="font-mono">id</span> attribute only.</li>
          <li>When dynamic IDs are off, <span className="font-mono">id</span> matches <span className="font-mono">data-testid</span>. When on, the id is <span className="font-mono">{'{testid}__{seed}'}</span>.</li>
          <li>Wait until <span className="font-mono">document.body.dataset.appReady === &quot;true&quot;</span> before reading the cart or persona.</li>
          <li>Product controls use the slug, for example <span className="font-mono">add-to-cart-btn-wireless-headphones</span>.</li>
          <li>Invalid fields expose <span className="font-mono">{'{testid}-error'}</span>.</li>
          <li>The newsletter form is inside the shadow host <span className="font-mono">shadow-host</span>. The promo lives in the <span className="font-mono">promo-iframe</span>.</li>
        </ul>
      </section>

      <section className={`${cardClass} space-y-3 p-5`}>
        <h2 className="text-xl font-semibold">API health</h2>
        <p data-testid="health-status">{health}</p>
        {healthError ? <Banner testId="health-error" tone="error">{healthError}</Banner> : null}
        <button
          type="button"
          data-testid="health-refresh"
          className={buttonSecondary}
          onClick={() => {
            setHealthError(null);
            fetchJson<{ status: string }>('/api/health', { auth: false })
              .then((data) => setHealth(data.status))
              .catch((caught) => setHealthError(caught instanceof ApiError ? caught.message : 'Health check failed.'));
          }}
        >
          Check API health
        </button>
      </section>
    </div>
  );
}
