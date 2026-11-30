import Link from 'next/link';
import Icon from '@/components/site/Icons';
import PostCard from '@/components/site/PostCard';
import Section from '@/components/site/Section';
import type { PublicPostSummary } from '@/types/blog';

// "Latest posts" on the home page. Hidden while there is no published post.
export default function LatestPosts({ posts }: { posts: PublicPostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <Section id="blog" eyebrow="Blog" title="Latest writing" description="Notes on building for the web: what I learn, and how I solve problems.">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <PostCard key={post.slug} post={post} index={index} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface px-6 py-3 font-semibold transition hover:border-site-accent hover:text-site-accent"
        >
          All posts
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
}
