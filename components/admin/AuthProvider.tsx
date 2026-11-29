'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import type { AdminUser, AuthResponse } from '@/types/auth';

interface AuthContextValue {
  user: AdminUser;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Wraps every admin page: checks the login once, then shows the page.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  // Set when the server could not be reached (or failed), so the page is not stuck on "Loading..."
  const [loadError, setLoadError] = useState('');
  const [checking, setChecking] = useState(true);

  const loadUser = useCallback(async () => {
    setChecking(true);
    setLoadError('');
    try {
      const data = await api<AuthResponse>('/auth/me');
      setUser(data.user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // Old or invalid cookie: clear it, then go to login.
        await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
        router.replace('/admin/login');
        return;
      }
      setLoadError(
        err instanceof ApiError && err.status < 500
          ? err.message
          : 'Could not reach the server. Check your internet connection, or the server may be starting up (this can take up to a minute on free hosting).'
      );
    } finally {
      setChecking(false);
    }
  }, [router]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.push('/admin/login');
  }

  if (!user) {
    if (loadError && !checking) {
      return (
        <div className="mx-auto mt-16 max-w-md rounded-lg border border-red-200 bg-white p-6 text-center">
          <p className="text-lg font-semibold text-gray-900">The admin panel could not load</p>
          <p role="alert" className="mt-2 text-sm text-gray-600">
            {loadError}
          </p>
          <button
            type="button"
            onClick={loadUser}
            className="mt-4 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      );
    }
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  return <AuthContext.Provider value={{ user, logout }}>{children}</AuthContext.Provider>;
}

export function useAdmin(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AuthProvider');
  }
  return ctx;
}
