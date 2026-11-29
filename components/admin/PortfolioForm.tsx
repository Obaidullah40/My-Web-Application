'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import ImageUploader from '@/components/admin/ImageUploader';
import { PORTFOLIO_ACCENTS } from '@/types/portfolio';
import type { PortfolioAccent, PortfolioPayload, PortfolioProject, PortfolioScreenshot } from '@/types/portfolio';

interface Props {
  initial?: PortfolioProject;
  submitLabel: string;
  onSubmit: (payload: PortfolioPayload) => Promise<void>;
}

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';

// "My Project 2026" -> "my-project-2026"
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export default function PortfolioForm({ initial, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [tagline, setTagline] = useState(initial?.tagline ?? '');
  const [year, setYear] = useState(initial?.year ?? '');
  const [clientName, setClientName] = useState(initial?.clientName ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [features, setFeatures] = useState<string[]>(initial?.features ?? []);
  const [technologies, setTechnologies] = useState((initial?.technologies ?? []).join(', '));
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? '');
  const [codeUrl, setCodeUrl] = useState(initial?.codeUrl ?? '');
  const [accent, setAccent] = useState<PortfolioAccent>(initial?.accent ?? 'teal');
  const [icon, setIcon] = useState(initial?.icon ?? '');
  const [screenshots, setScreenshots] = useState<PortfolioScreenshot[]>(initial?.screenshots ?? []);
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? '');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        title,
        slug,
        tagline,
        year,
        description,
        features: features.filter((f) => f.trim()),
        technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
        liveUrl,
        codeUrl,
        clientName,
        accent,
        icon,
        screenshots,
        sortOrder: Number(sortOrder) || 0,
        isPublished,
        seoTitle,
        seoDescription,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5 rounded-lg border border-gray-200 bg-white p-5">
      {error && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium">
            Title *
          </label>
          <input id="title" required value={title} onChange={(e) => handleTitleChange(e.target.value)} className={INPUT} />
        </div>
        <div>
          <label htmlFor="slug" className="mb-1 block text-sm font-medium">
            Page address (slug) *
          </label>
          <input
            id="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="my-project"
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">The page will be /projects/{slug || 'my-project'}</p>
        </div>
      </div>

      <div>
        <label htmlFor="tagline" className="mb-1 block text-sm font-medium">
          One-line summary
        </label>
        <input id="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className={INPUT} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="year" className="mb-1 block text-sm font-medium">
            Year
          </label>
          <input id="year" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" className={INPUT} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="clientName" className="mb-1 block text-sm font-medium">
            Client (optional)
          </label>
          <input id="clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} className={INPUT} />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea id="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT} />
      </div>

      <div>
        <p className="mb-1 text-sm font-medium">Key features</p>
        <div className="space-y-2">
          {features.map((feature, index) => (
            <div key={index} className="flex gap-2">
              <input
                aria-label={`Feature ${index + 1}`}
                value={feature}
                onChange={(e) => setFeatures(features.map((f, i) => (i === index ? e.target.value : f)))}
                className={INPUT}
              />
              <button
                type="button"
                onClick={() => setFeatures(features.filter((_, i) => i !== index))}
                className="text-sm text-red-700"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={features.length >= 12}
            onClick={() => setFeatures([...features, ''])}
            className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            Add feature
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="technologies" className="mb-1 block text-sm font-medium">
          Technologies (separate with commas)
        </label>
        <input
          id="technologies"
          value={technologies}
          onChange={(e) => setTechnologies(e.target.value)}
          placeholder="Next.js, Node.js, MongoDB"
          className={INPUT}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="liveUrl" className="mb-1 block text-sm font-medium">
            Live website link
          </label>
          <input id="liveUrl" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." className={INPUT} />
        </div>
        <div>
          <label htmlFor="codeUrl" className="mb-1 block text-sm font-medium">
            Source code link
          </label>
          <input id="codeUrl" value={codeUrl} onChange={(e) => setCodeUrl(e.target.value)} placeholder="https://github.com/..." className={INPUT} />
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium">Screenshots</p>
        <ImageUploader value={screenshots} onChange={setScreenshots} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="accent" className="mb-1 block text-sm font-medium">
            Colour (when there is no picture)
          </label>
          <select id="accent" value={accent} onChange={(e) => setAccent(e.target.value as PortfolioAccent)} className={INPUT}>
            {PORTFOLIO_ACCENTS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="icon" className="mb-1 block text-sm font-medium">
            Emoji icon
          </label>
          <input id="icon" value={icon} onChange={(e) => setIcon(e.target.value)} maxLength={8} placeholder="🏢" className={INPUT} />
        </div>
        <div>
          <label htmlFor="sortOrder" className="mb-1 block text-sm font-medium">
            Order (smaller comes first)
          </label>
          <input id="sortOrder" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={INPUT} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
        Show this project on the website
      </label>

      <details className="rounded border border-gray-200 p-3">
        <summary className="cursor-pointer text-sm font-medium">Search engine text (optional)</summary>
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="seoTitle" className="mb-1 block text-sm">
              SEO title (up to 70 characters)
            </label>
            <input id="seoTitle" maxLength={70} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label htmlFor="seoDescription" className="mb-1 block text-sm">
              SEO description (up to 160 characters)
            </label>
            <textarea
              id="seoDescription"
              rows={2}
              maxLength={160}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={INPUT}
            />
          </div>
        </div>
      </details>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : submitLabel}
        </button>
        <Link href="/admin/portfolio" className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
          Cancel
        </Link>
      </div>
    </form>
  );
}
