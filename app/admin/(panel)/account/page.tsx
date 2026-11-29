'use client';

import { useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { useAdmin } from '@/components/admin/AuthProvider';

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';
const MIN_PASSWORD = 8;

export default function AccountPage() {
  const { user } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (savingRef.current) return;
    setError('');
    setDone('');

    if (newPassword.length < MIN_PASSWORD) {
      setError(`The new password must be at least ${MIN_PASSWORD} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The two new passwords are not the same.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const res = await api<{ message: string }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setDone(res.message || 'Password changed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change the password. Please try again.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <main>
      <h1 className="mb-1 text-2xl font-semibold">Account</h1>
      <p className="mb-4 text-sm text-gray-600">
        Logged in as {user.name} ({user.email})
      </p>

      <form onSubmit={handleSubmit} className="max-w-md space-y-4 rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Change password</h2>
        <p className="text-sm text-gray-600">
          After the change, every other browser or device where you are logged in is logged out.
        </p>

        {error && (
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
            {done}
          </p>
        )}

        <div>
          <label htmlFor="currentPassword" className="mb-1 block text-sm font-medium">
            Current password
          </label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="newPassword" className="mb-1 block text-sm font-medium">
            New password
          </label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD}
            maxLength={72}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">At least {MIN_PASSWORD} characters.</p>
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium">
            New password again
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={INPUT}
          />
        </div>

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
