import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/site/Icons';
import JsonLd from '@/components/site/JsonLd';
import PostArticle from '@/components/site/PostArticle';
import { socialImage } from '@/lib/images';
import { extractHeadings } from '@/lib/markdown';
import { getPost } from '@/lib/site/blog';
import { SITE_URL } from '@/lib/site/config';
import { getSiteContent } from '@/lib/site/getSiteContent';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPost(slug);
  if (!data) return { title: 'Post not found', robots: { index: false } };
  const { post } = data;
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const images = post.coverImage ? [{ url: socialImage(post.coverImage), width: 1200, height: 630, alt: post.coverAlt || post.title }] : undefined;
  return {
    title,
    description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      url: `/blog/${post.slug}`,
      title,
      description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
      ...(images ? { images } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [data, { profile }] = await Promise.all([getPost(slug), getSiteContent()]);
  if (!data) return notFound();
  const { post, newer, older } = data;

  const url = `${SITE_URL}/blog/${post.slug}`;
  const headings = extractHeadings(post.content);
  const share = [
    { label: 'X', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.seoDescription || post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          url,
          mainEntityOfPage: url,
          keywords: post.tags.join(', '),
          ...(post.coverImage ? { image: socialImage(post.coverImage) } : {}),
          author: { '@type': 'Person', name: profile.fullName, url: SITE_URL },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
          ],
        }}
      />

      <Link href="/blog" className="text-sm font-medium text-site-muted transition hover:text-site-accent">
        &larr; All posts
      </Link>

      <div className="mt-6">
        <PostArticle {...post} headings={headings} />
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-site-border pt-6 text-sm">
        <span className="font-semibold">Share:</span>
        {share.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-site-border bg-site-surface px-4 py-1.5 text-site-muted transition hover:border-site-accent hover:text-site-accent"
          >
            {s.label}
          </a>
        ))}
      </div>

      {(newer || older) && (
        <nav aria-label="More posts" className="mt-10 grid gap-4 sm:grid-cols-2">
          {older ? (
            <Link href={`/blog/${older.slug}`} className="rounded-2xl border border-site-border bg-site-surface p-5 transition hover:border-site-accent">
              <span className="text-xs uppercase tracking-wide text-site-muted">&larr; Previous post</span>
              <span className="mt-1 block font-semibold">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link
              href={`/blog/${newer.slug}`}
              className="rounded-2xl border border-site-border bg-site-surface p-5 text-right transition hover:border-site-accent"
            >
              <span className="text-xs uppercase tracking-wide text-site-muted">Next post &rarr;</span>
              <span className="mt-1 block font-semibold">{newer.title}</span>
            </Link>
          )}
        </nav>
      )}

      <div className="mt-14 rounded-2xl border border-site-border bg-site-surface p-8 text-center">
        <h2 className="text-2xl font-bold">Have a project in mind?</h2>
        <p className="mt-2 text-site-muted">Tell me about your idea and I will reply within 24 hours.</p>
        <Link
          href="/#contact"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-site-accent px-6 py-3 font-semibold text-site-bg shadow-glow transition hover:opacity-90"
        >
          Hire me / Get a quote
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
