import { getProducts, getProductsByCategory, searchProducts } from '@/lib/api';
import { SearchParams } from '@/types/product';
import ProductCard from './ProductCard';

const PAGE_SIZE = 12;

export default async function ProductGrid({ searchParams }: { searchParams: SearchParams }) {
  const { category, sort, q, page } = searchParams;
  const skip = ((Number(page) || 1) - 1) * PAGE_SIZE;
  const sortParams = sort ? { sortBy: 'price', order: sort as 'asc' | 'desc' } : {};

  const data = q
    ? await searchProducts(q)
    : category
    ? await getProductsByCategory(category, sortParams)
    : await getProducts({ limit: PAGE_SIZE, skip, ...sortParams });

  if (data.products.length === 0) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No products found</h3>
        <p className="text-gray-400 text-sm">Try adjusting your search or filters.</p>
      </div>
    );
  }

  const totalPages = Math.ceil(data.total / PAGE_SIZE);
  const currentPage = Number(page) || 1;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-gray-400">
        {q
          ? `${data.total} result${data.total !== 1 ? 's' : ''} for "${q}"`
          : `Showing ${data.products.length} of ${data.total} products`}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {data.products.map((product, i) => (
          <ProductCard key={product.id} product={product} priority={i < 4} />
        ))}
      </div>

      {!q && !category && totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} sort={sort} />
      )}
    </div>
  );
}

function Pagination({ currentPage, totalPages, sort }: { currentPage: number; totalPages: number; sort?: string }) {
  const href = (p: number) => {
    const params = new URLSearchParams();
    if (sort) params.set('sort', sort);
    params.set('page', String(p));
    return `/?${params}`;
  };

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1);
  const base = 'flex items-center justify-center rounded-xl text-sm font-medium border transition-all';
  const inactive = 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-700';
  const active = 'bg-gray-900 text-white border-gray-900';

  return (
    <nav className="flex justify-center items-center gap-2 pt-4">
      {currentPage > 1 && (
        <a href={href(currentPage - 1)} className={`${base} ${inactive} px-3 py-2`}>←</a>
      )}
      {pages.map((p) => (
        <a key={p} href={href(p)} className={`${base} ${p === currentPage ? active : inactive} w-9 h-9`}>
          {p}
        </a>
      ))}
      {currentPage < totalPages && (
        <a href={href(currentPage + 1)} className={`${base} ${inactive} px-3 py-2`}>→</a>
      )}
    </nav>
  );
}