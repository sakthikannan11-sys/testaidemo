'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { PromoFrame } from '@/components/PromoFrame';
import { Banner } from '@/components/Fields';
import { buttonSecondary, cardClass, inputClass, labelClass } from '@/lib/classes';
import { ApiError } from '@/lib/api-client';
import { MAX_PRICE_DOLLARS, SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import { categoryLabel } from '@/lib/format';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import type { Category, Product, SortOption } from '@/lib/types';

const CATEGORY_OPTIONS: Category[] = ['electronics', 'apparel', 'books'];
const SORTS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
];

function isCategory(value: string | null): value is Category {
  return value === 'electronics' || value === 'apparel' || value === 'books';
}

function CatalogBrowser() {
  usePageTitle('Product Catalog');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { fetchJson } = useApi();
  const { domId } = useQA();
  const categoryParam = searchParams.get('category') ?? '';
  const appliedParam = useRef<string | undefined>(undefined);
  const [searchInput, setSearchInput] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_DOLLARS);
  const [categories, setCategories] = useState<Category[]>(isCategory(categoryParam) ? [categoryParam] : []);
  const [sort, setSort] = useState<SortOption>('featured');
  const [query, setQuery] = useState({ search: '', min: 0, max: MAX_PRICE_DOLLARS });
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setQuery({ search: searchInput, min: minPrice, max: maxPrice });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput, minPrice, maxPrice]);

  useEffect(() => {
    const term = searchInput.trim();
    if (!term) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams({ search: term, limit: '8' });
      fetchJson<{ products: Product[] }>(`/api/products?${params}`, { signal: controller.signal, auth: false })
        .then((data) => {
          setSuggestions(data.products);
          setSuggestionsOpen(data.products.length > 0);
        })
        .catch((caught) => {
          if (controller.signal.aborted || (caught instanceof DOMException && caught.name === 'AbortError')) return;
          setSuggestions([]);
          setSuggestionsOpen(false);
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [searchInput, fetchJson]);

  useEffect(() => {
    if (appliedParam.current === categoryParam) return;
    appliedParam.current = categoryParam;
    if (isCategory(categoryParam)) setCategories([categoryParam]);
  }, [categoryParam]);

  const requestKey = JSON.stringify({ query, categories, sort, retry });

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.search) params.set('search', query.search);
    if (categories.length) params.set('categories', categories.join(','));
    if (query.min > 0) params.set('minPrice', String(query.min));
    if (query.max < MAX_PRICE_DOLLARS) params.set('maxPrice', String(query.max));
    if (sort !== 'featured') params.set('sort', sort);
    const suffix = params.toString();
    setLoading(true);
    setError(null);
    fetchJson<{ products: Product[]; total: number }>(`/api/products${suffix ? `?${suffix}` : ''}`, {
      signal: controller.signal,
      auth: false,
    })
      .then((data) => {
        setProducts(data.products);
        setTotal(data.total);
        setLoading(false);
      })
      .catch((caught) => {
        if (controller.signal.aborted) return;
        setProducts([]);
        setTotal(0);
        setError(caught instanceof ApiError ? caught.message : 'We could not load products.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [requestKey, fetchJson, categories, query, sort, retry]);

  const pending = searchInput !== query.search || minPrice !== query.min || maxPrice !== query.max;

  function updateMin(next: number) {
    const value = Math.min(MAX_PRICE_DOLLARS, Math.max(0, next));
    setMinPrice(value);
    if (value > maxPrice) setMaxPrice(value);
  }

  function updateMax(next: number) {
    const value = Math.min(MAX_PRICE_DOLLARS, Math.max(0, next));
    setMaxPrice(value);
    if (value < minPrice) setMinPrice(value);
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-sky-600 via-indigo-600 to-fuchsia-600 px-6 py-8 text-white shadow-md">
        <h1 className="text-3xl font-semibold">Product catalog</h1>
        <p className="mt-2 max-w-2xl text-sm text-sky-50">
          Search is debounced by {SEARCH_DEBOUNCE_MS}ms. Category, sort, and price filters run against the mock API.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <form data-testid="filters-form" className={`${cardClass} h-fit space-y-5 p-4`} onSubmit={(event) => event.preventDefault()}>
          <div className="relative">
            <label htmlFor={domId('search-input')} className={labelClass}>Search</label>
            <input
              id={domId('search-input')}
              data-testid="search-input"
              type="search"
              value={searchInput}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={suggestionsOpen}
              aria-controls={domId('search-suggestions')}
              onChange={(event) => setSearchInput(event.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setSuggestionsOpen(true);
              }}
              onBlur={() => {
                window.setTimeout(() => setSuggestionsOpen(false), 150);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSuggestionsOpen(false);
              }}
              placeholder="Search products"
              className={inputClass}
            />
            {suggestionsOpen ? (
              <ul
                id={domId('search-suggestions')}
                data-testid="search-suggestions"
                role="listbox"
                className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
              >
                {suggestions.map((product) => (
                  <li key={product.slug} role="presentation">
                    <button
                      type="button"
                      role="option"
                      data-testid={`search-suggestion-${product.slug}`}
                      className="block w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-indigo-50"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setSearchInput(product.title);
                        setSuggestionsOpen(false);
                      }}
                    >
                      {product.title}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-zinc-800">Category</legend>
            <div className="space-y-2">
              {CATEGORY_OPTIONS.map((category) => {
                const id = domId(`filter-category-${category}`);
                return (
                  <label key={category} htmlFor={id} className="flex items-center gap-2 text-sm">
                    <input
                      id={id}
                      data-testid={`filter-category-${category}`}
                      type="checkbox"
                      checked={categories.includes(category)}
                      onChange={() => {
                        setCategories((current) =>
                          current.includes(category) ? current.filter((item) => item !== category) : [...current, category],
                        );
                      }}
                    />
                    {categoryLabel(category)}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={domId('price-min')} className={labelClass}>Min $</label>
              <input id={domId('price-min')} data-testid="price-min" type="number" min={0} max={MAX_PRICE_DOLLARS} value={minPrice} className={inputClass} onChange={(event) => updateMin(Number(event.target.value))} />
            </div>
            <div>
              <label htmlFor={domId('price-max')} className={labelClass}>Max $</label>
              <input id={domId('price-max')} data-testid="price-max" type="number" min={0} max={MAX_PRICE_DOLLARS} value={maxPrice} className={inputClass} onChange={(event) => updateMax(Number(event.target.value))} />
            </div>
          </div>
          <div>
            <label htmlFor={domId('price-min-slider')} className={labelClass}>Minimum price</label>
            <input id={domId('price-min-slider')} data-testid="price-min-slider" type="range" min={0} max={MAX_PRICE_DOLLARS} value={minPrice} className="w-full" onChange={(event) => updateMin(Number(event.target.value))} />
          </div>
          <div>
            <label htmlFor={domId('price-max-slider')} className={labelClass}>Maximum price</label>
            <input id={domId('price-max-slider')} data-testid="price-max-slider" type="range" min={0} max={MAX_PRICE_DOLLARS} value={maxPrice} className="w-full" onChange={(event) => updateMax(Number(event.target.value))} />
          </div>
          <div>
            <label htmlFor={domId('sort-select')} className={labelClass}>Sort</label>
            <select id={domId('sort-select')} data-testid="sort-select" className={inputClass} value={sort} onChange={(event) => setSort(event.target.value as SortOption)}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            data-testid="clear-filters"
            className={buttonSecondary}
            onClick={() => {
              setSearchInput('');
              setMinPrice(0);
              setMaxPrice(MAX_PRICE_DOLLARS);
              setCategories([]);
              setSort('featured');
              setQuery({ search: '', min: 0, max: MAX_PRICE_DOLLARS });
              appliedParam.current = '';
              router.replace('/catalog', { scroll: false });
            }}
          >
            Clear filters
          </button>
          <p data-testid="filters-pending" data-pending={pending ? 'true' : 'false'} className="sr-only">
            {pending ? 'Filters pending' : 'Filters settled'}
          </p>
        </form>

        <section className="space-y-4">
          {loading ? <p data-testid="catalog-loading">Loading products…</p> : null}
          {error ? (
            <Banner testId="catalog-error-banner" tone="error">
              <span>{error}</span>
              <button type="button" data-testid="catalog-retry-btn" className="ml-3 font-semibold underline" onClick={() => setRetry((value) => value + 1)}>
                Retry
              </button>
            </Banner>
          ) : null}
          {!loading && !error ? (
            <p data-testid="results-count">{total} {total === 1 ? 'product' : 'products'}</p>
          ) : null}
          {!loading && !error && products.length === 0 ? (
            <p data-testid="catalog-empty" className="rounded-2xl border border-dashed border-zinc-300 px-4 py-10 text-center text-sm text-zinc-600">
              No products match these filters.
            </p>
          ) : null}
          {!loading && !error && products.length > 0 ? (
            <div data-testid="catalog-grid" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
          ) : null}
          <PromoFrame />
        </section>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<p data-testid="catalog-loading">Loading products…</p>}>
      <CatalogBrowser />
    </Suspense>
  );
}
