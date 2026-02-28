import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Allow images from DummyJSON CDN
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.dummyjson.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'dummyjson.com',
        pathname: '/**',
      },
    ],
    // Serve modern formats for better FCP/LCP
    formats: ['image/avif', 'image/webp'],
    // Enable device size optimization
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 64, 96, 128, 256],
    // Cache optimized images at CDN for 1 year
    minimumCacheTTL: 31536000,
  },
  // Enable partial prerendering (experimental) for better streaming

};

export default nextConfig;