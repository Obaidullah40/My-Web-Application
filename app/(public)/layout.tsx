import type { Metadata, Viewport } from 'next';
import Footer from '@/components/site/Footer';
import Header from '@/components/site/Header';
import ScrollProgress from '@/components/site/ScrollProgress';
import SiteShell from '@/components/site/SiteShell';
import { SITE_URL } from '@/lib/site/config';
import { getSiteContent } from '@/lib/site/getSiteContent';

const TITLE = 'Md Obaidullah | Frontend Developer & MERN Stack Specialist';
const DESCRIPTION =
  'Portfolio of Md Obaidullah, a Frontend and MERN Stack developer based in Dhaka, Bangladesh. Fast, accessible, production-ready web apps with React, Next.js, Node.js, Express and MongoDB.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | Md Obaidullah' },
  description: DESCRIPTION,
  keywords: [
    'Md Obaidullah',
    'Frontend Developer',
    'MERN Stack Developer',
    'Full Stack Developer',
    'React Developer',
    'Next.js Developer',
    'Web Developer Bangladesh',
    'Freelance Developer Dhaka',
  ],
  authors: [{ name: 'Muhammad Obaidullah' }],
  alternates: { canonical: '/', types: { 'application/rss+xml': '/blog/rss.xml' } },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Md Obaidullah',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_US',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Md Obaidullah, Frontend Developer and MERN Stack Specialist' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og.png'] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0a0a14',
};

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'blog', label: 'Blog', href: '/blog' },
  { id: 'contact', label: 'Contact' },
];

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getSiteContent();

  return (
    <SiteShell>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-site-accent px-4 py-2 font-semibold text-site-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Header name={profile.name} nav={NAV} />
      <main id="main">{children}</main>
      <Footer profile={profile} />
    </SiteShell>
  );
}
