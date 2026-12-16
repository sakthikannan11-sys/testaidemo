'use client';

import { useState } from 'react';
import Link from 'next/link';
import { buttonSecondary, cardClass } from '@/lib/classes';
import { formatCurrency } from '@/lib/format';
import { usePageTitle } from '@/lib/use-page-title';
import { useAppState } from '@/context/AppState';

export default function WishlistPage() {
  usePageTitle('Wishlist');
  const { wishlist, moveWishlist, reorderWishlist, toggleWishlist } = useAppState();
  const [dragOver, setDragOver] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold">Wishlist</h1>
      <p className="text-sm text-zinc-600">Drag a row onto another row to reorder, or use Move up and Move down.</p>
      {wishlist.length === 0 ? (
        <div data-testid="wishlist-empty" className={`${cardClass} p-6`}>
          <p>Your wishlist is empty.</p>
          <Link href="/catalog" className={`${buttonSecondary} mt-4`}>Browse the catalog</Link>
        </div>
      ) : (
        <ul data-testid="wishlist-list" className="space-y-3">
          {wishlist.map((product, index) => (
            <li
              key={product.slug}
              draggable
              data-testid={`wishlist-item-${product.slug}`}
              data-drag-over={dragOver === product.slug ? 'true' : 'false'}
              className={`${cardClass} flex flex-wrap items-center gap-3 p-4 ${dragOver === product.slug ? 'ring-2 ring-indigo-500' : ''}`}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', product.slug);
                event.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(product.slug);
              }}
              onDragLeave={() => setDragOver((current) => (current === product.slug ? null : current))}
              onDrop={(event) => {
                event.preventDefault();
                const source = event.dataTransfer.getData('text/plain');
                setDragOver(null);
                if (source) reorderWishlist(source, product.slug);
              }}
            >
              <span data-testid={`wishlist-position-${product.slug}`} className="font-mono text-sm text-zinc-500">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${product.slug}`} className="font-semibold">{product.title}</Link>
                <p className="text-sm text-zinc-600">{formatCurrency(product.priceCents)}</p>
              </div>
              <button type="button" data-testid={`wishlist-up-${product.slug}`} className={buttonSecondary} disabled={index === 0} onClick={() => moveWishlist(product.slug, -1)}>
                Move up
              </button>
              <button type="button" data-testid={`wishlist-down-${product.slug}`} className={buttonSecondary} disabled={index === wishlist.length - 1} onClick={() => moveWishlist(product.slug, 1)}>
                Move down
              </button>
              <button type="button" data-testid={`wishlist-remove-${product.slug}`} className={buttonSecondary} onClick={() => toggleWishlist(product)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
