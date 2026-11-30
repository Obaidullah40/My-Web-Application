'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import PostForm from '@/components/admin/PostForm';
import type { Post, PostPayload, PostResponse } from '@/types/blog';

const NOTICE: Record<Post['state'], string> = {
  draft: 'Saved as a draft.',
  scheduled: 'Scheduled.',
  published: 'Published.',
};

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api<PostResponse>(`/posts/${id}`);
        setPost(res.post);
        if (searchParams.get('saved')) setNotice(NOTICE[res.post.state]);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not load the post');
      }
    }
    load();
  }, [id, searchParams]);

  async function handleUpdate(payload: PostPayload) {
    const res = await api<PostResponse>(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    setPost(res.post);
    setNotice(
      res.post.state === 'scheduled'
        ? `Scheduled for ${formatDateTime(res.post.publishedAt)}.`
        : NOTICE[res.post.state]
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!post) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">Edit post</h1>
      {notice && (
        <p role="status" className="mb-4 rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          {notice}
        </p>
      )}
      {/* key: after a save the form starts again from what the server stored */}
      <PostForm key={post.updatedAt} initial={post} onSubmit={handleUpdate} />
    </main>
  );
}
