'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import PortfolioForm from '@/components/admin/PortfolioForm';
import type { PortfolioPayload, PortfolioProject, PortfolioResponse } from '@/types/portfolio';

export default function EditPortfolioProjectPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api<PortfolioResponse>(`/portfolio-projects/${id}`);
        setProject(res.project);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not load the project');
      }
    }
    load();
  }, [id]);

  async function handleUpdate(payload: PortfolioPayload) {
    await api<PortfolioResponse>(`/portfolio-projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    router.push('/admin/portfolio');
  }

  if (error) {
    return (
      <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!project) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">Edit {project.title}</h1>
      <PortfolioForm initial={project} submitLabel="Save changes" onSubmit={handleUpdate} />
    </main>
  );
}
