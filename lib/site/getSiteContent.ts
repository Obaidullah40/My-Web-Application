import { SERVER_API_URL as API_URL } from '@/lib/backend';
import { siteContent } from '@/lib/site/content';
import type {
  ExperienceItem,
  Profile,
  Service,
  SiteContent,
  SiteProject,
  SkillGroup,
  SocialLink,
  Stat,
  Testimonial,
} from '@/lib/site/types';

type SavedProfile = Partial<Record<keyof Profile, unknown>>;

// The profile saved in the admin panel (Website menu). Null if nothing is saved or the API is not reachable.
async function loadSavedProfile(): Promise<SavedProfile | null> {
  try {
    const res = await fetch(`${API_URL}/public/profile`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as { profile: SavedProfile | null };
    return data.profile ?? null;
  } catch {
    return null;
  }
}

interface Saved<T> {
  configured: boolean; // false while nothing is saved: the website keeps its built-in text
  items: T[];
}

interface SavedContent {
  skillGroups: Saved<SkillGroup>;
  services: Saved<Service>;
  experience: Saved<ExperienceItem>;
  testimonials: Saved<Testimonial>;
}

// Skills, services, experience and testimonials saved in the admin panel.
async function loadSavedContent(): Promise<SavedContent | null> {
  try {
    const res = await fetch(`${API_URL}/public/content`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as SavedContent;
  } catch {
    return null;
  }
}

// Once something is saved, the saved items are used. Until then the built-in ones stay.
function pick<T>(saved: Saved<T> | undefined, fallback: T[]): T[] {
  return saved && saved.configured && Array.isArray(saved.items) ? saved.items : fallback;
}

// The projects saved in the admin panel (Portfolio menu).
// Null when none was ever saved or the API is not reachable, so the built-in projects stay.
async function loadSavedProjects(): Promise<SiteProject[] | null> {
  try {
    const res = await fetch(`${API_URL}/public/portfolio-projects`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as { configured: boolean; projects: SiteProject[] };
    return data.configured && Array.isArray(data.projects) ? data.projects : null;
  } catch {
    return null;
  }
}

function text(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function list<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback;
}

// Saved text wins. Anything left empty keeps the built-in text, so the website is never blank.
function mergeProfile(base: Profile, saved: SavedProfile): Profile {
  return {
    name: text(saved.name, base.name),
    fullName: text(saved.fullName, base.fullName),
    role: text(saved.role, base.role),
    headline: text(saved.headline, base.headline),
    intro: text(saved.intro, base.intro),
    availability: text(saved.availability, base.availability),
    location: text(saved.location, base.location),
    email: text(saved.email, base.email),
    phone: text(saved.phone, base.phone),
    whatsapp: text(saved.whatsapp, base.whatsapp),
    resumeUrl: text(saved.resumeUrl, base.resumeUrl),
    photo: typeof saved.photo === 'string' && saved.photo ? saved.photo : base.photo,
    socials: list<SocialLink>(saved.socials, base.socials),
    about: list<string>(saved.about, base.about),
    stats: list<Stat>(saved.stats, base.stats),
  };
}

// The one place where the website gets its content.
// The profile, projects, skills, services, experience and testimonials come from the admin panel
// once saved there. Anything not saved yet keeps the built-in text from content.ts.
export async function getSiteContent(): Promise<SiteContent> {
  const [savedProfile, savedProjects, savedContent] = await Promise.all([
    loadSavedProfile(),
    loadSavedProjects(),
    loadSavedContent(),
  ]);
  return {
    ...siteContent,
    profile: savedProfile ? mergeProfile(siteContent.profile, savedProfile) : siteContent.profile,
    projects: savedProjects ?? siteContent.projects,
    skillGroups: pick(savedContent?.skillGroups, siteContent.skillGroups),
    services: pick(savedContent?.services, siteContent.services),
    experience: pick(savedContent?.experience, siteContent.experience),
    testimonials: pick(savedContent?.testimonials, siteContent.testimonials),
  };
}
