import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/site/Icons';
import { optimizeImage } from '@/lib/images';
import { getSiteContent } from '@/lib/site/getSiteContent';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getSiteContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: 'Project not found' };
  return {
    title: project.name,
    description: project.description || project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await getSiteContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return notFound();

  const screenshots = project.screenshots ?? [];
  const hasSide = project.technologies.length > 0;

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <Link href="/#projects" className="text-sm font-medium text-site-muted transition hover:text-site-accent">
        &larr; Back to projects
      </Link>

      <header className="mt-6 flex items-start gap-5">
        {project.icon && (
          <span aria-hidden="true" className="text-6xl">
            {project.icon}
          </span>
        )}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-site-accent">
            {project.clientName ? 'Client project' : 'Project'}
            {project.year ? `, ${project.year}` : ''}
          </p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight">{project.name}</h1>
          {project.tagline && <p className="mt-2 text-lg text-site-muted">{project.tagline}</p>}
          {project.clientName && <p className="mt-1 text-sm text-site-muted">For {project.clientName}</p>}
        </div>
      </header>

      <div className="mt-8 flex flex-wrap gap-3">
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-site-accent px-6 py-3 font-semibold text-site-bg shadow-glow transition hover:opacity-90"
          >
            View live site
            <Icon name="external" className="h-4 w-4" />
          </a>
        )}
        {project.codeUrl && (
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface px-6 py-3 font-semibold transition hover:border-site-accent hover:text-site-accent"
          >
            Source code
            <Icon name="external" className="h-4 w-4" />
          </a>
        )}
      </div>

      {screenshots.length > 0 && (
        <section aria-label="Screenshots" className="mt-10 grid gap-4 sm:grid-cols-2">
          {screenshots.map((url, index) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`relative block aspect-video overflow-hidden rounded-xl border border-site-border bg-site-surface ${
                index === 0 && screenshots.length % 2 === 1 ? 'sm:col-span-2' : ''
              }`}
            >
              <Image
                src={optimizeImage(url, 1200)}
                alt={`${project.name} screenshot ${index + 1}`}
                fill
                unoptimized
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </a>
          ))}
        </section>
      )}

      <div className={`mt-12 grid gap-10 ${hasSide ? 'md:grid-cols-3' : ''}`}>
        <section className={hasSide ? 'md:col-span-2' : ''}>
          <h2 className="text-2xl font-bold">Overview</h2>
          <p className="mt-3 text-lg text-site-muted">{project.description}</p>

          {project.features.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-bold">Key features</h2>
              <ul className="mt-4 space-y-3">
                {project.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-site-muted">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-site-accent" />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {hasSide && (
          <aside className="h-fit rounded-2xl border border-site-border bg-site-surface p-6">
            <h2 className="text-lg font-bold">Technologies</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li key={tech} className="rounded-full border border-site-border px-3 py-1 text-sm text-site-muted">
                  {tech}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      <div className="mt-14 rounded-2xl border border-site-border bg-site-surface p-8 text-center">
        <h2 className="text-2xl font-bold">Need something like this?</h2>
        <p className="mt-2 text-site-muted">Tell me about your idea and I will reply within 24 hours.</p>
        <Link
          href="/#contact"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-site-accent px-6 py-3 font-semibold text-site-bg shadow-glow transition hover:opacity-90"
        >
          Hire me / Get a quote
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
