'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { downloadCsv } from '@/lib/csv';
import { formatDate, formatMoney, labelize } from '@/lib/format';
import StatusBadge from '@/components/admin/StatusBadge';
import type { Report, ReportResponse } from '@/types/report';

const CARD = 'rounded-lg border border-gray-200 bg-white p-4';
const BUTTON = 'rounded border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50';
const INPUT = 'rounded border border-gray-300 px-2 py-1.5 text-sm';
const TH = 'whitespace-nowrap px-3 py-2 text-left font-medium';
const TH_NUM = 'whitespace-nowrap px-3 py-2 text-right font-medium';
const TD = 'px-3 py-2';
const TD_NUM = 'whitespace-nowrap px-3 py-2 text-right tabular-nums';

type PeriodKey = 'all' | 'thisYear' | 'lastYear' | 'thisMonth' | 'lastMonth' | 'custom';

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'all', label: 'All time' },
  { key: 'thisYear', label: 'This year' },
  { key: 'lastYear', label: 'Last year' },
  { key: 'thisMonth', label: 'This month' },
  { key: 'lastMonth', label: 'Last month' },
  { key: 'custom', label: 'Custom' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const day = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const lastDayOf = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1-12

// The dates (YYYY-MM-DD) of a preset period, in the admin's own calendar.
function periodDates(key: PeriodKey): { from: string; to: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  switch (key) {
    case 'thisYear':
      return { from: day(y, 1, 1), to: day(y, 12, 31) };
    case 'lastYear':
      return { from: day(y - 1, 1, 1), to: day(y - 1, 12, 31) };
    case 'thisMonth':
      return { from: day(y, m, 1), to: day(y, m, lastDayOf(y, m)) };
    case 'lastMonth': {
      const ly = m === 1 ? y - 1 : y;
      const lm = m === 1 ? 12 : m - 1;
      return { from: day(ly, lm, 1), to: day(ly, lm, lastDayOf(ly, lm)) };
    }
    default:
      return { from: '', to: '' };
  }
}

function monthName(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function periodLabel(from: string, to: string) {
  if (!from && !to) return 'all time';
  if (from && to) return `${formatDate(from)} to ${formatDate(to)}`;
  return from ? `from ${formatDate(from)}` : `until ${formatDate(to)}`;
}

function fileSuffix(from: string, to: string) {
  return from || to ? `${from || 'start'}_to_${to || 'today'}` : 'all-time';
}

function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'good' | 'warn' | 'bad' }) {
  const color = tone === 'good' ? 'text-green-700' : tone === 'warn' ? 'text-yellow-700' : tone === 'bad' ? 'text-red-700' : '';
  return (
    <div className={CARD}>
      <p className="text-xs uppercase text-gray-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${color}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function Section({
  title,
  note,
  onExport,
  actions,
  children,
}: {
  title: string;
  note?: string;
  onExport?: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {note && <p className="text-xs text-gray-500">{note}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {actions}
          {onExport && (
            <button type="button" onClick={onExport} className={BUTTON}>
              Download CSV
            </button>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function Table({ children, empty, isEmpty }: { children: React.ReactNode; empty: string; isEmpty: boolean }) {
  return (
    <div className={`${CARD} p-0`}>
      {isEmpty ? (
        <p className="px-4 py-6 text-center text-sm text-gray-500">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">{children}</table>
        </div>
      )}
    </div>
  );
}

export default function ReportsPage() {
  const [period, setPeriod] = useState<PeriodKey>('thisYear');
  const [from, setFrom] = useState(() => periodDates('thisYear').from);
  const [to, setTo] = useState(() => periodDates('thisYear').to);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [overdueOnly, setOverdueOnly] = useState(false);

  const load = useCallback(async (fromDate: string, toDate: string) => {
    setError('');
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const query = params.toString();
      const res = await api<ReportResponse>(`/reports${query ? `?${query}` : ''}`);
      setReport(res.report);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(from, to);
    // Custom dates load when "Show" is pressed, presets load at once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  function choosePeriod(key: PeriodKey) {
    setPeriod(key);
    if (key === 'custom') return;
    const dates = periodDates(key);
    setFrom(dates.from);
    setTo(dates.to);
    load(dates.from, dates.to);
  }

  const currency = report?.currency || 'BDT';
  const money = (n: number) => formatMoney(n, currency);
  const suffix = fileSuffix(from, to);
  const unpaidRows = report ? report.unpaidInvoices.filter((i) => !overdueOnly || i.status === 'overdue') : [];
  const highestMonth = report ? Math.max(0, ...report.monthly.map((m) => Math.max(m.invoiced, m.received))) : 0;

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Reports</h1>
          <p className="text-sm text-gray-600">Income by client and project, unpaid invoices, and monthly totals.</p>
        </div>
        <button type="button" onClick={() => load(from, to)} className={BUTTON}>
          Refresh
        </button>
      </div>

      <div className={`${CARD} mt-4`}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Period">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => choosePeriod(p.key)}
              aria-pressed={period === p.key}
              className={`rounded px-3 py-1.5 text-sm ${
                period === p.key ? 'bg-gray-900 text-white' : 'border border-gray-300 bg-white hover:bg-gray-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <form
            className="mt-3 flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              load(from, to);
            }}
          >
            <div>
              <label htmlFor="from" className="mb-1 block text-xs text-gray-600">
                From
              </label>
              <input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={INPUT} />
            </div>
            <div>
              <label htmlFor="to" className="mb-1 block text-xs text-gray-600">
                To
              </label>
              <input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={INPUT} />
            </div>
            <button type="submit" className="rounded bg-gray-900 px-3 py-1.5 text-sm font-medium text-white">
              Show
            </button>
          </form>
        )}
        <p className="mt-3 text-xs text-gray-500">
          Showing {periodLabel(from, to)}. Invoiced counts invoices by issue date (drafts and cancelled are left out).
          Received counts payments by payment date; a reversed payment reduces the month it was reversed in.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && !report && <p className="mt-6 text-gray-500">Loading...</p>}

      {report && (
        <div className={loading ? 'opacity-60' : ''} aria-busy={loading}>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <Stat label="Invoiced" value={money(report.totals.invoiced)} hint="In this period" />
            <Stat label="Received" value={money(report.totals.received)} hint="In this period" tone="good" />
            <Stat
              label="Still unpaid"
              value={money(report.totals.outstanding)}
              hint="On this period's invoices"
              tone={report.totals.outstanding > 0 ? 'warn' : undefined}
            />
            <Stat
              label="Unpaid today"
              value={money(report.totals.unpaidNow)}
              hint={`${report.totals.unpaidCount} invoice(s), all dates`}
              tone={report.totals.unpaidNow > 0 ? 'warn' : 'good'}
            />
            <Stat
              label="Overdue today"
              value={money(report.totals.overdueNow)}
              hint={`${report.totals.overdueCount} invoice(s)`}
              tone={report.totals.overdueNow > 0 ? 'bad' : 'good'}
            />
          </div>

          <Section
            title="Unpaid and overdue invoices"
            note="As of today, whatever the period above. Most overdue first."
            actions={
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} />
                Overdue only
              </label>
            }
            onExport={() =>
              downloadCsv(
                `${overdueOnly ? 'overdue' : 'unpaid'}-invoices_${new Date().toISOString().slice(0, 10)}.csv`,
                ['Invoice', 'Client', 'Project', 'Issue date', 'Due date', 'Days overdue', 'Status', 'Currency', 'Total', 'Paid', 'Balance due'],
                unpaidRows.map((i) => [
                  i.invoiceNumber,
                  i.clientName,
                  i.projectName,
                  i.issueDate.slice(0, 10),
                  i.dueDate ? i.dueDate.slice(0, 10) : '',
                  i.daysOverdue,
                  labelize(i.status),
                  i.currency,
                  i.total,
                  i.totalPaid,
                  i.balanceDue,
                ])
              )
            }
          >
            <Table isEmpty={unpaidRows.length === 0} empty={overdueOnly ? 'No overdue invoices.' : 'No unpaid invoices. Everything is paid.'}>
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className={TH}>Invoice</th>
                  <th className={TH}>Client</th>
                  <th className={TH}>Due date</th>
                  <th className={TH}>Status</th>
                  <th className={TH_NUM}>Total</th>
                  <th className={TH_NUM}>Balance due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {unpaidRows.map((i) => (
                  <tr key={i._id}>
                    <td className={TD}>
                      <Link href={`/admin/invoices/${i._id}`} className="font-medium hover:underline">
                        {i.invoiceNumber}
                      </Link>
                      {i.projectName && <p className="text-xs text-gray-500">{i.projectName}</p>}
                    </td>
                    <td className={TD}>
                      <Link href={`/admin/clients/${i.clientId}`} className="hover:underline">
                        {i.clientName}
                      </Link>
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>
                      {formatDate(i.dueDate)}
                      {i.daysOverdue > 0 && <p className="text-xs text-red-700">{i.daysOverdue} day(s) late</p>}
                    </td>
                    <td className={TD}>
                      <StatusBadge status={i.status} />
                    </td>
                    <td className={TD_NUM}>{formatMoney(i.total, i.currency)}</td>
                    <td className={`${TD_NUM} font-medium`}>{formatMoney(i.balanceDue, i.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Section>

          <Section
            title="Income by client"
            onExport={() =>
              downloadCsv(
                `income-by-client_${suffix}.csv`,
                ['Client', 'Invoices', `Invoiced (${currency})`, `Received (${currency})`, `Still unpaid (${currency})`],
                report.byClient.map((r) => [r.clientName, r.invoiceCount, r.invoiced, r.received, r.outstanding])
              )
            }
          >
            <Table isEmpty={report.byClient.length === 0} empty="No invoices or payments in this period.">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className={TH}>Client</th>
                  <th className={TH_NUM}>Invoices</th>
                  <th className={TH_NUM}>Invoiced</th>
                  <th className={TH_NUM}>Received</th>
                  <th className={TH_NUM}>Still unpaid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.byClient.map((r) => (
                  <tr key={r.clientId}>
                    <td className={TD}>
                      <Link href={`/admin/clients/${r.clientId}`} className="font-medium hover:underline">
                        {r.clientName}
                      </Link>
                    </td>
                    <td className={TD_NUM}>{r.invoiceCount}</td>
                    <td className={TD_NUM}>{money(r.invoiced)}</td>
                    <td className={`${TD_NUM} text-green-700`}>{money(r.received)}</td>
                    <td className={`${TD_NUM} ${r.outstanding > 0 ? 'text-yellow-700' : ''}`}>{money(r.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Section>

          <Section
            title="Income by project"
            note="An invoice for several projects is split between them, the same way as on the project page."
            onExport={() =>
              downloadCsv(
                `income-by-project_${suffix}.csv`,
                ['Project', 'Client', `Invoiced (${currency})`, `Received (${currency})`, `Still unpaid (${currency})`],
                report.byProject.map((r) => [r.projectName, r.clientName, r.invoiced, r.received, r.outstanding])
              )
            }
          >
            <Table isEmpty={report.byProject.length === 0} empty="No invoices or payments in this period.">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className={TH}>Project</th>
                  <th className={TH_NUM}>Invoiced</th>
                  <th className={TH_NUM}>Received</th>
                  <th className={TH_NUM}>Still unpaid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.byProject.map((r) => (
                  <tr key={r.projectId}>
                    <td className={TD}>
                      <Link href={`/admin/projects/${r.projectId}`} className="font-medium hover:underline">
                        {r.projectName}
                      </Link>
                      {r.clientName && <p className="text-xs text-gray-500">{r.clientName}</p>}
                    </td>
                    <td className={TD_NUM}>{money(r.invoiced)}</td>
                    <td className={`${TD_NUM} text-green-700`}>{money(r.received)}</td>
                    <td className={`${TD_NUM} ${r.outstanding > 0 ? 'text-yellow-700' : ''}`}>{money(r.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Section>

          <Section
            title="Month by month"
            onExport={() =>
              downloadCsv(
                `monthly-income_${suffix}.csv`,
                ['Month', `Invoiced (${currency})`, `Received (${currency})`],
                report.monthly.map((m) => [m.month, m.invoiced, m.received])
              )
            }
          >
            <Table isEmpty={report.monthly.length === 0} empty="Nothing in this period.">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className={TH}>Month</th>
                  <th className={TH_NUM}>Invoiced</th>
                  <th className={TH_NUM}>Received</th>
                  <th className={`${TH} hidden w-1/3 sm:table-cell`}>
                    <span className="sr-only">Chart</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.monthly.map((m) => (
                  <tr key={m.month}>
                    <td className={`${TD} whitespace-nowrap`}>{monthName(m.month)}</td>
                    <td className={TD_NUM}>{money(m.invoiced)}</td>
                    <td className={`${TD_NUM} ${m.received < 0 ? 'text-red-700' : ''}`}>{money(m.received)}</td>
                    <td className={`${TD} hidden sm:table-cell`} aria-hidden="true">
                      <div className="space-y-1">
                        <div
                          className="h-1.5 rounded bg-gray-300"
                          style={{ width: `${highestMonth > 0 ? Math.max(0, (m.invoiced / highestMonth) * 100) : 0}%` }}
                        />
                        <div
                          className="h-1.5 rounded bg-blue-700"
                          style={{ width: `${highestMonth > 0 ? Math.max(0, (m.received / highestMonth) * 100) : 0}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {report.monthly.length > 0 && (
              <p className="mt-1 text-xs text-gray-500">
                <span className="mr-1 inline-block h-2 w-3 rounded bg-gray-300 align-middle" /> Invoiced
                <span className="ml-3 mr-1 inline-block h-2 w-3 rounded bg-blue-700 align-middle" /> Received
              </p>
            )}
          </Section>

          <Section
            title="Year by year"
            onExport={() =>
              downloadCsv(
                `yearly-income_${suffix}.csv`,
                ['Year', `Invoiced (${currency})`, `Received (${currency})`],
                report.yearly.map((y) => [y.year, y.invoiced, y.received])
              )
            }
          >
            <Table isEmpty={report.yearly.length === 0} empty="Nothing in this period.">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  <th className={TH}>Year</th>
                  <th className={TH_NUM}>Invoiced</th>
                  <th className={TH_NUM}>Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.yearly.map((y) => (
                  <tr key={y.year}>
                    <td className={TD}>{y.year}</td>
                    <td className={TD_NUM}>{money(y.invoiced)}</td>
                    <td className={TD_NUM}>{money(y.received)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Section>

          <p className="mt-6 text-xs text-gray-500">
            CSV files open in Excel and Google Sheets. Amounts assume one currency ({currency}).
          </p>
        </div>
      )}
    </main>
  );
}
