import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types/product';
import { getBlurDataURL, getDiscountedPrice, getStockStatus } from '@/lib/api';

interface Props { product: Product; priority?: boolean; }

export default function ProductCard({ product, priority = false }: Props) {
  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const hasDiscount = product.discountPercentage > 0;
  const { label: stockLabel, variant } = getStockStatus(product.availabilityStatus, product.stock);

  const stockStyle = {
    available: 'bg-emerald-50 text-emerald-700',
    low:       'bg-amber-50  text-amber-700',
    out:       'bg-red-50    text-red-600',
  }[variant];

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden
                 hover:shadow-lg hover:shadow-gray-200 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Image
          src={product.thumbnail}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          priority={priority}
          blurDataURL={getBlurDataURL()}
          placeholder="blur"
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        <span className="absolute bottom-3 right-3 bg-white/90 text-gray-500 text-xs px-2.5 py-1 rounded-full border border-gray-200 capitalize">
          {product.category.replace(/-/g, ' ')}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2 p-4 flex-1">
        {product.brand && (
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{product.brand}</p>
        )}
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 group-hover:text-gray-600 transition-colors">
          {product.title}
        </h3>

        {/* Stars */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} className={`w-3 h-3 ${i < Math.round(product.rating) ? 'text-amber-400' : 'text-gray-200'}`}
              viewBox="0 0 20 20" fill="currentColor">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
          <span className="text-xs text-gray-400 ml-1">{product.rating.toFixed(1)}</span>
        </div>

        {/* Price + stock */}
        <div className="flex items-end justify-between mt-auto pt-3 border-t border-gray-100">
          <div>
            <p className="text-lg font-bold text-gray-900">${finalPrice.toFixed(2)}</p>
            {hasDiscount && <p className="text-xs text-gray-400 line-through">${product.price.toFixed(2)}</p>}
          </div>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${stockStyle}`}>{stockLabel}</span>
        </div>
      </div>
    </Link>
  );
}