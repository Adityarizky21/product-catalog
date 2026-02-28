import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getProduct, getAllProductIds, getDiscountedPrice, getStockStatus } from '@/lib/api';
import { ProductReview } from '@/types/product';
import ImageCarousel from '@/components/product/ImageCarousel';

export async function generateStaticParams() {
  return getAllProductIds();
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  try {
    const product = await getProduct((await params).id);
    return {
      title: product.title,
      description: product.description.slice(0, 160),
      openGraph: { images: [{ url: product.thumbnail }] },
    };
  } catch {
    return { title: 'Product Not Found' };
  }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let product;
  try { product = await getProduct(id); }
  catch { notFound(); }

  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const savings = (product.price - finalPrice).toFixed(2);
  const hasDiscount = product.discountPercentage > 0;
  const { label: stockLabel, variant: stockVariant } = getStockStatus(product.availabilityStatus, product.stock);

  const stockStyle = {
    available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    low:       'bg-amber-50  text-amber-700  border-amber-200',
    out:       'bg-red-50    text-red-600    border-red-200',
  }[stockVariant];

  const specs = [
    { label: 'SKU',        value: product.sku },
    { label: 'Brand',      value: product.brand },
    { label: 'Weight',     value: `${product.weight}g` },
    { label: 'Dimensions', value: `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm` },
    { label: 'Warranty',   value: product.warrantyInformation },
    { label: 'Shipping',   value: product.shippingInformation },
    { label: 'Returns',    value: product.returnPolicy },
    { label: 'Min. Order', value: `${product.minimumOrderQuantity} units` },
  ].filter((s) => s.value);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-2 text-sm">
          <a href="/" className="text-xl font-bold text-gray-900 tracking-tight mr-4">ShopCo</a>
          <a href="/" className="text-gray-400 hover:text-gray-700 transition-colors">Products</a>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 truncate max-w-xs">{product.title}</span>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Left — image carousel (the only Client Component on this page) */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ImageCarousel images={product.images} title={product.title} />
          </div>

          {/* Right — pure Server Component, zero JS hydration */}
          <div className="flex flex-col gap-6">

            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs bg-gray-100 text-gray-600 border border-gray-200 rounded-full px-3 py-1 capitalize font-medium">
                {product.category.replace(/-/g, ' ')}
              </span>
              <span className={`text-xs border rounded-full px-3 py-1 font-medium ${stockStyle}`}>
                {stockLabel}
              </span>
            </div>

            {/* Brand + title */}
            {product.brand && (
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{product.brand}</p>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
              {product.title}
            </h1>

            <StarRow rating={product.rating} />

            <p className="text-gray-500 leading-relaxed">{product.description}</p>

            {/* Price */}
            <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="flex items-end gap-3 mb-1">
                <span className="text-4xl font-bold text-gray-900">${finalPrice.toFixed(2)}</span>
                {hasDiscount && (
                  <span className="text-xl text-gray-400 line-through mb-1">${product.price.toFixed(2)}</span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-sm text-emerald-600 font-medium">
                  You save ${savings} ({Math.round(product.discountPercentage)}% off)
                </p>
              )}
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-gray-100 text-xs text-gray-500 capitalize">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Specs */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Specifications</h2>
              <dl className="rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
                {specs.map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-gray-400 min-w-[120px]">{label}</dt>
                    <dd className="text-gray-700 text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Reviews — Suspense lets the above-the-fold content become interactive first */}
            <Suspense fallback={<ReviewsSkeleton />}>
              <Reviews reviews={product.reviews} />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}
          viewBox="0 0 20 20" fill="currentColor">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-sm text-gray-400">{rating.toFixed(1)}</span>
    </div>
  );
}

function Reviews({ reviews }: { reviews: ProductReview[] }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
        Customer Reviews ({reviews.length})
      </h2>
      <div className="flex flex-col gap-3">
        {reviews.map((review, i) => (
          <div key={i} className="p-4 rounded-xl bg-white border border-gray-200">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-sm font-semibold text-gray-700">{review.reviewerName}</p>
                <p className="text-xs text-gray-400">
                  {new Date(review.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </div>
              <StarRow rating={review.rating} />
            </div>
            <p className="text-sm text-gray-500">{review.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-3">
      {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-xl bg-gray-100" />)}
    </div>
  );
}