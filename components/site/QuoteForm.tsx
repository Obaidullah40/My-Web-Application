'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/site/Icons';

interface Props {
  email: string;
  services: string[];
}

// Same-site address, forwarded to the Express server by Next.js (next.config.js).
const API_URL = '/api';

// Change these lists to match your prices and how you work. They are saved as plain text,
// so the admin panel shows exactly what the visitor picked.
export const BUDGETS = ['Under $300', '$300 – $1,000', '$1,000 – $3,000', '$3,000 – $5,000', 'Over $5,000', 'Not sure yet'];
export const TIMELINES = ['As soon as possible', 'Within 2 weeks', 'Within 1 month', '1 – 3 months', 'Flexible'];

const INPUT =
  'w-full rounded-xl border border-site-border bg-site-bg px-4 py-3 text-site-text placeholder:text-site-muted/70';
const LABEL = 'mb-1.5 block text-sm font-medium';

type Status = 'idle' | 'sending' | 'sent';

function Choices({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className={LABEL}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value === option;
          return (
            <label
              key={option}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-site-accent ${
                checked
                  ? 'border-site-accent bg-site-accent/15 font-semibold text-site-accent'
                  : 'border-site-border text-site-muted hover:border-site-accent hover:text-site-text'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// "Hire me / Get a quote": a short form that asks for budget and timeline.
// The request lands in the admin panel under Inquiries, marked as a quote request.
export default function QuoteForm({ email, services }: Props) {
  const [name, setName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [message, setMessage] = useState('');
  const [trap, setTrap] = useState(''); // hidden from people; bots fill it
  const openedAt = useRef(Date.now()); // when the form was opened, to tell people from bots
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  // "Get a quote" on a service card opens this page as /hire-me?service=<title>.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('service');
    if (wanted && services.includes(wanted)) setService(wanted);
  }, [services]);

  function validate() {
    if (!name.trim()) return 'Please write your name.';
    if (!fromEmail.trim() && !phone.trim()) return 'Please give an email address or a phone number so I can reply.';
    if (!budget) return 'Please choose a budget (or "Not sure yet").';
    if (!timeline) return 'Please choose when you need it.';
    if (message.trim().length < 5) return 'Please write a few words about your project.';
    return '';
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setError('');
    setStatus('sending');
    try {
      const res = await fetch(`${API_URL}/public/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: 'quote',
          name,
          email: fromEmail,
          phone,
          service,
          budget,
          timeline,
          message,
          trap,
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Could not send your request.');
      }
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      setError(
        err instanceof TypeError
          ? 'Could not reach the server. Please write to me by email instead.'
          : err instanceof Error
            ? err.message
            : 'Could not send your request.'
      );
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-2xl border border-site-border bg-site-surface p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-site-accent/15 text-site-accent">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-2xl font-bold">Thank you, {name.trim().split(/\s+/)[0]}!</h2>
        <p className="mt-2 text-site-muted">
          I got your request. I will look at it and reply with a price and a plan, usually within 24 hours.
        </p>
        <Link
          href="/#projects"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-site-border px-6 py-2.5 text-sm font-semibold transition hover:border-site-accent hover:text-site-accent"
        >
          See my work meanwhile
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-site-border bg-site-surface p-6 sm:p-8" noValidate>
      {error && (
        <p role="alert" className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-name" className={LABEL}>
            Your name *
          </label>
          <input id="quote-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
        </div>
        <div>
          <label htmlFor="quote-service" className={LABEL}>
            What do you need?
          </label>
          <select id="quote-service" value={service} onChange={(e) => setService(e.target.value)} className={INPUT}>
            <option value="">Choose a service (optional)</option>
            {services.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="Something else">Something else</option>
          </select>
        </div>
        <div>
          <label htmlFor="quote-email" className={LABEL}>
            Your email
          </label>
          <input
            id="quote-email"
            type="email"
            autoComplete="email"
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="quote-phone" className={LABEL}>
            Your phone or WhatsApp
          </label>
          <input
            id="quote-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={INPUT}
          />
        </div>
      </div>
      <p className="mt-1 text-xs text-site-muted">Email or phone: one of them is enough.</p>

      <div className="mt-6 space-y-6">
        <Choices name="budget" legend="Your budget *" options={BUDGETS} value={budget} onChange={setBudget} />
        <Choices name="timeline" legend="When do you need it? *" options={TIMELINES} value={timeline} onChange={setTimeline} />
      </div>

      <div className="mt-6">
        <label htmlFor="quote-message" className={LABEL}>
          About your project *
        </label>
        <textarea
          id="quote-message"
          rows={5}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What should it do? Do you have a design or a site you like? Any links help."
          className={INPUT}
        />
      </div>

      {/* Spam trap: hidden from people and screen readers, filled by most bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="quote-trap">Leave this empty</label>
        <input id="quote-trap" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex items-center gap-2 rounded-full bg-site-accent px-6 py-3 font-semibold text-site-bg shadow-glow transition hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="mail" className="h-4 w-4" />
          {status === 'sending' ? 'Sending...' : 'Get my quote'}
        </button>
        <p className="text-xs text-site-muted">
          Free and no obligation. Or write to{' '}
          <a href={`mailto:${email}`} className="underline underline-offset-2">
            {email}
          </a>
        </p>
      </div>
    </form>
  );
}
