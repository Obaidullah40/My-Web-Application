import Reveal from '@/components/site/Reveal';

interface Props {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  tinted?: boolean;
}

// The frame every section of the home page shares.
export default function Section({ id, eyebrow, title, description, children, tinted = false }: Props) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 sm:py-24 ${tinted ? 'bg-site-surface/60' : ''}`}>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-widest text-site-accent">{eyebrow}</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
          <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-site-accent to-site-accent2" />
          {description && <p className="mt-4 max-w-2xl text-lg text-site-muted">{description}</p>}
        </Reveal>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
