'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAdmin } from '@/components/admin/AuthProvider';

interface NavGroup {
  heading?: string;
  items: { href: string; label: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { href: '/admin/dashboard', label: 'Dashboard' },
      { href: '/admin/clients', label: 'Clients' },
      { href: '/admin/projects', label: 'Projects' },
      { href: '/admin/invoices', label: 'Invoices' },
      { href: '/admin/payments', label: 'Payments' },
    ],
  },
  {
    heading: 'Website',
    items: [
      { href: '/admin/inquiries', label: 'Inquiries' },
      { href: '/admin/portfolio', label: 'Portfolio' },
      { href: '/admin/skills', label: 'Skills' },
      { href: '/admin/services', label: 'Services' },
      { href: '/admin/experience', label: 'Experience' },
      { href: '/admin/testimonials', label: 'Testimonials' },
      { href: '/admin/profile', label: 'Profile' },
    ],
  },
  {
    items: [{ href: '/admin/settings', label: 'Settings' }],
  },
];

function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAdmin();
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="border-b border-gray-200 bg-white md:min-h-screen md:w-56 md:border-b-0 md:border-r">
        <div className="px-4 py-3">
          <p className="text-lg font-semibold">DevLedger</p>
          <p className="text-xs text-gray-500">{user.name}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-0">
          {NAV_GROUPS.map((group, index) => (
            <div key={index} className="flex gap-1 md:flex-col">
              {group.heading && (
                <p className="hidden px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-gray-400 md:block">
                  {group.heading}
                </p>
              )}
              {group.items.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded px-3 py-2 text-sm ${
                      active ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="flex gap-4 px-4 py-3 md:flex-col md:gap-2">
          <Link
            href="/admin/account"
            className={`text-sm underline ${pathname.startsWith('/admin/account') ? 'font-semibold text-gray-900' : 'text-gray-600'}`}
          >
            Change password
          </Link>
          <button onClick={logout} className="text-left text-sm text-gray-600 underline">
            Log out
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Shell>{children}</Shell>
    </AuthProvider>
  );
}
