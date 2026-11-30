import Link from 'next/link';
import Section from '@/components/site/Section';
import Icon from '@/components/site/Icons';
import Reveal from '@/components/site/Reveal';
import type { Service } from '@/lib/site/types';

export default function Services({ services }: { services: Service[] }) {
  return (
    <Section
      id="services"
      eyebrow="What I offer"
      title="Services for startups and businesses"
      description="A brand-new product, a marketing site that ranks, or help with an existing codebase: I would love to help."
      tinted
    >
      <div className="grid gap-6 md:grid-cols-2">
        {services.map((service, index) => (
          <Reveal key={service.title} delay={index * 90} className="h-full">
          <div className="gradient-border flex h-full flex-col rounded-2xl border border-site-border bg-site-surface p-6 transition duration-300 hover:-translate-y-1 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-site-accent/20 to-site-accent2/20 text-site-accent">
              <Icon name={service.icon} className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xl font-bold">{service.title}</h3>
            <p className="mt-2 text-site-muted">{service.description}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {service.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-site-muted">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-site-accent" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href={`/hire-me?service=${encodeURIComponent(service.title)}`}
              className="mt-6 inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-site-accent"
            >
              Get a quote
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
