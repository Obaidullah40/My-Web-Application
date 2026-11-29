'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatMoney, labelize } from '@/lib/format';
import { useAdmin } from '@/components/admin/AuthProvider';
import StatusBadge from '@/components/admin/StatusBadge';
import type { DashboardResponse, DashboardStats } from '@/types/dashboard';

const CARD = 'rounded-lg border border-gray-200 bg-white p-4';

function StatCard({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  tone?: 'good' | 'warn' | 'bad';
}) {
  const color = tone === 'good' ? 'text-green-700' : tone === 'warn' ? 'text-yellow-700' : tone === 'bad' ? 'text-red-700' : '';
  const body = (
    <>
      <p className="text-xs uppercase text-gray-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${color}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`${CARD} block hover:bg-gray-50`}>
      {body}
    </Link>
  ) : (
    <div className={CARD}>{body}</div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">{children}</div>
    </section>
  );
}

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
}

function RevenueChart({ stats }: { stats: DashboardStats }) {
  const { monthlyRevenue, currency } = stats.financial;
  const highest = Math.max(...monthlyRevenue.map((m) => m.amount), 0);

  return (
    <section className="mt-6">
      <h2 className="mb-2 text-lg font-semibold">Monthly revenue (money received)</h2>
      <div className={CARD}>
        {highest <= 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No payments received in the last 12 months.</p>
        ) : (
          <div className="flex h-44 items-end gap-1 sm:gap-2" role="img" aria-label="Revenue for each of the last 12 months">
            {monthlyRevenue.map((m) => {
              const height = m.amount > 0 ? Math.max((m.amount / highest) * 100, 3) : 0;
              return (
                <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end">
                  <p className="mb-1 hidden text-[10px] text-gray-600 sm:block">
                    {m.amount !== 0 ? Math.round(m.amount).toLocaleString('en-US') : ''}
                  </p>
                  <div
                    title={`${monthLabel(m.month)} ${m.month.slice(0, 4)}: ${formatMoney(m.amount, currency)}`}
                    className={`w-full rounded-t ${m.amount < 0 ? 'bg-red-400' : 'bg-blue-700'}`}
                    style={{ height: `${height}%` }}
                  />
                  <p className="mt-1 text-[10px] text-gray-500">{monthLabel(m.month)}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function Recent({
  title,
  href,
  empty,
  children,
  isEmpty,
}: {
  title: string;
  href: string;
  empty: string;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={CARD}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <Link href={href} className="text-sm underline">
          View all
        </Link>
      </div>
      {isEmpty ? <p className="py-4 text-center text-sm text-gray-500">{empty}</p> : <ul className="divide-y divide-gray-100">{children}</ul>}
    </section>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAdmin();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<DashboardResponse>('/dashboard');
      setStats(res.stats);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the dashboard');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const BUTTON = 'rounded border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50';

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-gray-600">Welcome, {user.name}.</p>
        </div>
        <button onClick={load} className={BUTTON}>
          Refresh
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/clients/new" className={BUTTON}>
          Add Client
        </Link>
        <Link href="/admin/projects/new" className={BUTTON}>
          Add Project
        </Link>
        <Link href="/admin/invoices/new" className="rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white">
          Create Invoice
        </Link>
        <Link href="/admin/payments/new" className={BUTTON}>
          Add Payment
        </Link>
        <Link href="/admin/services" className={BUTTON}>
          Add Service
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!stats && !error && <p className="mt-6 text-gray-500">Loading...</p>}

      {stats && (
        <>
          <Group title="Money">
            <StatCard label="Total invoiced" value={formatMoney(stats.financial.totalInvoiced, stats.financial.currency)} hint="Sent invoices only" />
            <StatCard label="Total paid" value={formatMoney(stats.financial.totalPaid, stats.financial.currency)} tone="good" />
            <StatCard
              label="Outstanding"
              value={formatMoney(stats.financial.totalOutstanding, stats.financial.currency)}
              tone={stats.financial.totalOutstanding > 0 ? 'warn' : 'good'}
            />
            <StatCard
              label="This month"
              value={formatMoney(stats.financial.thisMonthRevenue, stats.financial.currency)}
              hint={`Last month: ${formatMoney(stats.financial.lastMonthRevenue, stats.financial.currency)}`}
            />
          </Group>

          <RevenueChart stats={stats} />

          <Group title="Invoices">
            <StatCard label="Total" value={stats.invoices.total} href="/admin/invoices" />
            <StatCard label="Paid" value={stats.invoices.paid} tone="good" href="/admin/invoices" />
            <StatCard label="Partially paid" value={stats.invoices.partiallyPaid} tone="warn" href="/admin/invoices" />
            <StatCard label="Unpaid" value={stats.invoices.unpaid} href="/admin/invoices" />
            <StatCard label="Overdue" value={stats.invoices.overdue} tone={stats.invoices.overdue > 0 ? 'bad' : undefined} href="/admin/invoices" />
          </Group>
          <p className="mt-2 text-xs text-gray-500">
            Also: {stats.invoices.draft} draft and {stats.invoices.cancelled} cancelled (not counted in the money above).
          </p>

          <Group title="Projects">
            <StatCard label="Total" value={stats.projects.total} href="/admin/projects" />
            <StatCard label="Active" value={stats.projects.active} hint="Planning + in progress" href="/admin/projects" />
            <StatCard label="Completed" value={stats.projects.completed} tone="good" href="/admin/projects" />
            <StatCard label="On hold" value={stats.projects.onHold} tone={stats.projects.onHold > 0 ? 'warn' : undefined} href="/admin/projects" />
          </Group>

          <Group title="Clients">
            <StatCard label="Total" value={stats.clients.total} href="/admin/clients" />
            <StatCard label="Active" value={stats.clients.active} tone="good" href="/admin/clients" />
            <StatCard label="Inactive" value={stats.clients.inactive} href="/admin/clients" />
          </Group>

          <Group title="Inquiries">
            <StatCard label="New" value={stats.inquiries.new} tone={stats.inquiries.new > 0 ? 'warn' : undefined} href="/admin/inquiries" />
            <StatCard label="Unread" value={stats.inquiries.unread} tone={stats.inquiries.unread > 0 ? 'bad' : undefined} href="/admin/inquiries" />
            <StatCard label="Total" value={stats.inquiries.total} href="/admin/inquiries" />
          </Group>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Recent title="Recent invoices" href="/admin/invoices" empty="No invoices yet." isEmpty={stats.recent.invoices.length === 0}>
              {stats.recent.invoices.map((invoice) => (
                <li key={invoice._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0">
                    <Link href={`/admin/invoices/${invoice._id}`} className="font-medium hover:underline">
                      {invoice.invoiceNumber}
                    </Link>
                    <p className="truncate text-xs text-gray-500">
                      {invoice.clientName} | {invoice.projectName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p>{formatMoney(invoice.total, invoice.currency)}</p>
                    <StatusBadge status={invoice.status} />
                  </div>
                </li>
              ))}
            </Recent>

            <Recent title="Recent payments" href="/admin/payments" empty="No payments yet." isEmpty={stats.recent.payments.length === 0}>
              {stats.recent.payments.map((payment) => (
                <li key={payment._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0">
                    <Link href={`/admin/invoices/${payment.invoiceId}`} className="font-medium hover:underline">
                      {payment.invoiceNumber || 'Invoice'}
                    </Link>
                    <p className="truncate text-xs text-gray-500">
                      {payment.clientName} | {formatDate(payment.paymentDate)} | {labelize(payment.method)}
                    </p>
                  </div>
                  <p className={`shrink-0 ${payment.amount < 0 ? 'text-red-700' : ''}`}>
                    {formatMoney(payment.amount, stats.financial.currency)}
                    {payment.type === 'reversal' && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700">Reversal</span>}
                  </p>
                </li>
              ))}
            </Recent>

            <Recent title="Recent projects" href="/admin/projects" empty="No projects yet." isEmpty={stats.recent.projects.length === 0}>
              {stats.recent.projects.map((project) => (
                <li key={project._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0">
                    <Link href={`/admin/projects/${project._id}`} className="font-medium hover:underline">
                      {project.name}
                    </Link>
                    <p className="truncate text-xs text-gray-500">{project.clientName}</p>
                  </div>
                  <StatusBadge status={project.status} />
                </li>
              ))}
            </Recent>

            <Recent title="Recent clients" href="/admin/clients" empty="No clients yet." isEmpty={stats.recent.clients.length === 0}>
              {stats.recent.clients.map((client) => (
                <li key={client._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0">
                    <Link href={`/admin/clients/${client._id}`} className="font-medium hover:underline">
                      {client.name}
                    </Link>
                    {client.company && <p className="truncate text-xs text-gray-500">{client.company}</p>}
                  </div>
                  <StatusBadge status={client.status} />
                </li>
              ))}
            </Recent>
          </div>

          <div className="mt-4">
            <Recent title="Recent inquiries" href="/admin/inquiries" empty="No inquiries yet." isEmpty={stats.recent.inquiries.length === 0}>
              {stats.recent.inquiries.map((inquiry) => (
                <li key={inquiry._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <div className="min-w-0">
                    <Link href={`/admin/inquiries/${inquiry._id}`} className={`hover:underline ${inquiry.isRead ? '' : 'font-semibold'}`}>
                      {inquiry.isImportant ? '* ' : ''}
                      {inquiry.name}
                    </Link>
                    <p className="truncate text-xs text-gray-500">
                      {inquiry.service ? `${inquiry.service} | ` : ''}
                      {inquiry.message}
                    </p>
                  </div>
                  <StatusBadge status={inquiry.status} />
                </li>
              ))}
            </Recent>
          </div>


        </>
      )}
    </main>
  );
}
