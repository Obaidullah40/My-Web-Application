import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/site/Icons';
import TechMarquee from '@/components/site/TechMarquee';
import type { Profile } from '@/lib/site/types';

const CODE_STACK = ['React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'Firebase'];

// Small badges floating around the code card: label, position, animation delay
const BADGES = [
  { label: 'React', className: '-left-3 -top-4 sm:-left-6', delay: '0s' },
  { label: 'Node.js', className: '-right-2 top-10 sm:-right-5', delay: '1.2s' },
  { label: 'MongoDB', className: '-bottom-4 left-8 sm:left-14', delay: '2.4s' },
];

export default function Hero({ profile, techs }: { profile: Profile; techs: string[] }) {
  const code = [
    'const developer = {',
    `  name: "${profile.name}",`,
    '  role: "MERN Stack Developer",',
    `  stack: [${CODE_STACK.map((tech) => `"${tech}"`).join(', ')}],`,
    '  open: true,',
    '};',
    '',
    'ship(developer);',
  ].join('\n');

  return (
    <section id="home" className="relative overflow-hidden">
      {/* background: grid and soft coloured glows */}
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[64rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-site-accent/25 to-site-accent2/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-site-accent2/15 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-4 pb-14 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pb-20">
        <div className="animate-fade-up motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface/80 px-4 py-1.5 text-sm text-site-muted backdrop-blur">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
            </span>
            {profile.availability}
          </p>

          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Hi, I am
            <br />
            <span className="text-gradient animate-gradient-x motion-reduce:animate-none">{profile.name}</span>
          </h1>
          <p className="mt-4 text-xl font-semibold sm:text-2xl">{profile.role}</p>
          <p className="mt-4 max-w-xl text-lg text-site-muted">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 rounded-full bg-site-accent px-7 py-3.5 font-semibold text-site-bg shadow-glow transition hover:-translate-y-0.5 hover:opacity-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Hire me / Get a quote
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 rounded-full border border-site-border bg-site-surface/80 px-7 py-3.5 font-semibold backdrop-blur transition hover:border-site-accent hover:text-site-accent"
            >
              View my work
            </Link>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 font-semibold text-site-muted transition hover:text-site-accent"
            >
              <Icon name="download" className="h-4 w-4" />
              Resume
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Social links">
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-site-border bg-site-surface/60 px-4 py-1.5 text-sm text-site-muted transition hover:border-site-accent hover:text-site-accent"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up motion-reduce:animate-none" style={{ animationDelay: '0.15s' }}>
          <div className="relative mx-3 sm:mx-6">
            {BADGES.map((badge) => (
              <span
                key={badge.label}
                aria-hidden="true"
                style={{ animationDelay: badge.delay }}
                className={`absolute z-10 animate-float rounded-xl border border-site-border bg-site-surface px-3 py-1.5 text-xs font-semibold text-site-accent shadow-glow motion-reduce:animate-none ${badge.className}`}
              >
                {badge.label}
              </span>
            ))}

            {profile.photo ? (
              // Portrait in a soft gradient frame (the code card is shown when there is no photo)
              <div className="relative mx-auto w-full max-w-sm sm:max-w-md">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2.25rem] bg-gradient-to-br from-site-accent/40 via-transparent to-site-accent2/40 blur-xl"
                />
                <div className="relative overflow-hidden rounded-[2rem] border border-site-border bg-site-surface p-2 shadow-glow">
                  <Image
                    src={profile.photo}
                    alt={`Portrait of ${profile.fullName}`}
                    width={800}
                    height={800}
                    priority
                    sizes="(min-width: 1024px) 448px, (min-width: 640px) 448px, 90vw"
                    className="aspect-square w-full rounded-[1.6rem] object-cover"
                  />
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-site-border bg-site-surface shadow-glow">
                <div className="flex items-center gap-2 border-b border-site-border bg-site-surface2 px-4 py-3">
                  <span className="h-3 w-3 rounded-full bg-red-400" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400" />
                  <span className="h-3 w-3 rounded-full bg-green-400" />
                  <span className="ml-3 font-mono text-xs text-site-muted">obaidullah.tsx</span>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
                  <code>{code}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
        <dl className="grid gap-4 sm:grid-cols-3">
          {profile.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-site-border bg-site-surface/80 p-5 backdrop-blur"
            >
              <dt className="text-sm text-site-muted">{stat.label}</dt>
              <dd className="text-gradient mt-1 text-4xl font-extrabold">{stat.value}</dd>
              <p className="mt-1 text-sm text-site-muted">{stat.hint}</p>
            </div>
          ))}
        </dl>
      </div>

      <TechMarquee items={techs} />
    </section>
  );
}
