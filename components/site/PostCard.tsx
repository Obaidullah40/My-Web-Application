import Link from 'next/link';
import Reveal from '@/components/site/Reveal';
import { formatPostDate } from '@/lib/blogText';
import { optimizeImage } from '@/lib/images';
import type { PublicPostSummary } from '@/types/blog';

// One post in a list (the blog page and "Latest posts" on the home page).
export default function PostCard({ post, index = 0 }: { post: PublicPostSummary; index?: number }) {
  return (
    <Reveal delay={Math.min(index, 5) * 80} className="h-full">
      <article className="gradient-border group relative flex h-full flex-col overflow-hidden rounded-2xl border border-site-border bg-site-surface transition duration-300 hover:-translate-y-1 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <div className="relative aspect-[2/1] overflow-hidden bg-gradient-to-br from-teal-500/30 via-indigo-500/20 to-transparent">
          {post.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={optimizeImage(post.coverImage, 800)}
              alt={post.coverAlt || ''}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="text-xs text-site-muted">
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            <span aria-hidden="true"> · </span>
            {post.readingMinutes} min read
          </p>
          <h3 className="mt-2 text-xl font-bold leading-snug">
            {/* The whole card is clickable through this link */}
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 hover:text-site-accent">
              {post.title}
            </Link>
          </h3>
          {post.excerpt && <p className="mt-3 line-clamp-3 text-site-muted">{post.excerpt}</p>}
          {post.tags.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-2 pt-5" aria-label="Tags">
              {post.tags.slice(0, 4).map((tag) => (
                <li key={tag} className="rounded-full bg-site-surface2 px-3 py-1 text-xs font-medium text-site-muted">
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </Reveal>
  );
}
