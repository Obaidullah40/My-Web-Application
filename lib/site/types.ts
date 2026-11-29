// The shapes of the public website content.
// Later these will come from the admin panel (database); for now they come from content.ts.

export interface SocialLink {
  label: string;
  href: string;
}

export interface Stat {
  value: string;
  label: string;
  hint: string;
}

export interface Profile {
  name: string; // shown in the header and hero
  fullName: string; // used for search engines
  role: string;
  headline: string;
  intro: string;
  availability: string;
  location: string;
  email: string;
  phone: string; // for display and tel: links
  whatsapp: string; // digits only, with country code
  resumeUrl: string;
  photo?: string; // optional, for example /profile.jpg placed in client/public
  socials: SocialLink[];
  about: string[];
  stats: Stat[];
}

export interface Skill {
  name: string;
  level: number; // 0 to 100
}

export interface SkillGroup {
  title: string;
  skills: Skill[];
}

export type ServiceIcon = 'code' | 'server' | 'search' | 'wrench';

export interface Service {
  title: string;
  description: string;
  points: string[];
  icon: ServiceIcon;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  description: string;
}

export type ProjectAccent = 'teal' | 'indigo' | 'rose';

export interface SiteProject {
  slug: string;
  name: string;
  tagline: string;
  year: string;
  description: string;
  features: string[];
  technologies: string[];
  liveUrl?: string;
  codeUrl?: string;
  accent: ProjectAccent;
  icon: string; // an emoji, shown when there is no screenshot
  image?: string; // optional single picture (a file in client/public)
  screenshots?: string[]; // pictures uploaded in the admin panel (Cloudinary); the first one is the cover
  clientName?: string; // shown on client work
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  text: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface SiteContent {
  profile: Profile;
  skillGroups: SkillGroup[];
  services: Service[];
  experience: ExperienceItem[];
  projects: SiteProject[];
  process: ProcessStep[];
  testimonials: Testimonial[];
}
