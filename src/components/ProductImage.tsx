'use client';

import Image from 'next/image';
import { useAppState } from '@/context/AppState';
import type { Product } from '@/lib/types';

const BOOK_COVERS = new Set([
  'testing-javascript',
  'playwright-in-practice',
  'design-systems-handbook',
  'api-testing-patterns',
]);

function productPhoto(slug: string) {
  return BOOK_COVERS.has(slug) ? `/images/books/${slug}.jpg` : `/images/${slug}.jpg`;
}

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
    <div className={`relative ${frameClass} w-full overflow-hidden bg-zinc-100`}>
      <Image
        src={productPhoto(product.slug)}
        alt={product.title}
        fill
        sizes="(min-width: 1280px) 320px, (min-width: 640px) 45vw, 100vw"
        data-testid={`product-image-${product.slug}`}
        className="object-cover"
      />
    </div>
  );
}
