'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { ProductImage } from '@/components/ProductImage';
import { Banner } from '@/components/Fields';
import { buttonPrimary, cardClass, inputClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { categoryLabel, formatCurrency, stockLabel } from '@/lib/format';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import { useAppState } from '@/context/AppState';
import { useOverlays } from '@/context/Overlays';
import type { Product } from '@/lib/types';

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { fetchJson } = useApi();
  const { domId } = useQA();
  const { addToCart } = useAppState();
  const { notify } = useOverlays();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  usePageTitle(product?.title ?? 'Product');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setMissing(false);
    fetchJson<{ product: Product; related: Product[] }>(`/api/products/${slug}`, { signal: controller.signal, auth: false })
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related);
        setLoading(false);
      })
      .catch((caught) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiError && caught.status === 404) {
          setMissing(true);
          setLoading(false);
          return;
        }
        setError(caught instanceof ApiError ? caught.message : 'This product could not be loaded.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [slug, fetchJson, retry]);

  if (loading) return <p data-testid="product-loading">Loading product…</p>;
  if (missing) {
    return (
      <div data-testid="product-not-found" className="space-y-4">
        <h1 className="text-3xl font-semibold">Product not found</h1>
        <Link href="/catalog" className="text-sm font-semibold text-indigo-700">Back to catalog</Link>
      </div>
    );
  }
  if (error || !product) {
    return (
      <Banner testId="product-error" tone="error">
        {error}
        <button type="button" data-testid="product-retry" className="ml-3 font-semibold underline" onClick={() => setRetry((value) => value + 1)}>
          Retry
        </button>
      </Banner>
    );
  }

  return (
    <div className="space-y-12">
      <article data-testid="product-detail" className={`${cardClass} grid gap-8 p-5 md:grid-cols-2`}>
        <ProductImage product={product} frameClass="h-80" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{categoryLabel(product.category)}</p>
          <h1 data-testid="product-detail-title" className="mt-2 text-3xl font-semibold">{product.title}</h1>
          <p data-testid="product-detail-sku" className="mt-2 font-mono text-sm text-zinc-500">{product.sku}</p>
          <p data-testid="product-detail-price" className="mt-4 text-2xl font-semibold">{formatCurrency(product.priceCents)}</p>
          <p data-testid="product-detail-rating" className="mt-2 text-sm text-zinc-600">{product.rating} · {product.reviewCount} reviews</p>
          <p data-testid="product-detail-stock" data-stock={product.stock} className="mt-1 text-sm text-zinc-600">{stockLabel(product.stock)}</p>
          <p data-testid="product-detail-description" className="mt-4 text-zinc-700">{product.description}</p>
          <div className="mt-6 flex items-end gap-3">
            <div>
              <label htmlFor={domId(`product-qty-${product.slug}`)} className="mb-1.5 block text-sm font-medium">Quantity</label>
              <input
                id={domId(`product-qty-${product.slug}`)}
                data-testid={`product-qty-${product.slug}`}
                type="number"
                min={1}
                max={Math.max(product.stock, 1)}
                value={quantity}
                disabled={product.stock <= 0}
                className={`${inputClass} w-24`}
                onChange={(event) => setQuantity(Math.max(1, Math.floor(Number(event.target.value) || 1)))}
              />
            </div>
            <button
              type="button"
              data-testid={`add-to-cart-btn-${product.slug}`}
              className={buttonPrimary}
              disabled={product.stock <= 0}
              onClick={() => {
                const result = addToCart(product, quantity);
                if (!result.ok) {
                  setStockError(result.error);
                  notify(result.error, 'error');
                  return;
                }
                setStockError(null);
                notify(`Added ${product.title} to cart`);
              }}
            >
              {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
            </button>
          </div>
          {stockError ? <p role="alert" data-testid="product-stock-error" className="mt-3 text-sm text-red-700">{stockError}</p> : null}
        </div>
      </article>
      {related.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Related products</h2>
          <div data-testid="related-grid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <ProductCard key={item.slug} product={item} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
