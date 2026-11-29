'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { ProfileResponse, WebsiteProfile } from '@/types/profile';

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';
const SMALL_BUTTON = 'rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50';

const EMPTY: WebsiteProfile = {
  name: '',
  fullName: '',
  role: '',
  headline: '',
  intro: '',
  availability: '',
  location: '',
  email: '',
  phone: '',
  whatsapp: '',
  resumeUrl: '',
  photo: '',
  socials: [],
  about: [],
  stats: [],
};

type TextField = Exclude<keyof WebsiteProfile, 'socials' | 'about' | 'stats'>;

export default function WebsiteProfilePage() {
  const [values, setValues] = useState<WebsiteProfile>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api<ProfileResponse>('/profile');
        setValues(res.profile);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not load the profile');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Copies the text the website shows today into the database, so it can be edited here.
  async function handleImport() {
    setError('');
    setImporting(true);
    try {
      await api('/profile/import-defaults', { method: 'POST' });
      const res = await api<ProfileResponse>('/profile');
      setValues(res.profile);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the website text');
    } finally {
      setImporting(false);
    }
  }

  function change(changes: Partial<WebsiteProfile>) {
    setSaved(false);
    setValues((prev) => ({ ...prev, ...changes }));
  }

  function setText(field: TextField, value: string) {
    change({ [field]: value } as Partial<WebsiteProfile>);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      const res = await api<ProfileResponse>('/profile', {
        method: 'PUT',
        body: JSON.stringify(values),
      });
      setValues(res.profile);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the profile');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-gray-500">Loading...</p>;
  }

  const field = (id: TextField, label: string, props: { placeholder?: string; type?: string } = {}) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={props.type ?? 'text'}
        placeholder={props.placeholder}
        value={values[id]}
        onChange={(e) => setText(id, e.target.value)}
        className={INPUT}
      />
    </div>
  );

  return (
    <main>
      <h1 className="mb-1 text-2xl font-semibold">Website</h1>
      <p className="mb-4 text-sm text-gray-600">
        The text about you on your public website. Changes appear on the website within a minute.
      </p>

      {!values.name && (
        <div className="mb-4 max-w-3xl rounded bg-yellow-50 px-3 py-3 text-sm text-yellow-900">
          <p>Nothing is saved here yet, so the website still shows its built-in text. Load it below to edit it, or fill in the form.</p>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="mt-3 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {importing ? 'Loading...' : "Load the website's current text"}
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-5 rounded-lg border border-gray-200 bg-white p-5">
        {error && (
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
            Saved.
          </p>
        )}

        <h2 className="text-lg font-semibold">Who you are</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('name', 'Name (shown on the website)')}
          {field('fullName', 'Full name (for search engines)')}
        </div>
        {field('role', 'Role', { placeholder: 'Frontend Developer & MERN Stack Specialist' })}
        {field('headline', 'Headline')}
        <div>
          <label htmlFor="intro" className="mb-1 block text-sm font-medium">
            Short intro
          </label>
          <textarea
            id="intro"
            rows={3}
            value={values.intro}
            onChange={(e) => setText('intro', e.target.value)}
            className={INPUT}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('availability', 'Availability', { placeholder: 'Available for freelance and full-time roles' })}
          {field('location', 'Location')}
        </div>

        <h2 className="pt-2 text-lg font-semibold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {field('email', 'Email', { type: 'email' })}
          {field('phone', 'Phone (shown)')}
          {field('whatsapp', 'WhatsApp (digits only)', { placeholder: '8801838113030' })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('resumeUrl', 'Resume link', { placeholder: '/Resume.pdf' })}
          {field('photo', 'Photo link (optional)', { placeholder: '/profile.jpg' })}
        </div>

        <h2 className="pt-2 text-lg font-semibold">Social links</h2>
        <div className="space-y-2">
          {values.socials.map((social, index) => (
            <div key={index} className="grid grid-cols-12 gap-2">
              <input
                aria-label={`Social link ${index + 1} name`}
                placeholder="GitHub"
                value={social.label}
                onChange={(e) =>
                  change({ socials: values.socials.map((s, i) => (i === index ? { ...s, label: e.target.value } : s)) })
                }
                className={`${INPUT} col-span-4`}
              />
              <input
                aria-label={`Social link ${index + 1} address`}
                placeholder="https://github.com/..."
                value={social.href}
                onChange={(e) =>
                  change({ socials: values.socials.map((s, i) => (i === index ? { ...s, href: e.target.value } : s)) })
                }
                className={`${INPUT} col-span-6`}
              />
              <button
                type="button"
                onClick={() => change({ socials: values.socials.filter((_, i) => i !== index) })}
                className="col-span-2 text-sm text-red-700"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => change({ socials: [...values.socials, { label: '', href: '' }] })}
            disabled={values.socials.length >= 10}
            className={SMALL_BUTTON}
          >
            Add social link
          </button>
        </div>

        <h2 className="pt-2 text-lg font-semibold">About text (paragraphs)</h2>
        <div className="space-y-2">
          {values.about.map((paragraph, index) => (
            <div key={index} className="flex gap-2">
              <textarea
                aria-label={`About paragraph ${index + 1}`}
                rows={3}
                value={paragraph}
                onChange={(e) => change({ about: values.about.map((p, i) => (i === index ? e.target.value : p)) })}
                className={INPUT}
              />
              <button
                type="button"
                onClick={() => change({ about: values.about.filter((_, i) => i !== index) })}
                className="self-start text-sm text-red-700"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => change({ about: [...values.about, ''] })}
            disabled={values.about.length >= 6}
            className={SMALL_BUTTON}
          >
            Add paragraph
          </button>
        </div>

        <h2 className="pt-2 text-lg font-semibold">Numbers on the home page (up to 4)</h2>
        <div className="space-y-2">
          {values.stats.map((stat, index) => (
            <div key={index} className="grid grid-cols-12 gap-2">
              <input
                aria-label={`Number ${index + 1} value`}
                placeholder="3+"
                value={stat.value}
                onChange={(e) =>
                  change({ stats: values.stats.map((s, i) => (i === index ? { ...s, value: e.target.value } : s)) })
                }
                className={`${INPUT} col-span-2`}
              />
              <input
                aria-label={`Number ${index + 1} label`}
                placeholder="Featured projects"
                value={stat.label}
                onChange={(e) =>
                  change({ stats: values.stats.map((s, i) => (i === index ? { ...s, label: e.target.value } : s)) })
                }
                className={`${INPUT} col-span-4`}
              />
              <input
                aria-label={`Number ${index + 1} hint`}
                placeholder="Short note"
                value={stat.hint}
                onChange={(e) =>
                  change({ stats: values.stats.map((s, i) => (i === index ? { ...s, hint: e.target.value } : s)) })
                }
                className={`${INPUT} col-span-4`}
              />
              <button
                type="button"
                onClick={() => change({ stats: values.stats.filter((_, i) => i !== index) })}
                className="col-span-2 text-sm text-red-700"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => change({ stats: [...values.stats, { value: '', label: '', hint: '' }] })}
            disabled={values.stats.length >= 4}
            className={SMALL_BUTTON}
          >
            Add number
          </button>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </form>
    </main>
  );
}
