'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { readingMinutes } from '@/lib/blogText';
import { optimizeImage } from '@/lib/images';
import MarkdownEditor from '@/components/admin/MarkdownEditor';
import PostArticle from '@/components/site/PostArticle';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, uploadToCloudinary } from '@/components/admin/ImageUploader';
import type { Post, PostPayload, PostStatus } from '@/types/blog';

interface Props {
  initial?: Post;
  onSubmit: (payload: PostPayload) => Promise<void>;
}

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';

// "My First Post" -> "my-first-post". A Bangla title gives "", and the server then makes an address.
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);

// <input type="datetime-local"> works in the browser's own time, without a time zone.
function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default function PostForm({ initial, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? '');
  const [coverAlt, setCoverAlt] = useState(initial?.coverAlt ?? '');
  const [tags, setTags] = useState((initial?.tags ?? []).join(', '));
  const [publishAt, setPublishAt] = useState(toLocalInput(initial?.publishedAt));
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? '');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState<PostStatus | null>(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [fullPreview, setFullPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);

  const isPublished = initial?.status === 'published';
  const publishIso = fromLocalInput(publishAt);
  const isFuture = publishIso !== null && new Date(publishIso).getTime() > Date.now();
  const tagList = tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Every change marks the form as not saved.
  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setDirty(true);
    };
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    setDirty(true);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleCover(files: FileList | null) {
    const file = files?.[0];
    if (coverRef.current) coverRef.current.value = '';
    if (!file) return;
    setError('');
    if (!IMAGE_TYPES.includes(file.type)) return setError('Please choose a PNG, JPG or WebP picture for the cover.');
    if (file.size > MAX_IMAGE_BYTES) return setError('The cover picture is bigger than 8 MB.');
    setCoverBusy(true);
    try {
      setCoverImage(await uploadToCloudinary(file, 'blog'));
      setDirty(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The upload failed');
    } finally {
      setCoverBusy(false);
    }
  }

  async function save(status: PostStatus) {
    setError('');
    if (!title.trim()) {
      setError('Please give the post a title.');
      return;
    }
    setSaving(status);
    try {
      await onSubmit({
        title,
        slug,
        excerpt,
        content,
        coverImage,
        coverAlt,
        tags: tagList,
        status,
        publishedAt: publishIso,
        seoTitle,
        seoDescription,
      });
      setDirty(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
    } finally {
      setSaving(null);
    }
  }

  // The main button says what will happen.
  let publishLabel = 'Publish now';
  if (isFuture) publishLabel = 'Schedule';
  else if (initial?.state === 'published') publishLabel = 'Update';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save('published');
      }}
      className="space-y-5"
    >
      {error && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-5 rounded-lg border border-gray-200 bg-white p-5">
          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium">
              Title *
            </label>
            <input
              id="title"
              required
              maxLength={150}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className={`${INPUT} text-lg font-semibold`}
            />
          </div>

          <div>
            <label htmlFor="slug" className="mb-1 block text-sm font-medium">
              Page address (slug)
            </label>
            <input
              id="slug"
              value={slug}
              maxLength={100}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
                setDirty(true);
              }}
              placeholder="my-first-post"
              className={INPUT}
            />
            <p className="mt-1 text-xs text-gray-500">
              The page will be /blog/{slug || 'my-first-post'}. English letters, numbers and dashes. Left empty, one is made
              for you. Changing it later breaks links that were already shared.
            </p>
          </div>

          <div>
            <label htmlFor="content" className="mb-1 block text-sm font-medium">
              Post
            </label>
            <MarkdownEditor id="content" value={content} onChange={change(setContent)} />
          </div>

          <div>
            <label htmlFor="excerpt" className="mb-1 block text-sm font-medium">
              Short summary (optional)
            </label>
            <textarea
              id="excerpt"
              rows={2}
              maxLength={300}
              value={excerpt}
              onChange={(e) => change(setExcerpt)(e.target.value)}
              className={INPUT}
            />
            <p className="mt-1 text-xs text-gray-500">
              Shown in the blog list. Left empty, the first lines of the post are used. {excerpt.length}/300
            </p>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-5">
            <p className="text-sm font-semibold">Publishing</p>
            <p className="text-sm text-gray-600">
              {initial?.state === 'scheduled' && 'Scheduled. It appears on the website by itself at the time below.'}
              {initial?.state === 'published' && 'Published. Visible on the website.'}
              {(!initial || initial.state === 'draft') && 'Draft. Only you can see it.'}
            </p>
            <div>
              <label htmlFor="publishAt" className="mb-1 block text-sm font-medium">
                Publish date and time
              </label>
              <input
                id="publishAt"
                type="datetime-local"
                value={publishAt}
                onChange={(e) => change(setPublishAt)(e.target.value)}
                className={INPUT}
              />
              <p className="mt-1 text-xs text-gray-500">
                Empty = right away. A future time schedules the post: it goes live by itself then (within about a minute).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving !== null || coverBusy}
                className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {saving === 'published' ? 'Saving...' : publishLabel}
              </button>
              <button
                type="button"
                disabled={saving !== null || coverBusy}
                onClick={() => save('draft')}
                className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
              >
                {saving === 'draft' ? 'Saving...' : isPublished ? 'Unpublish (to draft)' : 'Save draft'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setFullPreview(true)}
              className="w-full rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Full page preview
            </button>
            {initial?.state === 'published' && (
              <a
                href={`/blog/${initial.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm text-gray-700 underline"
              >
                View on website
              </a>
            )}
            <Link href="/admin/blog" className="block text-center text-sm text-gray-500 hover:underline">
              Back to all posts
            </Link>
          </div>

          <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-5">
            <p className="text-sm font-semibold">Cover picture</p>
            {coverImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(coverImage, 640)} alt="" className="aspect-[2/1] w-full rounded object-cover" />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={coverBusy}
                    onClick={() => coverRef.current?.click()}
                    className="rounded border border-gray-300 px-3 py-1.5 text-xs hover:bg-gray-50"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImage('');
                      setDirty(true);
                    }}
                    className="rounded border border-red-300 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                disabled={coverBusy}
                onClick={() => coverRef.current?.click()}
                className="flex aspect-[2/1] w-full items-center justify-center rounded border-2 border-dashed border-gray-300 text-sm text-gray-500 hover:bg-gray-50"
              >
                {coverBusy ? 'Uploading...' : 'Upload a cover picture'}
              </button>
            )}
            <input
              ref={coverRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              aria-label="Choose a cover picture"
              onChange={(e) => handleCover(e.target.files)}
            />
            <div>
              <label htmlFor="coverAlt" className="mb-1 block text-xs font-medium">
                What the picture shows (for screen readers and search engines)
              </label>
              <input
                id="coverAlt"
                maxLength={160}
                value={coverAlt}
                onChange={(e) => change(setCoverAlt)(e.target.value)}
                className={INPUT}
              />
            </div>
            <p className="text-xs text-gray-500">PNG, JPG or WebP, up to 8 MB. A wide picture (2:1) looks best.</p>
          </div>

          <div className="space-y-2 rounded-lg border border-gray-200 bg-white p-5">
            <label htmlFor="tags" className="block text-sm font-semibold">
              Tags
            </label>
            <input
              id="tags"
              value={tags}
              onChange={(e) => change(setTags)(e.target.value)}
              placeholder="Next.js, Career, Tutorial"
              className={INPUT}
            />
            <p className="text-xs text-gray-500">Separate with commas. At most 10.</p>
            {tagList.length > 0 && (
              <ul className="flex flex-wrap gap-1">
                {tagList.map((tag) => (
                  <li key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <details className="rounded-lg border border-gray-200 bg-white p-5">
            <summary className="cursor-pointer text-sm font-semibold">Search engine text (optional)</summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="seoTitle" className="mb-1 block text-xs">
                  SEO title ({seoTitle.length}/70). Empty = the post title.
                </label>
                <input
                  id="seoTitle"
                  maxLength={70}
                  value={seoTitle}
                  onChange={(e) => change(setSeoTitle)(e.target.value)}
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="seoDescription" className="mb-1 block text-xs">
                  SEO description ({seoDescription.length}/160). Empty = the summary.
                </label>
                <textarea
                  id="seoDescription"
                  rows={3}
                  maxLength={160}
                  value={seoDescription}
                  onChange={(e) => change(setSeoDescription)(e.target.value)}
                  className={INPUT}
                />
              </div>
            </div>
          </details>
        </aside>
      </div>

      {fullPreview && (
        <FullPreview onClose={() => setFullPreview(false)}>
          <PostArticle
            title={title}
            content={content}
            coverImage={coverImage}
            coverAlt={coverAlt}
            tags={tagList}
            publishedAt={publishIso ?? initial?.publishedAt ?? null}
            readingMinutes={readingMinutes(content)}
            linkTags={false}
          />
        </FullPreview>
      )}
    </form>
  );
}

// The post as visitors will see it, over the editor. Light or dark like the website.
function FullPreview({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Post preview" className="fixed inset-0 z-50 flex flex-col bg-black/50">
      <div className="flex items-center justify-between gap-2 bg-gray-900 px-4 py-2 text-sm text-white">
        <span>Preview. This is how the post will look on the website.</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => setDark((d) => !d)} className="rounded border border-gray-600 px-3 py-1">
            {dark ? 'Light' : 'Dark'} theme
          </button>
          <button type="button" onClick={onClose} autoFocus className="rounded bg-white px-3 py-1 text-gray-900">
            Close
          </button>
        </div>
      </div>
      <div className={`site ${dark ? 'dark' : ''} flex-1 overflow-y-auto bg-site-bg text-site-text`}>
        <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">{children}</article>
      </div>
    </div>
  );
}
