import { readFileSync } from 'node:fs';
const recoveredContentRedirects = JSON.parse(readFileSync(new URL('./src/app/legacy-content-redirects.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      ...recoveredContentRedirects,
      { source: '/sitemap', destination: '/sitemap.xml', permanent: true },
      { source: '/stemap.xml', destination: '/sitemap.xml', permanent: true },
      {
        source: '/shop/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/used-bike-for-sale-in-pakistan',
        destination: '/used-bikes',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
    ],
  },
  typescript: {
    // 🚫 TypeScript errors ko ignore karega (BUILD ke waqt)
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
