import Section from '@/components/site/Section';
import Icon from '@/components/site/Icons';
import ContactForm from '@/components/site/ContactForm';
import type { IconName } from '@/components/site/Icons';
import type { Profile, Service } from '@/lib/site/types';

export default function Contact({ profile, services }: { profile: Profile; services: Service[] }) {
  const telephone = profile.phone.replace(/\s/g, '');

  const items: { icon: IconName; label: string; value: string; href?: string }[] = [
    { icon: 'mail', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: 'chat', label: 'WhatsApp', value: profile.phone, href: `https://wa.me/${profile.whatsapp}` },
    { icon: 'phone', label: 'Phone', value: profile.phone, href: `tel:${telephone}` },
    { icon: 'pin', label: 'Location', value: profile.location },
  ];

  return (
    <Section
      id="contact"
      eyebrow="Get in touch"
      title="Let us build something great together"
      description="Have a project in mind, a role to fill, or just want to say hello? My inbox is always open."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const content = (
              <>
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-site-surface2 text-site-accent">
                  <Icon name={item.icon} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-site-muted">{item.label}</span>
                  <span className="block break-words font-medium">{item.value}</span>
                </span>
              </>
            );
            const base = 'flex items-center gap-4 rounded-2xl border border-site-border bg-site-surface p-4';
            return item.href ? (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`${base} transition hover:border-site-accent`}
              >
                {content}
              </a>
            ) : (
              <div key={item.label} className={base}>
                {content}
              </div>
            );
          })}

          <ul className="flex flex-wrap gap-2 pt-2" aria-label="Social links">
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-site-border px-4 py-1.5 text-sm text-site-muted transition hover:border-site-accent hover:text-site-accent"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <ContactForm
            email={profile.email}
            whatsapp={profile.whatsapp}
            services={services.map((service) => service.title)}
          />
        </div>
      </div>
    </Section>
  );
}
