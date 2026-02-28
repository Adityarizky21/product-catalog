import { Product, ProductsResponse, Category } from '@/types/product';

const BASE_URL = 'https://dummyjson.com';

// Reusable fetch with Next.js cache options
async function apiFetch<T>(
  path: string,
  options?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    next: options?.next ?? { revalidate: 3600 }, // ISR: revalidate every hour
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText} for ${path}`);
  }

  return res.json();
}

/**
 * Fetch all products with optional filtering/sorting/pagination.
 * ISR with 1 hour revalidation → minimizes TTFB on repeat visits
 * while keeping data reasonably fresh.
 */
export async function getProducts(params?: {
  limit?: number;
  skip?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
  select?: string[];
}): Promise<ProductsResponse> {
  const qs = new URLSearchParams();
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.skip) qs.set('skip', String(params.skip));
  if (params?.sortBy) qs.set('sortBy', params.sortBy);
  if (params?.order) qs.set('order', params.order);
  if (params?.select?.length) qs.set('select', params.select.join(','));

  const query = qs.toString() ? `?${qs}` : '';
  return apiFetch<ProductsResponse>(`/products${query}`);
}

/**
 * Fetch a single product by ID.
 * SSG via generateStaticParams → zero TTFB for pre-built pages.
 */
export async function getProduct(id: number | string): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`, {
    next: { revalidate: 3600, tags: [`product-${id}`] },
  });
}

/**
 * Fetch products by category.
 * Cached separately per category slug for granular ISR.
 */
export async function getProductsByCategory(
  category: string,
  params?: { sortBy?: string; order?: 'asc' | 'desc' }
): Promise<ProductsResponse> {
  const qs = new URLSearchParams();
  if (params?.sortBy) qs.set('sortBy', params.sortBy);
  if (params?.order) qs.set('order', params.order);
  const query = qs.toString() ? `?${qs}` : '';
  return apiFetch<ProductsResponse>(`/products/category/${category}${query}`, {
    next: { revalidate: 3600, tags: [`category-${category}`] },
  });
}

/**
 * Search products — called client-side after debounce;
 * not cached to always return fresh search results.
 */
export async function searchProducts(q: string): Promise<ProductsResponse> {
  return apiFetch<ProductsResponse>(
    `/products/search?q=${encodeURIComponent(q)}`,
    { cache: 'no-store' }
  );
}

/**
 * Fetch all categories. Cached with long TTL — categories rarely change.
 */
export async function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/products/categories', {
    next: { revalidate: 86400 }, // 24 hours
  });
}

/**
 * Generate static params for all products (used in generateStaticParams).
 * Fetching only IDs keeps the build fast.
 */
export async function getAllProductIds(): Promise<{ id: string }[]> {
  const data = await apiFetch<ProductsResponse>(
    '/products?limit=194&select=id',
    { next: { revalidate: 86400 } }
  );
  return data.products.map((p) => ({ id: String(p.id) }));
}

/** Generate a placeholder blurDataURL (base64 1px). */
export function shimmer(w: number, h: number): string {
  return `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#1a1a1a" offset="20%" />
      <stop stop-color="#2a2a2a" offset="50%" />
      <stop stop-color="#1a1a1a" offset="70%" />
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="1"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="#1a1a1a" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" filter="url(#blur)" />
</svg>`;
}

export function toBase64(str: string): string {
  if (typeof window === 'undefined') {
    return Buffer.from(str).toString('base64');
  }
  return window.btoa(unescape(encodeURIComponent(str)));
}

export function getBlurDataURL(w = 8, h = 8): string {
  return `data:image/svg+xml;base64,${toBase64(shimmer(w, h))}`;
}

/** Calculate discounted price */
export function getDiscountedPrice(price: number, discountPercentage: number): number {
  return price - (price * discountPercentage) / 100;
}

/** Map stock status to UI badge variant */
export function getStockStatus(status: string, stock: number): {
  label: string;
  variant: 'available' | 'low' | 'out';
} {
  if (stock === 0 || status === 'Out of Stock') return { label: 'Out of Stock', variant: 'out' };
  if (stock <= 5 || status === 'Low Stock') return { label: `Only ${stock} left`, variant: 'low' };
  return { label: 'In Stock', variant: 'available' };
}