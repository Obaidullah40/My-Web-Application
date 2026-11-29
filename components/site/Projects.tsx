import Link from 'next/link';
import Section from '@/components/site/Section';
import ProjectCard from '@/components/site/ProjectCard';
import type { SiteProject } from '@/lib/site/types';

export default function Projects({ projects, githubUrl }: { projects: SiteProject[]; githubUrl?: string }) {
  return (
    <Section
      id="projects"
      eyebrow="Projects"
      title="A selection of my best work"
      description="Real-world, client-based and personal projects, built end to end."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </div>

      {githubUrl && (
        <p className="mt-10 text-center">
          <Link
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-site-accent underline-offset-4 hover:underline"
          >
            See more on GitHub
          </Link>
        </p>
      )}
    </Section>
  );
}
