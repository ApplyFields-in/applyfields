import type { NextConfig } from 'next';

// Accepts the env with or without /api/v1, so the proxy never doubles it.
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? (process.env.VERCEL ? 'https://applyfields.onrender.com' : 'http://localhost:4000')
)
  .replace(/\/$/, '')
  .replace(/\/api\/v1$/, '');

const nextConfig: NextConfig = {
  transpilePackages: ['@applyfields/ui', '@applyfields/types'],
  // The API's guidance and chatbot answers link to /career/... (the old citizen-site paths).
  async redirects() {
    return [
      { source: '/career', destination: '/', permanent: true },
      // The Ask AI page became the floating Fieldy chat (components/floating-guide.tsx), which opens on #ask.
      { source: '/guidance', destination: '/#ask', permanent: false },
      { source: '/career/:path*', destination: '/:path*', permanent: true },
      // The explorer moved from / to /explore; old search links (/?q=…) keep working. The query string carries over.
      { source: '/', has: [{ type: 'query', key: 'q' }], destination: '/explore', permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${API_URL}/api/v1/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
