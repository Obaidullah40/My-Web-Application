import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/site/Icons';
import QuoteForm from '@/components/site/QuoteForm';
import { getSiteContent } from '@/lib/site/getSiteContent';

export const metadata: Metadata = {
  title: 'Hire me / Get a quote',
  description:
    'Tell me about your website or web app, your budget and your timeline. I reply with a price and a plan within 24 hours.',
  alternates: { canonical: '/hire-me' },
};

const PROMISES = [
  'A reply with a price and a plan within 24 hours',
  'A free first call to talk about your idea',
  'Clear milestones and regular updates',
  'No obligation: you decide after the quote',
];

export default async function HireMePage() {
  const { profile, services } = await getSiteContent();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <Link href="/" className="text-sm font-medium text-site-muted transition hover:text-site-accent">
        &larr; Back to home
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-5">
        <header className="lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-site-accent">Hire me</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Get a quote for your project</h1>
          <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-site-accent to-site-accent2" />
          <p className="mt-4 text-lg text-site-muted">
            Tell me what you want to build, your budget and when you need it. It takes about a minute.
          </p>
          {profile.availability && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface px-4 py-1.5 text-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-500" />
              {profile.availability}
            </p>
          )}
          <ul className="mt-8 space-y-3">
            {PROMISES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-site-muted">
                <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-site-accent" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-site-muted">
            Just a question, not a project?{' '}
            <Link href="/#contact" className="underline underline-offset-2 hover:text-site-accent">
              Send a normal message
            </Link>
            .
          </p>
        </header>

        <div className="lg:col-span-3">
          <QuoteForm email={profile.email} services={services.map((service) => service.title)} />
        </div>
      </div>
    </div>
  );
}
