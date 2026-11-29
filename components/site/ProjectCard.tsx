import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/site/Icons';
import { optimizeImage } from '@/lib/images';
import Reveal from '@/components/site/Reveal';
import type { ProjectAccent, SiteProject } from '@/lib/site/types';

// The tint behind the project cover.
const COVER: Record<ProjectAccent, string> = {
  teal: 'from-teal-500/40 via-cyan-500/20 to-transparent',
  indigo: 'from-indigo-500/40 via-violet-500/20 to-transparent',
  rose: 'from-rose-500/40 via-orange-500/20 to-transparent',
};

export default function ProjectCard({ project, index }: { project: SiteProject; index: number }) {
  const shown = project.technologies.slice(0, 6);
  const extra = project.technologies.length - shown.length;
  const cover = project.screenshots?.[0] || project.image;

  return (
    <Reveal delay={index * 100} className="h-full">
      <article className="gradient-border group flex h-full flex-col overflow-hidden rounded-2xl border border-site-border bg-site-surface transition duration-300 hover:-translate-y-1.5 hover:shadow-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${COVER[project.accent]}`}>
          {cover ? (
            <Image
              src={optimizeImage(cover, 900)}
              alt={`Screenshot of ${project.name}`}
              unoptimized={cover.startsWith('https://')}
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <>
              <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
              <div className="relative flex h-full items-center justify-center">
                <span
                  aria-hidden="true"
                  className="text-7xl drop-shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-3 motion-reduce:transition-none"
                >
                  {project.icon}
                </span>
              </div>
            </>
          )}
          <span className="absolute right-3 top-3 rounded-full bg-site-bg/80 px-3 py-1 text-xs font-semibold text-site-muted backdrop-blur">
            {project.year}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-xl font-bold">{project.name}</h3>
          <p className="mt-1 text-sm font-medium text-site-accent">{project.tagline}</p>
          <p className="mt-3 line-clamp-3 text-site-muted">{project.description}</p>

          {shown.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Technologies used in ${project.name}`}>
              {shown.map((tech) => (
                <li key={tech} className="rounded-full bg-site-surface2 px-3 py-1 text-xs font-medium text-site-muted">
                  {tech}
                </li>
              ))}
              {extra > 0 && <li className="px-1 py-1 text-xs text-site-muted">+{extra} more</li>}
            </ul>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-site-accent px-4 py-2 text-sm font-semibold text-site-bg transition hover:opacity-90"
            >
              Details
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-site-muted transition hover:text-site-accent"
              >
                Live
                <Icon name="external" className="h-4 w-4" />
              </a>
            )}
            {project.codeUrl && (
              <a
                href={project.codeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-site-muted transition hover:text-site-accent"
              >
                Code
                <Icon name="external" className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
