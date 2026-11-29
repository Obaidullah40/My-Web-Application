import Section from '@/components/site/Section';
import Reveal from '@/components/site/Reveal';
import type { ProcessStep } from '@/lib/site/types';

export default function Process({ steps }: { steps: ProcessStep[] }) {
  if (steps.length === 0) return null;

  return (
    <Section
      id="process"
      eyebrow="How I work"
      title="A simple process from idea to launch"
      description="Clear steps, regular updates and no surprises."
    >
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Reveal delay={index * 90} className="h-full">
              <div className="gradient-border h-full rounded-2xl border border-site-border bg-site-surface p-6">
                <span className="text-gradient animate-gradient-x text-4xl font-extrabold motion-reduce:animate-none">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-site-muted">{step.description}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
