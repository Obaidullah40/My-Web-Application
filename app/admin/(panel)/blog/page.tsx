'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { optimizeImage } from '@/lib/images';
import type { Post, PostListResponse, PostState } from '@/types/blog';

type Row = PostListResponse['data'][number];

const BADGE: Record<PostState, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  scheduled: { label: 'Scheduled', className: 'bg-amber-100 text-amber-800' },
  published: { label: 'Published', className: 'bg-green-100 text-green-800' },
};

const FILTERS: { key: PostState | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'draft', label: 'Drafts' },
];

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<PostState | 'all'>('all');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<PostListResponse>('/posts');
      setPosts(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the posts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(post: Pick<Post, '_id' | 'title'>) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await api(`/posts/${post._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the post');
    }
  }

  const query = search.trim().toLowerCase();
  const shown = posts.filter(
    (p) =>
      (filter === 'all' || p.state === filter) &&
      (!query || p.title.toLowerCase().includes(query) || p.tags.some((t) => t.toLowerCase().includes(query)))
  );
  const count = (key: PostState | 'all') => (key === 'all' ? posts.length : posts.filter((p) => p.state === key).length);

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Blog</h1>
          <p className="text-sm text-gray-600">Posts on your website at /blog. Drafts and scheduled posts are not shown yet.</p>
        </div>
        <Link href="/admin/blog/new" className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white">
          New post
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`rounded-full px-3 py-1 text-sm ${
              filter === f.key ? 'bg-gray-900 text-white' : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {f.label} ({count(f.key)})
          </button>
        ))}
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or tag"
          aria-label="Search posts"
          className="ml-auto w-full rounded border border-gray-300 px-3 py-1.5 text-sm sm:w-60"
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Post</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Publish date</th>
              <th className="px-4 py-3">Last edited</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  {posts.length === 0 ? 'No posts yet. Write your first one.' : 'No post matches.'}
                </td>
              </tr>
            )}
            {!loading &&
              shown.map((post) => (
                <tr key={post._id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {post.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={optimizeImage(post.coverImage, 120)} alt="" className="h-10 w-16 shrink-0 rounded object-cover" />
                      ) : (
                        <span className="h-10 w-16 shrink-0 rounded bg-gray-100" />
                      )}
                      <div className="min-w-0">
                        <Link href={`/admin/blog/${post._id}/edit`} className="font-medium hover:underline">
                          {post.title}
                        </Link>
                        <p className="truncate text-xs text-gray-500">
                          /blog/{post.slug}
                          {post.tags.length > 0 && ` · ${post.tags.map((t) => `#${t}`).join(' ')}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[post.state].className}`}>
                      {BADGE[post.state].label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{post.status === 'published' ? formatDateTime(post.publishedAt) : '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDateTime(post.updatedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {post.state === 'published' && (
                      <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="mr-3 hover:underline">
                        View
                      </a>
                    )}
                    <Link href={`/admin/blog/${post._id}/edit`} className="mr-3 hover:underline">
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(post)} className="text-red-700 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
