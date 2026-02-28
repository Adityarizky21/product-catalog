# 🚀 Quick Start

```bash

npm run dev
# Open http://localhost:3000

npm run build
npm run start
```

---

## 📁 Folder Structure

```
product-catalog/
├── src/
│   ├── app/
│   │   ├── globals.css              # Global styles (Tailwind v4 import)
│   │   ├── layout.tsx               # Root layout with <html>, metadata
│   │   ├── page.tsx                 # Home: product grid with filters (ISR)
│   │   └── products/
│   │       └── [id]/
│   │           └── page.tsx         # Product detail (SSG + generateStaticParams)
│   │
│   ├── components/
│   │   └── product/
│   │       ├── ProductCard.tsx      # Server Component — product card
│   │       ├── ProductCardSkeleton.tsx  # Suspense fallback skeleton
│   │       ├── ProductGrid.tsx      # Server Component — async data grid
│   │       ├── Filters.tsx          # Client Component — debounced search & filters
│   │       └── ImageCarousel.tsx    # Client Component — interactive image gallery
│   │
│   ├── hooks/
│   │   └── useDebounce.ts           # useDebounce + useDebouncedCallback hooks
│   │
│   ├── lib/
│   │   └── api.ts                   # API helpers with Next.js cache options
│   │
│   └── types/
│       └── product.ts               # TypeScript interfaces for DummyJSON
│
├── next.config.ts                   # next/image config, PPR, remotePatterns
├── tsconfig.json
└── package.json
```

---