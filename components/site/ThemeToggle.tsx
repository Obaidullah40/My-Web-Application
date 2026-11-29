'use client';

import Icon from '@/components/site/Icons';
import { useTheme } from '@/components/site/SiteShell';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-site-border bg-site-surface text-site-text transition hover:border-site-accent hover:text-site-accent"
    >
      <Icon name={isDark ? 'sun' : 'moon'} />
    </button>
  );
}
