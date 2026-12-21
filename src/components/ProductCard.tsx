'use client';

import Link from 'next/link';
import { useQA } from '@/context/QAContext';
import { useAppState } from '@/context/AppState';
import { useOverlays } from '@/context/Overlays';
import { buttonPrimary, buttonSecondary, cardClass } from '@/lib/classes';
import { categoryLabel, formatCurrency, stockLabel } from '@/lib/format';
import type { Category, Product } from '@/lib/types';

const CATEGORY_COLOR: Record<Category, string> = {
  electronics: 'text-sky-700',
  apparel: 'text-rose-700',
  books: 'text-amber-700',
  'home-goods': 'text-emerald-700',
  sports: 'text-violet-700',
};
import { ProductImage } from '@/components/ProductImage';

export function ProductCard({ product }: { product: Product }) {
  const { domId } = useQA();
  const { cart, wishlist, addToCart, toggleWishlist } = useAppState();
  const { notify } = useOverlays();
  const inCart = cart.find((item) => item.slug === product.slug)?.quantity ?? 0;
  const remaining = product.stock - inCart;
  const saved = wishlist.some((item) => item.slug === product.slug);
  const buttonLabel = product.stock <= 0 ? 'Out of stock' : remaining <= 0 ? 'Max in cart' : 'Add to cart';

  return (
    <article
      id={domId(`product-card-${product.slug}`)}
      data-testid={`product-card-${product.slug}`}
      data-category={product.category}
      data-availability={product.availability}
      className={`${cardClass} flex h-full flex-col overflow-hidden`}
    >
      <Link href={`/products/${product.slug}`} data-testid={`product-link-${product.slug}`} className="block">
        <ProductImage product={product} />
        <div className="px-4 pt-4">
          <h3 data-testid={`product-title-${product.slug}`} className="text-base font-semibold text-zinc-950">
            {product.title}
          </h3>
        </div>
      </Link>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-2">
        <p data-testid={`product-category-${product.slug}`} className={`text-xs font-semibold uppercase tracking-wide ${CATEGORY_COLOR[product.category]}`}>
          {categoryLabel(product.category)}
        </p>
        <p
          data-testid={`product-price-${product.slug}`}
          className="mt-2 text-lg font-semibold text-zinc-950"
        >
          {formatCurrency(product.priceCents)}
        </p>
        <p
          data-testid={`product-rating-${product.slug}`}
          aria-label={`${product.rating} out of 5 stars, ${product.reviewCount} reviews`}
          className="mt-1 text-sm text-zinc-600"
        >
          {product.rating} · {product.reviewCount} reviews
        </p>
        <p data-testid={`product-stock-${product.slug}`} data-stock={product.stock} className="mt-1 text-sm text-zinc-600">
          {stockLabel(product.stock)}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            id={domId(`wishlist-toggle-${product.slug}`)}
            data-testid={`wishlist-toggle-${product.slug}`}
            aria-pressed={saved}
            className={buttonSecondary}
            onClick={() => {
              const added = toggleWishlist(product);
              notify(added ? `Saved ${product.title} to wishlist` : `Removed ${product.title} from wishlist`);
            }}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            id={domId(`add-to-cart-btn-${product.slug}`)}
            data-testid={`add-to-cart-btn-${product.slug}`}
            className={buttonPrimary}
            disabled={remaining <= 0}
            onClick={() => {
              const result = addToCart(product, 1);
              notify(result.ok ? `Added ${product.title} to cart` : result.error, result.ok ? 'success' : 'error');
            }}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
