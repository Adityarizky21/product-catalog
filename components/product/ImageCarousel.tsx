'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getBlurDataURL } from '@/lib/api';

export default function ImageCarousel({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const valid = images.filter((img) => img?.startsWith('http'));
  if (valid.length === 0) return <div className="aspect-square rounded-2xl bg-gray-100" />;

  const prev = () => setActive((i) => (i - 1 + valid.length) % valid.length);
  const next = () => setActive((i) => (i + 1) % valid.length);

  return (
    <>
      <div className="flex flex-col gap-3">
        {/* Main image */}
        <div
          onClick={() => setZoomed(true)}
          className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-200 cursor-zoom-in"
        >
          <Image
            src={valid[active]}
            alt={`${title} — image ${active + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
            blurDataURL={getBlurDataURL()}
            placeholder="blur"
          />
          {valid.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all">
                ‹
              </button>
              <button onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all">
                ›
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {valid.map((_, i) => (
                  <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }}
                    className={`rounded-full transition-all ${i === active ? 'w-5 h-1.5 bg-gray-900' : 'w-1.5 h-1.5 bg-gray-300'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {valid.length > 1 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {valid.map((img, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all
                  ${i === active ? 'border-gray-900' : 'border-transparent hover:border-gray-300'}`}>
                <Image src={img} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {zoomed && (
        <div onClick={() => setZoomed(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl aspect-square">
            <Image src={valid[active]} alt={title} fill sizes="90vw" className="object-contain" priority />
          </div>
          <button onClick={() => setZoomed(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white text-xl flex items-center justify-center hover:bg-white/30 transition-all">
            ×
          </button>
        </div>
      )}
    </>
  );
}