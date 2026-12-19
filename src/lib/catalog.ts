import { MAX_PRICE_DOLLARS } from '@/lib/constants';
import { PRODUCTS } from '@/lib/products';
import { CATEGORIES, SORT_OPTIONS, type Category, type Product, type SortOption } from '@/lib/types';

export type CatalogQuery = {
  search?: string;
  categories?: Category[];
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
  limit?: number;
};

export type CatalogResult = {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isSort(value: string | null): value is SortOption {
  return !!value && (SORT_OPTIONS as readonly string[]).includes(value);
}

export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  const categories = new Set<Category>();
  const single = params.get('category');
  if (single && isCategory(single)) categories.add(single);
  for (const value of (params.get('categories') ?? '').split(',')) {
    if (isCategory(value)) categories.add(value);
  }

  const minPrice = Number(params.get('minPrice') ?? '0');
  const maxPrice = Number(params.get('maxPrice') ?? String(MAX_PRICE_DOLLARS));
  const sortValue = params.get('sort');
  const pageRaw = params.get('page');
  const limitRaw = params.get('limit');

  return {
    search: params.get('search') ?? '',
    categories: [...categories],
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : MAX_PRICE_DOLLARS,
    sort: isSort(sortValue) ? sortValue : 'featured',
    page: pageRaw ? Number(pageRaw) : undefined,
    pageSize: params.get('pageSize') ? Number(params.get('pageSize')) : undefined,
    limit: limitRaw ? Number(limitRaw) : undefined,
  };
}

export function queryCatalog(query: CatalogQuery, source: readonly Product[] = PRODUCTS): CatalogResult {
  const search = (query.search ?? '').trim().toLowerCase();
  const minCents = Math.round(Math.max(0, query.minPrice ?? 0) * 100);
  const maxCents = Math.round((query.maxPrice ?? MAX_PRICE_DOLLARS) * 100);
  const categories = query.categories ?? [];

  let items = source.filter((product) => {
    const matchesCategory = categories.length === 0 || categories.includes(product.category);
    const matchesPrice = product.priceCents >= minCents && product.priceCents <= maxCents;
    const haystack = `${product.title} ${product.description} ${product.category} ${product.sku}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    return matchesCategory && matchesPrice && matchesSearch;
  });

  const sort = query.sort ?? 'featured';
  items = [...items].sort((a, b) => {
    if (sort === 'price-asc') return a.priceCents - b.priceCents || a.title.localeCompare(b.title);
    if (sort === 'price-desc') return b.priceCents - a.priceCents || a.title.localeCompare(b.title);
    if (sort === 'name-asc') return a.title.localeCompare(b.title);
    if (sort === 'name-desc') return b.title.localeCompare(a.title);
    return source.findIndex((product) => product.slug === a.slug) - source.findIndex((product) => product.slug === b.slug);
  });

  const total = items.length;

  if (query.page) {
    const pageSize = Math.min(50, Math.max(1, query.pageSize || 5));
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, query.page), pageCount);
    const start = (page - 1) * pageSize;
    return { products: items.slice(start, start + pageSize), total, page, pageSize, pageCount };
  }

  if (query.limit) {
    const limit = Math.min(source.length, Math.max(1, query.limit));
    return { products: items.slice(0, limit), total, page: 1, pageSize: limit, pageCount: 1 };
  }

  return { products: items, total, page: 1, pageSize: total || 1, pageCount: 1 };
}
