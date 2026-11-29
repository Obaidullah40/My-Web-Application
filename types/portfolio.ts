export const PORTFOLIO_ACCENTS = ['teal', 'indigo', 'rose'] as const;
export type PortfolioAccent = (typeof PORTFOLIO_ACCENTS)[number];

export interface PortfolioScreenshot {
  url: string;
  caption?: string;
}

export interface PortfolioProject {
  _id: string;
  title: string;
  slug: string;
  tagline: string;
  year: string;
  description: string;
  features: string[];
  technologies: string[];
  liveUrl: string;
  codeUrl: string;
  clientName: string;
  accent: PortfolioAccent;
  icon: string;
  screenshots: PortfolioScreenshot[];
  sortOrder: number;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
}

export interface PortfolioListResponse {
  success: boolean;
  data: PortfolioProject[];
}

export interface PortfolioResponse {
  success: boolean;
  project: PortfolioProject;
}

// What the form sends
export type PortfolioPayload = Omit<PortfolioProject, '_id' | 'createdAt'>;

export interface UploadSignature {
  success: boolean;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
}
