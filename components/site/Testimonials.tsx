import Section from '@/components/site/Section';
import type { Testimonial } from '@/lib/site/types';

// Shown only when there is at least one testimonial.
export default function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <Section id="testimonials" eyebrow="Kind words" title="What clients say">
      <div className="grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <figure key={`${item.name}-${item.company}`} className="rounded-2xl border border-site-border bg-site-surface p-6">
            <blockquote className="text-lg text-site-text">{item.text}</blockquote>
            <figcaption className="mt-4 text-sm text-site-muted">
              <span className="font-semibold text-site-text">{item.name}</span>, {item.role}
              {item.company ? `, ${item.company}` : ''}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
