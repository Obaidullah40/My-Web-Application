'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { formatDate, labelize } from '@/lib/format';
import { INQUIRY_STATUSES } from '@/types/inquiry';
import type { Inquiry, InquiryResponse, InquiryStatus } from '@/types/inquiry';

// A Bangladesh mobile number written as 01XXXXXXXXX gets the country code for WhatsApp.
function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('01') ? `88${digits}` : digits;
}

const BUTTON = 'rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50';

export default function InquiryDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [error, setError] = useState('');

  const update = useCallback(
    async (changes: Partial<Pick<Inquiry, 'status' | 'isRead' | 'isImportant' | 'isSpam'>>) => {
      setError('');
      try {
        const res = await api<InquiryResponse>(`/inquiries/${id}`, {
          method: 'PUT',
          body: JSON.stringify(changes),
        });
        setInquiry(res.inquiry);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not save the change');
      }
    },
    [id]
  );

  // Open the inquiry and mark it as read.
  useEffect(() => {
    async function load() {
      try {
        const res = await api<InquiryResponse>(`/inquiries/${id}`);
        setInquiry(res.inquiry);
        if (!res.inquiry.isRead) {
          const updated = await api<InquiryResponse>(`/inquiries/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ isRead: true }),
          });
          setInquiry(updated.inquiry);
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not load the inquiry');
      }
    }
    load();
  }, [id]);

  async function handleDelete() {
    if (!inquiry) return;
    if (!window.confirm(`Delete the inquiry from ${inquiry.name}? This cannot be undone.`)) return;
    try {
      await api(`/inquiries/${id}`, { method: 'DELETE' });
      router.push('/admin/inquiries');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the inquiry');
    }
  }

  if (!inquiry) {
    return error ? (
      <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
        {error}
      </p>
    ) : (
      <p className="text-gray-500">Loading...</p>
    );
  }

  const subject = encodeURIComponent(`Re: ${inquiry.service || 'your message'}`);

  return (
    <main>
      <Link href="/admin/inquiries" className="text-sm text-gray-500 hover:underline">
        Back to inquiries
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {inquiry.isImportant ? '* ' : ''}
            {inquiry.name}
          </h1>
          <p className="text-sm text-gray-600">Received {formatDate(inquiry.createdAt)} through the {inquiry.source}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={inquiry.status}
            onChange={(e) => update({ status: e.target.value as InquiryStatus })}
            aria-label="Inquiry status"
            className="rounded border border-gray-300 px-3 py-1.5 text-sm"
          >
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {labelize(s)}
              </option>
            ))}
          </select>
          <button onClick={() => update({ isImportant: !inquiry.isImportant })} className={BUTTON}>
            {inquiry.isImportant ? 'Remove important mark' : 'Mark as important'}
          </button>
          <button onClick={() => update({ isRead: false })} className={BUTTON}>
            Mark as unread
          </button>
          <button
            onClick={handleDelete}
            className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {inquiry.isSpam && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
          <p>This message was flagged as spam. If it is a real person, mark it as not spam.</p>
          <button onClick={() => update({ isSpam: false, isRead: false })} className={BUTTON}>
            Not spam
          </button>
        </div>
      )}

      <div className="mt-4 grid gap-3 rounded-lg border border-gray-200 bg-white p-4 text-sm sm:grid-cols-2">
        <p>
          <span className="text-gray-500">Email: </span>
          {inquiry.email || '—'}
        </p>
        <p>
          <span className="text-gray-500">Phone: </span>
          {inquiry.phone || '—'}
        </p>
        <p>
          <span className="text-gray-500">Service: </span>
          {inquiry.service || '—'}
        </p>
        <p>
          <span className="text-gray-500">Budget: </span>
          {inquiry.budget || '—'}
        </p>
        {(inquiry.timeline || inquiry.source === 'quote page') && (
          <p>
            <span className="text-gray-500">Timeline: </span>
            {inquiry.timeline || '—'}
          </p>
        )}
      </div>

      <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
        <p className="text-xs uppercase text-gray-500">Message</p>
        <p className="mt-2 whitespace-pre-wrap text-gray-800">{inquiry.message}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {inquiry.email && (
          <a href={`mailto:${inquiry.email}?subject=${subject}`} className={BUTTON}>
            Reply by email
          </a>
        )}
        {inquiry.phone && (
          <>
            <a
              href={`https://wa.me/${whatsappNumber(inquiry.phone)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={BUTTON}
            >
              Reply on WhatsApp
            </a>
            <a href={`tel:${inquiry.phone.replace(/\s/g, '')}`} className={BUTTON}>
              Call
            </a>
          </>
        )}
        <Link href="/admin/clients/new" className={BUTTON}>
          Add as client
        </Link>
      </div>
    </main>
  );
}
