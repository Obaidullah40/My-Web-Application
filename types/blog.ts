export type PostStatus = 'draft' | 'published';
// "scheduled" = published with a future date: it appears on the website by itself at that time.
export type PostState = 'draft' | 'scheduled' | 'published';

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt: string;
  tags: string[];
  status: PostStatus;
  publishedAt: string | null;
  seoTitle: string;
  seoDescription: string;
  state: PostState;
  createdAt: string;
  updatedAt: string;
}

export interface PostListResponse {
  success: boolean;
  data: Omit<Post, 'content'>[];
}

export interface PostResponse {
  success: boolean;
  post: Post;
}

// What the editor sends
export type PostPayload = Pick<
  Post,
  'title' | 'slug' | 'excerpt' | 'content' | 'coverImage' | 'coverAlt' | 'tags' | 'status' | 'seoTitle' | 'seoDescription'
> & { publishedAt: string | null };

// ----- what the public website gets -----

export interface PublicPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
}

export interface PublicPost extends PublicPostSummary {
  content: string;
  seoTitle: string;
  seoDescription: string;
}

export interface PublicPostList {
  posts: PublicPostSummary[];
  total: number;
  page: number;
  pages: number;
  tags: { name: string; count: number }[];
}

export interface PublicPostPage {
  post: PublicPost;
  newer: { slug: string; title: string } | null;
  older: { slug: string; title: string } | null;
}
