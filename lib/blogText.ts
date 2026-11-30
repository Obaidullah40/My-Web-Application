// Same rule as the server (services/postText.js): about 200 words a minute, at least 1.
export function readingMinutes(markdown: string): number {
  const words = markdown.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / 200));
}

// "2026-07-02T09:30:00.000Z" -> "2 July 2026". Fixed to Dhaka time so the server and the browser agree.
export function formatPostDate(value: string | null | undefined): string {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
}
