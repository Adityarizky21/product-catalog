export function ProductCardSkeleton() {
    return (
      <div className="flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
        <div className="aspect-square bg-gray-100" />
        <div className="flex flex-col gap-3 p-4">
          <div className="h-3 w-16 bg-gray-100 rounded-full" />
          <div className="h-4 w-3/4 bg-gray-100 rounded-full" />
          <div className="h-3 w-24 bg-gray-100 rounded-full" />
          <div className="flex justify-between items-center pt-3 border-t border-gray-100 mt-auto">
            <div className="h-6 w-16 bg-gray-100 rounded-full" />
            <div className="h-5 w-20 bg-gray-100 rounded-full" />
          </div>
        </div>
      </div>
    );
  }
  
  export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: count }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    );
  }