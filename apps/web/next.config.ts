import type { NextConfig } from 'next';

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
// Strip trailing /api/v1 and trailing slashes so rewrite destination doesn't double-prefix /api/v1
const BACKEND_BASE = RAW_API_URL.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');

const nextConfig: NextConfig = {
  transpilePackages: ['@applyfields/ui', '@applyfields/types'],
  // apply.applyfields.com / career.applyfields.com are short entry addresses for the two modules of this one
  // app: they 301 to the real pages, so login, push permission and Google ranking stay on applyfields.com.
  // Needs both subdomains added to this Vercel project (DNS: CNAME → cname.vercel-dns.com).
  async redirects() {
    const to = (host: string, from: string, dest: string) => ({
      source: from,
      has: [{ type: 'host' as const, value: host }],
      destination: `https://applyfields.com${dest}`,
      permanent: true,
    });
    return [
      to('apply.applyfields.com', '/', '/apply'),
      to('apply.applyfields.com', '/:path+', '/:path+'), // /jobs, /exams… already live at the top level
      to('career.applyfields.com', '/', '/career'),
      to('career.applyfields.com', '/career/:path*', '/career/:path*'),
      to('career.applyfields.com', '/:path+', '/career/:path+'),
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${BACKEND_BASE}/api/v1/:path*`,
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
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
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
