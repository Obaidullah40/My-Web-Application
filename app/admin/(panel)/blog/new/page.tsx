'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import PostForm from '@/components/admin/PostForm';
import type { PostPayload, PostResponse } from '@/types/blog';

export default function NewPostPage() {
  const router = useRouter();

  // After the first save, keep writing on the post's own edit page.
  async function handleCreate(payload: PostPayload) {
    const res = await api<PostResponse>('/posts', { method: 'POST', body: JSON.stringify(payload) });
    router.replace(`/admin/blog/${res.post._id}/edit?saved=1`);
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">New blog post</h1>
      <PostForm onSubmit={handleCreate} />
    </main>
  );
}
