import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/edit'],
      disallow: ['/login', '/sso'],
    },
    sitemap: 'https://resumemaker.applyfields.com/sitemap.xml',
  };
}
