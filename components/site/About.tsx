import Image from 'next/image';
import Section from '@/components/site/Section';
import Icon from '@/components/site/Icons';
import type { Profile } from '@/lib/site/types';

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function About({ profile }: { profile: Profile }) {
  return (
    <Section id="about" eyebrow="About me" title="Building responsive and user-friendly apps" tinted>
      <div className="grid gap-10 lg:grid-cols-3">
        <div className="space-y-4 text-lg text-site-muted lg:col-span-2">
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <aside className="rounded-2xl border border-site-border bg-site-surface p-6">
          <div className="flex items-center gap-4">
            {profile.photo ? (
              <Image
                src={profile.photo}
                alt={profile.name}
                width={72}
                height={72}
                className="h-[72px] w-[72px] rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-br from-site-accent to-site-accent2 text-2xl font-bold text-site-bg"
              >
                {initials(profile.name)}
              </div>
            )}
            <div>
              <p className="text-lg font-bold">{profile.fullName}</p>
              <p className="text-sm text-site-muted">{profile.role}</p>
            </div>
          </div>

          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-center gap-3 text-site-muted">
              <Icon name="pin" className="h-4 w-4 text-site-accent" />
              {profile.location}
            </li>
            <li className="flex items-center gap-3 text-site-muted">
              <Icon name="check" className="h-4 w-4 text-site-accent" />
              {profile.availability}
            </li>
          </ul>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-site-border px-5 py-2.5 text-sm font-semibold transition hover:border-site-accent hover:text-site-accent"
          >
            <Icon name="download" className="h-4 w-4" />
            Download resume
          </a>
        </aside>
      </div>
    </Section>
  );
}
