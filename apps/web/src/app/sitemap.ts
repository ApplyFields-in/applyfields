import type { MetadataRoute } from 'next';
import type { GovServiceList, OpportunitySlug } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { canonicalUrl, ROOT_DOMAIN } from '@/lib/sites';
import { SITE_URL } from '@/lib/urls';
import legal from '@/content/legal.json';

/** Each page under its own site's address (apply. once subdomains are on). Career pages: apps/career's sitemap. */
const absolute = (entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap =>
  entries.map((e) => {
    const path = e.url || '/';
    return { ...e, url: ROOT_DOMAIN ? canonicalUrl(path) : `${SITE_URL}${path === '/' ? '' : path}` };
  });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = ''; // paths here; absolute() adds the right site

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/jobs`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/exams`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/scholarships`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/admissions`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/photo-resizer`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/tools/pdf-compressor`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...Object.keys(legal).map((slug) => `/${slug}`).map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ];

  try {
    const [opps, services] = await Promise.all([
      apiGet<OpportunitySlug[]>('/opportunities/slugs'),
      apiGet<GovServiceList>('/services'),
    ]);

    const oppRoutes: MetadataRoute.Sitemap = (opps ?? []).map((item) => {
      let path = 'jobs';
      if (item.type === 'exam') path = 'exams';
      else if (item.type === 'scholarship') path = 'scholarships';
      else if (item.type === 'admission') path = 'admissions';

      return {
        url: `${baseUrl}/${path}/${item.slug}`,
        lastModified: new Date(item.updated_at),
        changeFrequency: 'daily',
        priority: 0.8,
      };
    });

    const srvRoutes: MetadataRoute.Sitemap = (services?.items ?? []).map((srv) => ({
      url: `${baseUrl}/services/${srv.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    return absolute([...staticRoutes, ...oppRoutes, ...srvRoutes]);
  } catch {
    return absolute(staticRoutes);
  }
}

