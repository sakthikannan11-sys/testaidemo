'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { PromoFrame } from '@/components/PromoFrame';
import { Banner } from '@/components/Fields';
import { buttonSecondary } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import type { Product } from '@/lib/types';

export default function HomePage() {
  usePageTitle('Your Playground for Automated Testing');
  const { fetchJson } = useApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchJson<{ products: Product[] }>('/api/products?limit=4', { signal: controller.signal, auth: false })
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch((caught) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof ApiError ? caught.message : 'Featured products could not be loaded.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [fetchJson]);

  return (
    <div className="space-y-16">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-amber-400 px-6 py-12 text-white shadow-lg sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-100">TestAIdemo</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Your Playground for Automated Testing
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-indigo-50">
          A realistic e-commerce environment designed specifically for practicing automated testing. Execute end-to-end flows—from product discovery to checkout—in a captcha-free environment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/catalog" data-testid="hero-browse" className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-sm transition hover:bg-amber-200">Browse the catalog</Link>
          <Link href="/guide" data-testid="hero-guide" className={buttonSecondary}>Open the test guide</Link>
          <Link href="/login" data-testid="hero-login" className={buttonSecondary}>Use a test persona</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article data-testid="feature-deterministic" className="rounded-2xl border border-sky-200 bg-sky-100 p-5 text-sky-950 shadow-sm">
          <h2 className="text-lg font-semibold">Deterministic by default</h2>
          <p className="mt-2 text-sm text-sky-900">Stable data-testid hooks, known promo codes, and a reset button between runs.</p>
        </article>
        <article data-testid="feature-flows" className="rounded-2xl border border-emerald-200 bg-emerald-100 p-5 text-emerald-950 shadow-sm">
          <h2 className="text-lg font-semibold">Full shopping flow</h2>
          <p className="mt-2 text-sm text-emerald-900">Search, cart, multi-step checkout, order history, and downloadable mock invoices.</p>
        </article>
        <article data-testid="feature-chaos" className="rounded-2xl border border-rose-200 bg-rose-100 p-5 text-rose-950 shadow-sm">
          <h2 className="text-lg font-semibold">Chaos when you ask for it</h2>
          <p className="mt-2 text-sm text-rose-900">Latency, random 500s, dynamic IDs, a shadow DOM form, and an iframe promo.</p>
        </article>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">Featured products</h2>
          <Link href="/catalog" className="text-sm font-semibold text-indigo-700">View all</Link>
        </div>
        {loading ? <p data-testid="featured-loading">Loading featured products…</p> : null}
        {error ? <Banner testId="featured-error" tone="error">{error}</Banner> : null}
        {!loading && !error ? (
          <div data-testid="featured-grid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        ) : null}
      </section>

      <PromoFrame />
    </div>
  );
}
