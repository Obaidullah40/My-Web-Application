'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';
const MIN_LENGTH = 8;
const MAX_BYTES = 72; // the server's limit (bcrypt reads only the first 72 bytes)

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

function checkNewPassword(current: string, next: string, confirm: string): string {
  if (next.length < MIN_LENGTH) return `New password must be at least ${MIN_LENGTH} characters.`;
  if (new TextEncoder().encode(next).length > MAX_BYTES) return 'New password is too long.';
  if (next.trim() !== next) return 'New password must not start or end with a space.';
  if (next === current) return 'New password must be different from the current one.';
  if (next !== confirm) return 'The two new passwords do not match.';
  return '';
}

export default function AccountPage() {
  const [values, setValues] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function set(key: keyof typeof EMPTY, value: string) {
    setDone(false);
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setDone(false);

    const problem = checkNewPassword(values.currentPassword, values.newPassword, values.confirmPassword);
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    try {
      await api('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
      });
      setValues(EMPTY);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change the password');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1 className="mb-1 text-2xl font-semibold">Account</h1>
      <p className="mb-4 text-sm text-gray-600">
        Change your login password. Every other device where you are logged in will be logged out.
      </p>

      <form onSubmit={handleSubmit} className="max-w-md space-y-4 rounded-lg border border-gray-200 bg-white p-5">
        {error && (
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
            Password changed. Other devices have been logged out; you stay logged in here.
          </p>
        )}

        <h2 className="text-lg font-semibold">Change password</h2>

        <div>
          <label htmlFor="currentPassword" className="mb-1 block text-sm font-medium">
            Current password
          </label>
          <input
            id="currentPassword"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={values.currentPassword}
            onChange={(e) => set('currentPassword', e.target.value)}
            className={INPUT}
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-1 block text-sm font-medium">
            New password
          </label>
          <input
            id="newPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={MIN_LENGTH}
            value={values.newPassword}
            onChange={(e) => set('newPassword', e.target.value)}
            aria-describedby="newPasswordHelp"
            className={INPUT}
          />
          <p id="newPasswordHelp" className="mt-1 text-xs text-gray-500">
            At least {MIN_LENGTH} characters. A long phrase of several words is easy to remember and hard to guess.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium">
            New password again
          </label>
          <input
            id="confirmPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={values.confirmPassword}
            onChange={(e) => set('confirmPassword', e.target.value)}
            className={INPUT}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Show passwords
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Change password'}
        </button>
      </form>
    </main>
  );
}
