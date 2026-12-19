import { PRODUCT_SEEDS, toPublicProduct } from '@/lib/products';
import type { Product } from '@/lib/types';

const MAX_STOCK = 100_000;

type StockGlobal = typeof globalThis & { __testaidemoStock?: Map<string, number> };

function counts(): Map<string, number> {
  const store = globalThis as StockGlobal;
  if (!store.__testaidemoStock) {
    store.__testaidemoStock = new Map(PRODUCT_SEEDS.map((seed) => [seed.slug, seed.stock]));
  }
  return store.__testaidemoStock;
}

export function listProducts(): Product[] {
  const stock = counts();
  return PRODUCT_SEEDS.map((seed) => toPublicProduct({ ...seed, stock: stock.get(seed.slug) ?? seed.stock }));
}

export function getLiveProduct(slug: string): Product | undefined {
  return listProducts().find((product) => product.slug === slug);
}

export function adjustStock(
  slug: string,
  delta: number,
):
  | { ok: true; product: Product; previous: number }
  | { ok: false; status: number; error: string; code: string } {
  const seed = PRODUCT_SEEDS.find((product) => product.slug === slug);
  if (!seed) return { ok: false, status: 404, error: 'Product not found.', code: 'NOT_FOUND' };
  if (!Number.isInteger(delta) || delta === 0) {
    return { ok: false, status: 400, error: 'Stock change must be a whole number other than zero.', code: 'INVALID_DELTA' };
  }

  const stock = counts();
  const previous = stock.get(slug) ?? seed.stock;
  const next = previous + delta;
  if (next < 0) {
    return {
      ok: false,
      status: 409,
      error: previous === 0 ? `${seed.title} is already out of stock.` : `Only ${previous} in stock. Stock cannot go below zero.`,
      code: 'STOCK_BELOW_ZERO',
    };
  }
  if (next > MAX_STOCK) {
    return { ok: false, status: 409, error: `Stock cannot go above ${MAX_STOCK.toLocaleString('en-US')}.`, code: 'STOCK_ABOVE_MAX' };
  }

  stock.set(slug, next);
  return { ok: true, product: toPublicProduct({ ...seed, stock: next }), previous };
}

export function resetStock() {
  const stock = counts();
  stock.clear();
  for (const seed of PRODUCT_SEEDS) stock.set(seed.slug, seed.stock);
}
