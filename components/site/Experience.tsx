import Reveal from '@/components/site/Reveal';
import Section from '@/components/site/Section';
import type { ExperienceItem } from '@/lib/site/types';

export default function Experience({ items }: { items: ExperienceItem[] }) {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I have been working" tinted>
      <ol className="relative max-w-3xl border-l-2 border-site-border pl-8">
        {items.map((item, index) => (
          <li key={`${item.role}-${item.period}`} className="relative pb-10 last:pb-0">
            <Reveal delay={index * 100}>
            <span
              aria-hidden="true"
              className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-4 border-site-bg bg-site-accent"
            />
            <p className="text-sm font-semibold text-site-accent">{item.period}</p>
            <h3 className="mt-1 text-xl font-bold">{item.role}</h3>
            <p className="text-site-muted">{item.company}</p>
            <p className="mt-3 text-site-muted">{item.description}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
