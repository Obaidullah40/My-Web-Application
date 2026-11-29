'use client';

import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import PortfolioForm from '@/components/admin/PortfolioForm';
import type { PortfolioPayload, PortfolioResponse } from '@/types/portfolio';

export default function NewPortfolioProjectPage() {
  const router = useRouter();

  async function handleCreate(payload: PortfolioPayload) {
    await api<PortfolioResponse>('/portfolio-projects', { method: 'POST', body: JSON.stringify(payload) });
    router.push('/admin/portfolio');
  }

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">Add portfolio project</h1>
      <PortfolioForm submitLabel="Create project" onSubmit={handleCreate} />
    </main>
  );
}
