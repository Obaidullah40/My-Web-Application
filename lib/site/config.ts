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

// On Vercel: the project's main address, which Vercel provides by itself. It is the .vercel.app
// address now, and becomes your own domain once you add one as the production domain.
function vercelProductionUrl(): string | undefined {
  const host = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  return host ? `https://${host}` : undefined;
}

// The address of the public website (search engines, sitemap, social previews).
// Order: NEXT_PUBLIC_SITE_URL if set, otherwise Vercel's main address, otherwise the fallback.
export const SITE_URL = cleanSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || vercelProductionUrl());
