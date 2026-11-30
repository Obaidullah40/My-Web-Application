import type { Metadata } from 'next';
import Link from 'next/link';
import PostCard from '@/components/site/PostCard';
import { getPosts } from '@/lib/site/blog';

const PER_PAGE = 9;
const DESCRIPTION = 'Articles by Md Obaidullah on React, Next.js, Node.js, MongoDB and building web apps that work.';

interface Props {
  searchParams: Promise<{ tag?: string | string[]; page?: string | string[] }>;
}

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

function readParams(raw: Awaited<Props['searchParams']>) {
  const tag = one(raw.tag).trim().slice(0, 30);
  const page = Math.min(Math.max(parseInt(one(raw.page), 10) || 1, 1), 1000);
  return { tag, page };
}

function pageHref(tag: string, page: number) {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : '/blog';
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { tag, page } = readParams(await searchParams);
  const title = tag ? `Posts tagged #${tag}` : 'Blog';
  return {
    title: page > 1 ? `${title} (page ${page})` : title,
    description: DESCRIPTION,
    alternates: {
      canonical: pageHref(tag, page),
      types: { 'application/rss+xml': '/blog/rss.xml' },
    },
    openGraph: { type: 'website', url: pageHref(tag, page), title: `${title} | Md Obaidullah`, description: DESCRIPTION },
  };
}

export default async function BlogPage({ searchParams }: Props) {
  const { tag, page } = readParams(await searchParams);
  const { posts, pages, tags, total } = await getPosts({ page, limit: PER_PAGE, tag });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-site-accent">Blog</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {tag ? (
            <>
              Posts tagged <span className="text-gradient">#{tag}</span>
            </>
          ) : (
            'Writing'
          )}
        </h1>
        <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-site-accent to-site-accent2" />
        <p className="mt-4 text-lg text-site-muted">{DESCRIPTION}</p>
      </header>

      {tags.length > 0 && (
        <nav aria-label="Filter by tag" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/blog"
                aria-current={!tag ? 'page' : undefined}
                className={`inline-block rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  !tag ? 'bg-site-accent text-site-bg' : 'border border-site-border bg-site-surface text-site-muted hover:text-site-accent'
                }`}
              >
                All
              </Link>
            </li>
            {tags.map((t) => {
              const active = t.name.toLowerCase() === tag.toLowerCase();
              return (
                <li key={t.name}>
                  <Link
                    href={pageHref(t.name, 1)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-block rounded-full px-4 py-1.5 text-sm font-medium transition ${
                      active
                        ? 'bg-site-accent text-site-bg'
                        : 'border border-site-border bg-site-surface text-site-muted hover:text-site-accent'
                    }`}
                  >
                    #{t.name} <span className="opacity-70">{t.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {posts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-site-border bg-site-surface p-10 text-center">
          <p className="text-lg font-semibold">{tag || page > 1 ? 'No posts here.' : 'The first post is on its way.'}</p>
          {(tag || page > 1) && (
            <Link href="/blog" className="mt-3 inline-block text-site-accent underline">
              See all posts
            </Link>
          )}
        </div>
      ) : (
        <>
          <p className="sr-only" role="status">
            {total} posts
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <PostCard key={post.slug} post={post} index={index} />
            ))}
          </div>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-3">
          {page > 1 ? (
            <Link href={pageHref(tag, page - 1)} rel="prev" className="rounded-full border border-site-border bg-site-surface px-5 py-2 font-medium hover:text-site-accent">
              &larr; Newer
            </Link>
          ) : (
            <span className="px-5 py-2 text-site-muted opacity-50">&larr; Newer</span>
          )}
          <span className="text-sm text-site-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={pageHref(tag, page + 1)} rel="next" className="rounded-full border border-site-border bg-site-surface px-5 py-2 font-medium hover:text-site-accent">
              Older &rarr;
            </Link>
          ) : (
            <span className="px-5 py-2 text-site-muted opacity-50">Older &rarr;</span>
          )}
        </nav>
      )}
    </div>
  );
}
