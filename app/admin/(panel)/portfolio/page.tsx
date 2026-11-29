'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { optimizeImage } from '@/lib/images';
import type { PortfolioListResponse, PortfolioProject } from '@/types/portfolio';

export default function PortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<PortfolioListResponse>('/portfolio-projects');
      setProjects(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Copies the projects the website shows today into the database, so they can be edited here.
  async function handleImport() {
    setError('');
    setImporting(true);
    try {
      await api('/portfolio-projects/import-defaults', { method: 'POST' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the website projects');
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(project: PortfolioProject) {
    if (!window.confirm(`Delete ${project.title} from your website? This cannot be undone.`)) return;
    try {
      await api(`/portfolio-projects/${project._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the project');
    }
  }

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Portfolio</h1>
          <p className="text-sm text-gray-600">The projects shown in the Projects section of your public website.</p>
        </div>
        <Link href="/admin/portfolio/new" className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white">
          Add portfolio project
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && projects.length === 0 && !error && (
        <div className="mt-4 max-w-2xl rounded bg-yellow-50 px-3 py-3 text-sm text-yellow-900">
          <p>
            No project is saved here yet, so the website still shows its built-in projects. Load them below to edit them
            and add screenshots, or add your own.
          </p>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="mt-3 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {importing ? 'Loading...' : "Load the website's current projects"}
          </button>
        </div>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Pictures</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">On website</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading &&
              projects.map((project) => (
                <tr key={project._id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {project.screenshots[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={optimizeImage(project.screenshots[0].url, 120)}
                          alt=""
                          className="h-10 w-14 rounded object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-14 items-center justify-center rounded bg-gray-100 text-xl">
                          {project.icon || '·'}
                        </span>
                      )}
                      <div>
                        <Link href={`/admin/portfolio/${project._id}/edit`} className="font-medium hover:underline">
                          {project.title}
                        </Link>
                        <p className="text-xs text-gray-500">/projects/{project.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{project.year || '—'}</td>
                  <td className="px-4 py-3">{project.screenshots.length}</td>
                  <td className="px-4 py-3">{project.sortOrder}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        project.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {project.isPublished ? 'Shown' : 'Hidden'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {project.isPublished && (
                      <a href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer" className="mr-3 hover:underline">
                        View
                      </a>
                    )}
                    <Link href={`/admin/portfolio/${project._id}/edit`} className="mr-3 hover:underline">
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(project)} className="text-red-700 hover:underline">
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
