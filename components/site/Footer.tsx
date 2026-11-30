import Link from 'next/link';
import type { Profile } from '@/lib/site/types';

const LINKS = [
  { href: '/#about', label: 'About' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#services', label: 'Services' },
  { href: '/blog', label: 'Blog' },
  { href: '/#contact', label: 'Contact' },
];

export default function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="border-t border-site-border bg-site-surface/60">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold">
            {profile.name}
            <span className="text-site-accent">.dev</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-site-muted">{profile.intro}</p>
        </div>

        <nav aria-label="Footer">
          <p className="text-sm font-semibold uppercase tracking-wide text-site-muted">Quick links</p>
          <ul className="mt-3 space-y-2 text-sm">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-site-muted transition hover:text-site-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-site-muted">Connect</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={`mailto:${profile.email}`} className="break-words text-site-muted transition hover:text-site-accent">
                {profile.email}
              </a>
            </li>
            <li className="text-site-muted">{profile.phone}</li>
            <li className="text-site-muted">{profile.location}</li>
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-site-muted transition hover:text-site-accent"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-site-border py-5 text-center text-xs text-site-muted">
        &copy; {new Date().getFullYear()} {profile.fullName}. All rights reserved.
      </div>
    </footer>
  );
}
