import { SERVER_API_URL as API_URL } from '@/lib/backend';
import type { PublicPostList, PublicPostPage } from '@/types/blog';

// Pages are refreshed at most once a minute, so a scheduled post shows up within about a minute
// of its time, and a published edit within a minute too.
const REVALIDATE = 60;

const EMPTY: PublicPostList = { posts: [], total: 0, page: 1, pages: 1, tags: [] };

// Published posts, newest first. An empty list when the API cannot be reached, so pages still render.
export async function getPosts({ page = 1, limit = 12, tag = '' } = {}): Promise<PublicPostList> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (tag) params.set('tag', tag);
  try {
    const res = await fetch(`${API_URL}/public/posts?${params}`, { next: { revalidate: REVALIDATE, tags: ['posts'] } });
    if (!res.ok) return EMPTY;
    const data = (await res.json()) as PublicPostList;
    return Array.isArray(data.posts) ? data : EMPTY;
  } catch {
    return EMPTY;
  }
}

// One published post, or null when it does not exist (or is a draft / not yet due).
export async function getPost(slug: string): Promise<PublicPostPage | null> {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null;
  try {
    const res = await fetch(`${API_URL}/public/posts/${slug}`, { next: { revalidate: REVALIDATE, tags: ['posts'] } });
    if (!res.ok) return null;
    return (await res.json()) as PublicPostPage;
  } catch {
    return null;
  }
}
