// Always this website's own address. Next.js forwards /api to the Express server (next.config.js),
// so the login cookie is set on this domain and the browser sends it back.
const API_URL = '/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// One place for all API calls. credentials: 'include' sends the login cookie.
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Login expired: send the admin back to the login page.
    // (The /auth/* calls handle their own 401, so they are skipped here.)
    if (res.status === 401 && !path.startsWith('/auth/') && typeof window !== 'undefined') {
      window.location.href = '/admin/login';
    }
    // No message from the API usually means it crashed or could not be reached through the
    // /api proxy (wrong BACKEND_URL, server not running). Show the status so it can be traced.
    const fallback =
      res.status >= 500
        ? `The server is not responding (error ${res.status}). Open /api/health on this website to see why.`
        : `Something went wrong (error ${res.status})`;
    throw new ApiError(data.message || fallback, res.status);
  }

  return data as T;
}
