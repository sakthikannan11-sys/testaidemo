'use client';

import { CartPanel } from '@/components/CartPanel';
import { usePageTitle } from '@/lib/use-page-title';

export default function CartPage() {
  usePageTitle('Cart');
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 id="cart-page-heading" data-testid="cart-page-title" tabIndex={-1} className="text-3xl font-semibold outline-none">
        Shopping cart
      </h1>
      <CartPanel />
    </div>
  );
}
