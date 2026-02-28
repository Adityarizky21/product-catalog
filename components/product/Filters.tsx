'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTransition, useState, useCallback, useEffect } from 'react';
import { useDebouncedCallback } from '@/hooks/useDebounce';
import { Category } from '@/types/product';

interface Props {
  categories: Category[];
  currentCategory?: string;
  currentSort?: string;
  currentQ?: string;
}

export default function Filters({ categories, currentCategory, currentSort, currentQ }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(currentQ ?? '');

  useEffect(() => setSearch(currentQ ?? ''), [currentQ]);

  // Update URL params non-blocking via useTransition
  const navigate = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => v ? params.set(k, v) : params.delete(k));
      params.delete('page');
      startTransition(() => router.push(`${pathname}?${params}`, { scroll: false }));
    },
    [searchParams, pathname, router]
  );

  // Only fires 400ms after the user stops typing
  const debouncedSearch = useDebouncedCallback(
    (q: string) => navigate({ q: q || null, category: null }),
    400
  );

  const hasFilters = currentCategory || currentQ || currentSort;

  return (
    <div className="flex flex-col gap-4">

      {/* Search */}
      <div className="relative max-w-md">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); debouncedSearch(e.target.value); }}
          placeholder="Search products…"
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-10 py-2.5
                     text-sm text-gray-700 placeholder-gray-400 outline-none
                     focus:border-gray-400 focus:ring-2 focus:ring-gray-100 transition-all"
        />
        {isPending && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4
                          border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
        )}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        <Pill label="All" active={!currentCategory && !currentQ}
          onClick={() => navigate({ category: null, q: null })} />
        {categories.map((cat) => (
          <Pill key={cat.slug} label={cat.name} active={currentCategory === cat.slug}
            onClick={() => { navigate({ category: cat.slug, q: null }); setSearch(''); }} />
        ))}
      </div>

      {/* Sort + clear */}
      <div className="flex items-center gap-3">
        <select
          value={currentSort ?? ''}
          onChange={(e) => navigate({ sort: e.target.value || null })}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600
                     outline-none focus:border-gray-400 cursor-pointer"
        >
          <option value="">Sort: Default</option>
          <option value="asc">Price: Low → High</option>
          <option value="desc">Price: High → Low</option>
        </select>

        {hasFilters && (
          <button
            onClick={() => { setSearch(''); navigate({ category: null, q: null, sort: null }); }}
            className="text-sm text-gray-400 hover:text-gray-700 underline underline-offset-2 transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}

function Pill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all duration-200
        ${active
          ? 'bg-gray-900 text-white border-gray-900'
          : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-700'
        }`}
    >
      {label}
    </button>
  );
}