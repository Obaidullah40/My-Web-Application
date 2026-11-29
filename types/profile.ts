export interface ProfileSocial {
  label: string;
  href: string;
}

export interface ProfileStat {
  value: string;
  label: string;
  hint: string;
}

// The website profile as edited in the admin panel
export interface WebsiteProfile {
  name: string;
  fullName: string;
  role: string;
  headline: string;
  intro: string;
  availability: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  resumeUrl: string;
  photo: string;
  socials: ProfileSocial[];
  about: string[];
  stats: ProfileStat[];
}

export interface ProfileResponse {
  success: boolean;
  profile: WebsiteProfile;
}
