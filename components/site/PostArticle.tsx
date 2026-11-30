import Link from 'next/link';
import Markdown, { type MarkdownHeading } from '@/lib/markdown';
import { formatPostDate } from '@/lib/blogText';
import { optimizeImage } from '@/lib/images';

interface Props {
  title: string;
  content: string;
  coverImage?: string;
  coverAlt?: string;
  tags: string[];
  publishedAt?: string | null;
  readingMinutes: number;
  // false in the admin preview, where the tag links would leave the editor
  linkTags?: boolean;
  // a "Contents" list is shown when the post has 3 or more headings
  headings?: MarkdownHeading[];
}

// The body of a blog post page. Shared by the website and the admin preview, so the preview
// shows exactly what visitors will see.
export default function PostArticle({
  title,
  content,
  coverImage,
  coverAlt,
  tags,
  publishedAt,
  readingMinutes,
  linkTags = true,
  headings = [],
}: Props) {
  return (
    <>
      <header>
        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {tags.map((tag) => (
              <li key={tag}>
                {linkTags ? (
                  <Link
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-site-surface2 px-3 py-1 text-xs font-semibold text-site-accent transition hover:bg-site-accent hover:text-site-bg"
                  >
                    #{tag}
                  </Link>
                ) : (
                  <span className="rounded-full bg-site-surface2 px-3 py-1 text-xs font-semibold text-site-accent">#{tag}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title || 'Untitled post'}</h1>
        <p className="mt-4 text-sm text-site-muted">
          {publishedAt ? <time dateTime={publishedAt}>{formatPostDate(publishedAt)}</time> : 'Not published yet'}
          <span aria-hidden="true"> · </span>
          {readingMinutes} min read
        </p>
      </header>

      {coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={optimizeImage(coverImage, 1400)}
          alt={coverAlt || ''}
          fetchPriority="high"
          className="mt-8 aspect-[2/1] w-full rounded-2xl border border-site-border object-cover"
        />
      )}

      {headings.length >= 3 && (
        <details open className="mt-10 rounded-2xl border border-site-border bg-site-surface p-5">
          <summary className="cursor-pointer font-semibold">Contents</summary>
          <ol className="mt-3 space-y-1.5 text-sm">
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
                <a href={`#${h.id}`} className="text-site-muted transition hover:text-site-accent">
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}

      <Markdown source={content} className="md mt-10" />
    </>
  );
}
