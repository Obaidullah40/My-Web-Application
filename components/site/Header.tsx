'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/site/Icons';
import ThemeToggle from '@/components/site/ThemeToggle';

interface NavItem {
  id: string;
  label: string;
  href?: string; // a separate page (like /blog) instead of a section of the home page
}

interface Props {
  name: string;
  nav: NavItem[];
}

export default function Header({ name, nav }: Props) {
  const pathname = usePathname();
  const onHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // Highlight the menu item of the section that is on screen (home page only).
  useEffect(() => {
    if (!onHome) {
      setActive('');
      return undefined;
    }
    const sections = nav
      .filter((item) => !item.href)
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [onHome, nav]);

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (item: NavItem) => (item.href ? pathname.startsWith(item.href) : active === item.id);
  const hrefOf = (item: NavItem) => item.href ?? `/#${item.id}`;

  const linkClass = (item: NavItem) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${
      isActive(item) ? 'bg-site-surface2 text-site-accent' : 'text-site-muted hover:text-site-text'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-site-border/60 bg-site-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
          {/* The logo's "M" is dark, so the dark theme uses a light copy */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={32} height={32} className="h-8 w-8 dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark-light.png" alt="" width={32} height={32} className="hidden h-8 w-8 dark:block" />
          <span>
            {name}
            <span className="text-site-accent">.dev</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.id}
              href={hrefOf(item)}
              aria-current={item.href && isActive(item) ? 'page' : undefined}
              className={linkClass(item)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/#contact"
            className="hidden rounded-full bg-site-accent px-5 py-2.5 text-sm font-semibold text-site-bg shadow-glow transition hover:opacity-90 sm:inline-block"
          >
            Hire me
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-site-border bg-site-surface lg:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-site-border bg-site-bg px-4 pb-4 pt-2 lg:hidden"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.id}>
                <Link
                  href={hrefOf(item)}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-site-muted hover:bg-site-surface2 hover:text-site-text"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-2">
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="block rounded-full bg-site-accent px-5 py-3 text-center text-sm font-semibold text-site-bg"
              >
                Hire me / Get a quote
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
