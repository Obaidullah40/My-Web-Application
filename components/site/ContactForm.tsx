'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import Icon from '@/components/site/Icons';

interface Props {
  email: string;
  whatsapp: string; // digits only, with country code
  services: string[];
}

// Same-site address, forwarded to the Express server by Next.js (next.config.js).
const API_URL = '/api';

const INPUT =
  'w-full rounded-xl border border-site-border bg-site-bg px-4 py-3 text-site-text placeholder:text-site-muted/70';

type Status = 'idle' | 'sending' | 'sent';

// Sends the message to the admin panel (Inquiries). WhatsApp is offered as a second way.
export default function ContactForm({ email, whatsapp, services }: Props) {
  const [name, setName] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const openedAt = useRef(Date.now()); // when the form was opened, to tell people from bots
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  function validate() {
    if (!name.trim() || !message.trim()) return 'Please write your name and a short message.';
    if (!fromEmail.trim() && !phone.trim()) return 'Please give an email address or a phone number so I can reply.';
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
          form: 'contact',
          name,
          email: fromEmail,
          phone,
          service: topic,
          message,
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Could not send your message.');
      }
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      setError(
        err instanceof TypeError
          ? 'Could not reach the server. Please try WhatsApp or email instead.'
          : err instanceof Error
            ? err.message
            : 'Could not send your message.'
      );
    }
  }

  function sendWhatsApp() {
    const problem = !name.trim() || !message.trim() ? 'Please write your name and a short message first.' : '';
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    const lines = [`Hi, I am ${name.trim()}.`];
    if (topic) lines.push(`I am interested in: ${topic}`);
    lines.push('', message.trim());
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-2xl border border-site-border bg-site-surface p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-site-accent/15 text-site-accent">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <h3 className="mt-4 text-2xl font-bold">Thank you!</h3>
        <p className="mt-2 text-site-muted">Your message was sent. I will reply as soon as I can, usually within 24 hours.</p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle');
            setName('');
            setFromEmail('');
            setPhone('');
            setTopic('');
            setMessage('');
          }}
          className="mt-6 rounded-full border border-site-border px-6 py-2.5 text-sm font-semibold transition hover:border-site-accent hover:text-site-accent"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-site-border bg-site-surface p-6" noValidate>
      <h3 className="text-xl font-bold">Send me a message</h3>
      <p className="mt-1 text-sm text-site-muted">
        Tell me about your project. I reply within 24 hours. Need a price?{' '}
        <Link href="/hire-me" className="font-medium text-site-accent underline underline-offset-2">
          Get a quote
        </Link>
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">
            Your name *
          </label>
          <input
            id="contact-name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="contact-topic" className="mb-1.5 block text-sm font-medium">
            What do you need?
          </label>
          <select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={INPUT}>
            <option value="">Choose a service (optional)</option>
            {services.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
            Your email
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={fromEmail}
            onChange={(e) => setFromEmail(e.target.value)}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium">
            Your phone or WhatsApp
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={INPUT}
          />
        </div>
      </div>
      <p className="mt-1 text-xs text-site-muted">Email or phone: one of them is enough.</p>

      <div className="mt-4">
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about your project, budget and timeline"
          className={INPUT}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex items-center gap-2 rounded-full bg-site-accent px-6 py-3 font-semibold text-site-bg shadow-glow transition hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="mail" className="h-4 w-4" />
          {status === 'sending' ? 'Sending...' : 'Send message'}
        </button>
        <button
          type="button"
          onClick={sendWhatsApp}
          className="inline-flex items-center gap-2 rounded-full border border-site-border px-6 py-3 font-semibold transition hover:border-site-accent hover:text-site-accent"
        >
          <Icon name="chat" className="h-4 w-4" />
          Send on WhatsApp
        </button>
      </div>
      <p className="mt-4 text-xs text-site-muted">
        Or write to{' '}
        <a href={`mailto:${email}`} className="underline underline-offset-2">
          {email}
        </a>
      </p>
    </form>
  );
}
