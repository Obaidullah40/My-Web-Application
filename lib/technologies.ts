export const TECH_GROUPS: { label: string; items: string[] }[] = [
  {
    label: 'Frontend',
    items: [
      'Next.js',
      'React',
      'TypeScript',
      'JavaScript',
      'HTML',
      'CSS',
      'Tailwind CSS',
      'Bootstrap',
      'Redux Toolkit',
      'Vue.js',
      'Nuxt.js',
      'Angular',
      'Vite',
      'Material UI',
      'shadcn/ui',
      'Framer Motion',
    ],
  },
  {
    label: 'Backend',
    items: [
      'Node.js',
      'Express.js',
      'NestJS',
      'REST API',
      'GraphQL',
      'WebSocket',
      'JWT Authentication',
      'PHP',
      'Laravel',
      'Python',
      'Django',
      'FastAPI',
    ],
  },
  {
    label: 'Database',
    items: [
      'MongoDB',
      'Mongoose',
      'MySQL',
      'PostgreSQL',
      'Prisma',
      'Redis',
      'Firebase',
      'Supabase',
      'SQLite',
    ],
  },
  {
    label: 'Server & Hosting',
    items: [
      'Vercel',
      'Netlify',
      'VPS',
      'DigitalOcean',
      'AWS',
      'cPanel',
      'Docker',
      'Nginx',
      'Cloudflare',
      'Linux',
      'GitHub Actions',
      'Domain & DNS',
      'SSL Certificate',
    ],
  },
  {
    label: 'CMS & E-commerce',
    items: ['WordPress', 'WooCommerce', 'Shopify', 'Strapi', 'Sanity'],
  },
  {
    label: 'Payments & Services',
    items: [
      'bKash',
      'Nagad',
      'SSLCommerz',
      'Stripe',
      'Cloudinary',
      'Nodemailer',
      'Google Analytics',
      'Google Maps',
      'SEO',
    ],
  },
  {
    label: 'Tools',
    items: ['Git', 'GitHub', 'Postman', 'Figma', 'ESLint'],
  },
];

export const MAX_TECHS = 30;
export const MAX_TECH_LENGTH = 50;

// Trim the ends and collapse runs of inner whitespace.
export function cleanTech(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function sameTech(a: string, b: string): boolean {
  return cleanTech(a).toLowerCase() === cleanTech(b).toLowerCase();
}
