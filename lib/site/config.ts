const FALLBACK = 'https://md-obaidullah.vercel.app';

// Only a plain web address is accepted: letters, digits, dots, dashes and an optional port.
// Anything else (an empty value, a placeholder, a typo) falls back to the default.
function cleanSiteUrl(value: string | undefined): string {
  const url = (value || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d{1,5})?$/i.test(url)) return url;
  if (url && process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.warn(`[site] NEXT_PUBLIC_SITE_URL is not a valid address (${url}). Using ${FALLBACK} instead.`);
  }
  return FALLBACK;
}

// The address of the public website. Set NEXT_PUBLIC_SITE_URL in client/.env.local
// (for example https://yourname.vercel.app) once you know the real address.
export const SITE_URL = cleanSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
