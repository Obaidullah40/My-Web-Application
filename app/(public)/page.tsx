import About from '@/components/site/About';
import Contact from '@/components/site/Contact';
import Experience from '@/components/site/Experience';
import Hero from '@/components/site/Hero';
import JsonLd from '@/components/site/JsonLd';
import Process from '@/components/site/Process';
import Projects from '@/components/site/Projects';
import Services from '@/components/site/Services';
import Skills from '@/components/site/Skills';
import Testimonials from '@/components/site/Testimonials';
import { SITE_URL } from '@/lib/site/config';
import { getSiteContent } from '@/lib/site/getSiteContent';

export default async function HomePage() {
  const { profile, skillGroups, services, experience, projects, process, testimonials } = await getSiteContent();
  const github = profile.socials.find((social) => social.label === 'GitHub');

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.fullName,
          alternateName: profile.name,
          jobTitle: profile.role,
          url: SITE_URL,
          email: profile.email,
          telephone: profile.phone,
          address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
          sameAs: profile.socials.map((social) => social.href),
          knowsAbout: skillGroups.flatMap((group) => group.skills.map((skill) => skill.name)),
        }}
      />
      <Hero profile={profile} techs={skillGroups.flatMap((group) => group.skills.map((skill) => skill.name))} />
      <About profile={profile} />
      {skillGroups.length > 0 && <Skills groups={skillGroups} />}
      {experience.length > 0 && <Experience items={experience} />}
      <Projects projects={projects} githubUrl={github?.href} />
      {services.length > 0 && <Services services={services} />}
      <Process steps={process} />
      <Testimonials items={testimonials} />
      <Contact profile={profile} services={services} />
    </>
  );
}
