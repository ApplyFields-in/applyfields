import type { MetadataRoute } from 'next';

export default function sitemap(): Promise<MetadataRoute.Sitemap> | MetadataRoute.Sitemap {
  const baseUrl = 'https://resumemaker.applyfields.com';
  return [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/edit`, changeFrequency: 'weekly', priority: 0.9 },
  ];
}
