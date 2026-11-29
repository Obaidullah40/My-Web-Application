import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site/config';
import { getSiteContent } from '@/lib/site/getSiteContent';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getSiteContent();
  return [
    { url: SITE_URL, changeFrequency: 'monthly', priority: 1 },
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
