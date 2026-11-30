import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/site/blog';
import { SITE_URL } from '@/lib/site/config';
import { getSiteContent } from '@/lib/site/getSiteContent';

// Refreshed every 10 minutes, so new and scheduled posts reach search engines soon.
export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, { posts }] = await Promise.all([getSiteContent(), getPosts({ limit: 100 })]);
  return [
    { url: SITE_URL, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/hire-me`, changeFrequency: 'yearly', priority: 0.8 },
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: 'weekly',
      priority: 0.8,
      ...(posts[0] ? { lastModified: new Date(posts[0].publishedAt) } : {}),
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
