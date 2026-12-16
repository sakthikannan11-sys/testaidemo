'use client';

import { useAppState } from '@/context/AppState';
import type { Product } from '@/lib/types';

export function ProductImage({ product, frameClass = 'h-44' }: { product: Product; frameClass?: string }) {
  const { session } = useAppState();
  const broken = session?.username === 'problem_user';

  if (broken) {
    return (
      // Native img is intentional: problem_user must render a broken image for visual checks.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/images/broken/${product.slug}.png`}
        alt={product.title}
        width={640}
        height={360}
        data-testid={`product-image-${product.slug}`}
        className={`${frameClass} w-full bg-zinc-100 object-cover`}
      />
    );
  }

  return (
    <div
      data-testid={`product-image-${product.slug}`}
      role="img"
      aria-label={product.title}
      className={`relative ${frameClass} w-full overflow-hidden`}
      style={{ backgroundColor: product.accent }}
    >
      <svg viewBox="0 0 320 176" className="h-full w-full" aria-hidden="true">
        <circle cx="262" cy="34" r="46" fill="white" opacity="0.18" />
        <rect x="28" y="46" width="128" height="78" rx="14" fill="white" opacity="0.92" />
        <rect x="176" y="78" width="112" height="12" rx="6" fill="white" opacity="0.75" />
        <rect x="176" y="100" width="76" height="12" rx="6" fill="white" opacity="0.45" />
      </svg>
    </div>
  );
}
