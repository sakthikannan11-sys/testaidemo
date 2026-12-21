import { LOW_STOCK_AT } from '@/lib/constants';
import type { Availability, Money } from '@/lib/types';

export function formatAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, '0')}`;
}

export function formatCurrency(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const dollars = Math.floor(absolute / 100).toLocaleString('en-US');
  return `${sign}$${dollars}.${String(absolute % 100).padStart(2, '0')}`;
}

export function toMoney(cents: number): Money {
  return { cents, amount: formatAmount(cents) };
}

export function availabilityFor(stock: number): Availability {
  if (stock <= 0) return 'out_of_stock';
  if (stock <= LOW_STOCK_AT) return 'low_stock';
  return 'in_stock';
}

export function stockLabel(stock: number): string {
  if (stock <= 0) return 'Out of stock';
  if (stock <= LOW_STOCK_AT) return `Low stock · ${stock} left`;
  return `${stock} in stock`;
}

export function categoryLabel(category: string): string {
  if (category === 'electronics') return 'Electronics';
  if (category === 'apparel') return 'Apparel';
  if (category === 'books') return 'Books';
  if (category === 'home-goods') return 'Home goods';
  if (category === 'sports') return 'Sports';
  return category;
}
