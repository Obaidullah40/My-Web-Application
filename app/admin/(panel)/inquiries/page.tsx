'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { formatDate, labelize } from '@/lib/format';
import StatusBadge from '@/components/admin/StatusBadge';
import { INQUIRY_STATUSES } from '@/types/inquiry';
import type { Inquiry, InquiryListResponse } from '@/types/inquiry';
import type { Pagination } from '@/types/client';

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [summary, setSummary] = useState({ total: 0, new: 0, unread: 0, spam: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [importantOnly, setImportantOnly] = useState(false);
  const [spamOnly, setSpamOnly] = useState(false);
  const [quoteOnly, setQuoteOnly] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (unreadOnly) params.set('unread', 'true');
      if (importantOnly) params.set('important', 'true');
      if (spamOnly) params.set('spam', 'true');
      if (quoteOnly) params.set('source', 'quote');
      const res = await api<InquiryListResponse>(`/inquiries?${params.toString()}`);
      setInquiries(res.data);
      setPagination(res.pagination);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load inquiries');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, unreadOnly, importantOnly, spamOnly, quoteOnly]);

  useEffect(() => {
    load();
  }, [load]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  return (
    <main>
      <h1 className="text-2xl font-semibold">Inquiries</h1>
      <p className="mt-1 text-sm text-gray-600">
        Messages from the contact form and the Hire me page of your website: {summary.new} new, {summary.unread} unread, {summary.total} in total.
        {summary.spam > 0 && (
          <>
            {' '}
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSpamOnly((value) => !value);
              }}
              className="underline"
            >
              {summary.spam} flagged as spam ({spamOnly ? 'show normal messages' : 'show them'})
            </button>
          </>
        )}
      </p>

      <form onSubmit={handleSearch} className="mt-4 flex flex-wrap items-center gap-2">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search name, email, message or budget"
          aria-label="Search inquiries"
          className="w-full max-w-xs rounded border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          aria-label="Filter by status"
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {labelize(s)}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => {
              setPage(1);
              setUnreadOnly(e.target.checked);
            }}
          />
          Unread only
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={importantOnly}
            onChange={(e) => {
              setPage(1);
              setImportantOnly(e.target.checked);
            }}
          />
          Important only
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={spamOnly}
            onChange={(e) => {
              setPage(1);
              setSpamOnly(e.target.checked);
            }}
          />
          Spam only
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={quoteOnly}
            onChange={(e) => {
              setPage(1);
              setQuoteOnly(e.target.checked);
            }}
          />
          Quote requests only
        </label>
        <button type="submit" className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">
          Search
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading && inquiries.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No inquiries found.
                </td>
              </tr>
            )}
            {!loading &&
              inquiries.map((inquiry) => (
                <tr key={inquiry._id} className="border-b border-gray-100 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(inquiry.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/inquiries/${inquiry._id}`}
                      className={`hover:underline ${inquiry.isRead ? '' : 'font-semibold'}`}
                    >
                      {inquiry.isImportant ? '* ' : ''}
                      {inquiry.name}
                    </Link>
                    <p className="text-xs text-gray-500">{inquiry.email || inquiry.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    {inquiry.service || '—'}
                    {inquiry.source === 'quote page' && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-medium text-blue-700">Quote</span>
                        {inquiry.budget ? ` ${inquiry.budget}` : ''}
                      </p>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-3">
                    <p className="truncate text-gray-700">{inquiry.message}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inquiry.status} />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Page {pagination.page} of {pagination.pages} ({pagination.total} inquiries)
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-gray-300 px-3 py-1.5 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
