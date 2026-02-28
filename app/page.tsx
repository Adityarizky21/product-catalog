import { Suspense } from 'react';
import { getCategories } from '@/lib/api';
import { SearchParams } from '@/types/product';
import Filters from '@/components/product/Filters';
import ProductGrid from '@/components/product/ProductGrid';
import { ProductGridSkeleton } from '@/components/product/ProductCardSkeleton';

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const categories = await getCategories();

  const title = params.q
    ? `Results for "${params.q}"`
    : params.category
    ? params.category.replace(/-/g, ' ')
    : 'All Products';

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-gray-900 tracking-tight">
            ShopCo
          </a>
          <span className="text-sm text-gray-400 hidden sm:block">
            194+ products · 24 categories
          </span>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 capitalize mb-1">{title}</h1>
          <p className="text-gray-400 text-sm">Browse and filter our full catalog</p>
        </div>

        <div className="mb-8">
          <Filters
            categories={categories}
            currentCategory={params.category}
            currentSort={params.sort}
            currentQ={params.q}
          />
        </div>

        {/* Suspense key forces re-suspension (shows skeleton) when filters change */}
        <Suspense key={JSON.stringify(params)} fallback={<ProductGridSkeleton count={12} />}>
          <ProductGrid searchParams={params} />
        </Suspense>
      </main>
    </div>
  );
}