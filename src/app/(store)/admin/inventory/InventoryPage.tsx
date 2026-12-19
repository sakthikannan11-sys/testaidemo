'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Banner } from '@/components/Fields';
import { buttonSecondary, cardClass, inputClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import { categoryLabel, formatCurrency, stockLabel } from '@/lib/format';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import { useAppState } from '@/context/AppState';
import type { Product, SortOption } from '@/lib/types';

const PAGE_SIZE = 5;

export default function InventoryPage() {
  usePageTitle('Inventory');
  const { fetchJson } = useApi();
  const { domId } = useQA();
  const { session, flagged, flagMany, clearFlags } = useAppState();
  const isAdmin = session?.username === 'admin_user';
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('name-asc');
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [deltas, setDeltas] = useState<Record<string, string>>({});
  const [adjusting, setAdjusting] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE), sort });
    if (search) params.set('search', search);
    setLoading(true);
    setError(null);
    fetchJson<{ products: Product[]; total: number; page: number; pageCount: number }>(`/api/products?${params}`, {
      signal: controller.signal,
      auth: false,
    })
      .then((data) => {
        setProducts(data.products);
        setTotal(data.total);
        setPageCount(data.pageCount);
        setPage(data.page);
        setLoading(false);
      })
      .catch((caught) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof ApiError ? caught.message : 'Inventory could not be loaded.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [fetchJson, page, search, sort, retry]);

  const pageSlugs = products.map((product) => product.slug);
  const selectedOnPage = pageSlugs.filter((slug) => selected.includes(slug));
  const allSelected = pageSlugs.length > 0 && selectedOnPage.length === pageSlugs.length;

  function toggleSlug(slug: string) {
    setSelected((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));
  }

  function togglePage() {
    setSelected((current) => {
      if (allSelected) return current.filter((slug) => !pageSlugs.includes(slug));
      return [...new Set([...current, ...pageSlugs])];
    });
  }

  async function adjustStock(product: Product, direction: 1 | -1) {
    const raw = (deltas[product.slug] ?? '1').trim();
    const amount = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isInteger(amount) || amount < 1) {
      setNotice(null);
      setAdjustError('Enter a whole number of at least 1.');
      return;
    }
    setAdjusting(product.slug);
    setAdjustError(null);
    setNotice(null);
    try {
      const data = await fetchJson<{ product: Product; stock: number }>('/api/admin/inventory', {
        method: 'PATCH',
        body: JSON.stringify({ slug: product.slug, delta: direction * amount }),
      });
      setProducts((current) => current.map((item) => (item.slug === product.slug ? data.product : item)));
      const verb = direction > 0 ? 'Increased' : 'Reduced';
      setNotice(`${verb} ${product.title} to ${data.stock}.`);
    } catch (caught) {
      setAdjustError(caught instanceof ApiError ? caught.message : 'Stock could not be updated.');
    } finally {
      setAdjusting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Inventory</h1>
        <p className="mt-2 text-sm text-zinc-600">Select rows on this page, then flag them. Selection does not carry the select-all box onto other pages.</p>
        {isAdmin ? (
          <p data-testid="inventory-admin-note" className="mt-2 text-sm text-zinc-600">
            Signed in as admin. + adds stock and − subtracts it. The catalog and checkout use the new count.
          </p>
        ) : (
          <p data-testid="inventory-admin-note" className="mt-2 text-sm text-zinc-600">
            Stock changes are limited to <span className="font-mono">admin_user</span>.{' '}
            <Link href="/login?next=/admin/inventory" data-testid="inventory-admin-login" className="font-semibold text-indigo-700 underline">
              Sign in as admin
            </Link>
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id={domId('inventory-search')}
          data-testid="inventory-search"
          aria-label="Search inventory"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          className={`${inputClass} max-w-xs`}
          placeholder="Search inventory"
        />
        <p data-testid="inventory-pending" data-pending={searchInput !== search ? 'true' : 'false'} className="sr-only">
          {searchInput !== search ? 'Search pending' : 'Search settled'}
        </p>
        <p data-testid="inventory-selected-count">{selected.length} selected</p>
        <button type="button" data-testid="inventory-flag-selected" className={buttonSecondary} disabled={selected.length === 0} onClick={() => flagMany(selected)}>
          Flag selected
        </button>
        <button type="button" data-testid="inventory-clear-selection" className={buttonSecondary} onClick={() => setSelected([])}>
          Clear selection
        </button>
        <button type="button" data-testid="inventory-clear-flags" className={buttonSecondary} onClick={clearFlags}>
          Clear flags
        </button>
      </div>
      {loading ? <p data-testid="inventory-loading">Loading inventory…</p> : null}
      {notice ? <Banner testId="inventory-stock-notice" tone="success">{notice}</Banner> : null}
      {adjustError ? <Banner testId="inventory-adjust-error" tone="error">{adjustError}</Banner> : null}
      {error ? (
        <Banner testId="inventory-error" tone="error">
          {error}
          <button type="button" data-testid="inventory-retry" className="ml-3 font-semibold underline" onClick={() => setRetry((value) => value + 1)}>Retry</button>
        </Banner>
      ) : null}
      {!loading && !error && products.length === 0 ? <p data-testid="inventory-empty">No inventory matches this search.</p> : null}
      {!loading && !error && products.length > 0 ? (
        <div className={`${cardClass} overflow-x-auto`}>
          <table data-testid="inventory-table" className="min-w-full text-left text-sm">
            <caption className="sr-only">Inventory, {total} products</caption>
            <thead className="border-b border-zinc-200 text-zinc-600">
              <tr>
                <th className="px-3 py-3">
                  <input data-testid="inventory-select-page" type="checkbox" checked={allSelected} aria-label="Select all products on this page" onChange={togglePage} />
                </th>
                <th className="px-3 py-3">SKU</th>
                <th className="px-3 py-3">
                  <button type="button" data-testid="inventory-sort-name" className="font-semibold" onClick={() => setSort((current) => (current === 'name-asc' ? 'name-desc' : 'name-asc'))}>
                    Name
                  </button>
                </th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">
                  <button type="button" data-testid="inventory-sort-price" className="font-semibold" onClick={() => setSort((current) => (current === 'price-asc' ? 'price-desc' : 'price-asc'))}>
                    Price
                  </button>
                </th>
                <th className="px-3 py-3">Stock</th>
                {isAdmin ? <th className="px-3 py-3">Adjust</th> : null}
                <th className="px-3 py-3">Flag</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isSelected = selected.includes(product.slug);
                return (
                  <tr key={product.slug} data-testid={`inventory-row-${product.slug}`} data-selected={isSelected ? 'true' : 'false'} className="border-b border-zinc-100">
                    <td className="px-3 py-3">
                      <input
                        data-testid={`inventory-checkbox-${product.slug}`}
                        type="checkbox"
                        checked={isSelected}
                        aria-label={`Select ${product.title}`}
                        onChange={() => toggleSlug(product.slug)}
                      />
                    </td>
                    <td className="px-3 py-3 font-mono">{product.sku}</td>
                    <td className="px-3 py-3 font-medium">{product.title}</td>
                    <td className="px-3 py-3">{categoryLabel(product.category)}</td>
                    <td className="px-3 py-3">{formatCurrency(product.priceCents)}</td>
                    <td className="px-3 py-3" data-testid={`inventory-stock-${product.slug}`} data-stock={product.stock}>
                      {stockLabel(product.stock)}
                    </td>
                    {isAdmin ? (
                      <td className="px-3 py-3">
                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white">
                          <button
                            type="button"
                            data-testid={`inventory-decrease-${product.slug}`}
                            aria-label={`Reduce stock for ${product.title}`}
                            className="px-2.5 py-1 text-base font-semibold text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={adjusting === product.slug || product.stock <= 0}
                            onClick={() => void adjustStock(product, -1)}
                          >
                            −
                          </button>
                          <input
                            data-testid={`inventory-delta-${product.slug}`}
                            aria-label={`Amount to add or remove for ${product.title}`}
                            inputMode="numeric"
                            value={deltas[product.slug] ?? '1'}
                            onChange={(event) => setDeltas((current) => ({ ...current, [product.slug]: event.target.value }))}
                            className="w-12 border-x border-zinc-300 px-1 py-1 text-center text-sm outline-none focus:bg-indigo-50"
                          />
                          <button
                            type="button"
                            data-testid={`inventory-increase-${product.slug}`}
                            aria-label={`Increase stock for ${product.title}`}
                            className="px-2.5 py-1 text-base font-semibold text-zinc-900 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={adjusting === product.slug}
                            onClick={() => void adjustStock(product, 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                    ) : null}
                    <td className="px-3 py-3" data-testid={`inventory-flag-${product.slug}`}>
                      {flagged.includes(product.slug) ? 'Flagged' : 'Not flagged'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      <nav aria-label="Pagination" className="flex flex-wrap items-center gap-2">
        <button type="button" data-testid="inventory-prev" className={buttonSecondary} disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
          Previous
        </button>
        <p data-testid="inventory-page">Page {page} of {pageCount}</p>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            data-testid={`inventory-page-${number}`}
            aria-current={number === page ? 'page' : undefined}
            className={number === page ? buttonSecondary : buttonSecondary}
            onClick={() => setPage(number)}
          >
            {number}
          </button>
        ))}
        <button type="button" data-testid="inventory-next" className={buttonSecondary} disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>
          Next
        </button>
      </nav>
    </div>
  );
}
