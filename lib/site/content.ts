import type { SiteContent } from '@/lib/site/types';

// The content of the public website.
// Collected from the existing portfolio. Edit the text here for now;
// the admin panel (portfolio CMS) will replace this file as the source later.
export const siteContent: SiteContent = {
  profile: {
    name: 'Md Obaidullah',
    fullName: 'Muhammad Obaidullah',
    role: 'Frontend Developer & MERN Stack Specialist',
    headline: 'I build fast, accessible web apps that people enjoy using.',
    intro:
      'I build modern, responsive, and accessible web applications using React, Next.js, Node.js, and Firebase. Passionate about clean code and user-focused design.',
    availability: 'Available for freelance & full-time roles',
    location: 'Dhaka, Bangladesh',
    email: 'sheikhmuhammadobaidullah@gmail.com',
    phone: '+880 1838 113030',
    whatsapp: '8801838113030',
    resumeUrl: '/Resume.pdf',
    photo: '/profile.webp',
    socials: [
      { label: 'GitHub', href: 'https://github.com/Obaidullah40' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/obaidullah30' },
      { label: 'Facebook', href: 'https://facebook.com/MdObaidullah30' },
    ],
    about: [
      'I am a frontend and MERN stack developer who loves shipping polished, accessible products. I focus on clean code, performance, and a delightful interface.',
      'I am Muhammad Obaidullah, a developer based in Dhaka, Bangladesh. I work mainly with React, Next.js and the MERN stack to build full-stack applications, marketing sites and internal tools.',
      'I care about three things: writing clean, maintainable code; shipping interfaces that work for everyone; and getting performance right so users never have to wait. I am open to freelance projects and full-time roles, especially around React, Next.js or full-stack JavaScript.',
    ],
    stats: [
      { value: '3+', label: 'Featured projects', hint: 'Real-world, client-based and personal' },
      { value: '10+', label: 'Technologies', hint: 'MERN, Firebase, Tailwind and more' },
      { value: '4+', label: 'Years of coding', hint: 'Hands-on coding and shipping' },
    ],
  },

  skillGroups: [
    {
      title: 'Frontend',
      skills: [
        { name: 'HTML', level: 95 },
        { name: 'CSS', level: 90 },
        { name: 'JavaScript', level: 85 },
        { name: 'React', level: 90 },
        { name: 'Next.js', level: 80 },
        { name: 'TypeScript', level: 75 },
        { name: 'Tailwind CSS', level: 90 },
      ],
    },
    {
      title: 'Backend',
      skills: [
        { name: 'Node.js', level: 85 },
        { name: 'Express', level: 80 },
      ],
    },
    {
      title: 'Database & Cloud',
      skills: [
        { name: 'MongoDB', level: 80 },
        { name: 'Firebase', level: 80 },
      ],
    },
    {
      title: 'Tools',
      skills: [
        { name: 'Git & GitHub', level: 85 },
        { name: 'VS Code', level: 90 },
      ],
    },
  ],

  services: [
    {
      title: 'Frontend Development',
      description: 'Pixel-perfect, accessible interfaces built with React, Next.js, Tailwind CSS and Framer Motion.',
      points: ['Responsive, mobile-first layouts', 'Reusable component libraries', 'Smooth animations and micro-interactions'],
      icon: 'code',
    },
    {
      title: 'Full-Stack MERN Apps',
      description: 'End-to-end web apps using MongoDB, Express, React and Node.js with secure authentication and APIs.',
      points: ['REST APIs with Express and MongoDB', 'JWT and Firebase authentication with roles', 'Stripe payments and third-party integrations'],
      icon: 'server',
    },
    {
      title: 'Next.js & SEO Sites',
      description: 'Marketing sites, portfolios and dashboards on Next.js with great Lighthouse scores and search visibility.',
      points: ['Server components, SSR and SSG', 'Metadata, Open Graph, sitemap and schema.org', 'Performance and Core Web Vitals tuning'],
      icon: 'search',
    },
    {
      title: 'Bug Fixes & Refactors',
      description: 'Quick, focused work on existing React and Node codebases: bug hunts, audits and refactors.',
      points: ['Clear root-cause diagnosis', 'Minimal-blast-radius fixes', 'Tests and documentation included'],
      icon: 'wrench',
    },
  ],

  experience: [
    {
      role: 'Freelance Web Developer',
      company: 'Self-employed',
      period: '2024 - Present',
      description:
        'Designing and shipping full-stack MERN applications for clients across booking, healthcare and marketplace domains.',
    },
    {
      role: 'Web Development Course',
      company: 'Programming Hero',
      period: '2024',
      description:
        'Intensive hands-on training in modern frontend and full-stack development covering React, Node.js, Express, MongoDB, Firebase and deployment.',
    },
  ],

  projects: [
    {
      slug: 'ahs-properties',
      name: 'AHS Properties',
      tagline: 'Corporate website for AHS Properties & Development Ltd.',
      year: '2026',
      description: 'A corporate website built for AHS Properties & Development Ltd.',
      features: [],
      technologies: [],
      liveUrl: 'https://ahspdl.com',
      clientName: 'AHS Properties & Development Ltd.',
      accent: 'teal',
      icon: '🏢',
    },
    {
      slug: 'ahs-enterprise',
      name: 'AHS Enterprise',
      tagline: 'Website for AHS Enterprise',
      year: '2026',
      description: 'A website built for AHS Enterprise, as a separate project for the same client.',
      features: [],
      technologies: [],
      liveUrl: 'https://ahs-groupbd.com',
      clientName: 'AHS Properties & Development Ltd.',
      accent: 'indigo',
      icon: '🏗️',
    },
    {
      slug: 'garilagbe',
      name: 'GariLagbe',
      tagline: 'Full-stack car rental and job platform',
      year: '2025',
      description:
        'A full-stack platform where users can browse, book and manage cars, and recruiters can post jobs and track applicants. Built with Firebase authentication, JWT-secured APIs and a responsive interface.',
      features: [
        'Browse, book and manage cars',
        'Recruiters can post jobs and track applicants',
        'Firebase authentication',
        'JWT-secured APIs',
        'Responsive interface',
      ],
      technologies: ['React', 'Tailwind CSS', 'DaisyUI', 'Express.js', 'MongoDB', 'Firebase Auth', 'JWT', 'Axios'],
      liveUrl: 'https://assignment-11-garilagbe.web.app',
      codeUrl: 'https://github.com/Obaidullah40/GariLagbe-client',
      accent: 'teal',
      icon: '🚗',
    },
    {
      slug: 'blood-donation',
      name: 'Blood Donation',
      tagline: 'MERN platform connecting donors and recipients',
      year: '2025',
      description:
        'A MERN stack web application that connects blood donors with recipients. Features include dashboards, secure authentication, donation management, blogs and Stripe funding.',
      features: ['Dashboards', 'Secure authentication', 'Donation management', 'Blogs', 'Stripe funding'],
      technologies: ['React', 'Tailwind CSS', 'DaisyUI', 'Express.js', 'MongoDB', 'Firebase Auth', 'Stripe Payments'],
      liveUrl: 'https://blood-donation-91267.web.app/',
      codeUrl: 'https://github.com/Obaidullah40/blood-donation-client',
      accent: 'rose',
      icon: '🩸',
    },
    {
      slug: 'freelance-marketplace',
      name: 'Freelance Task Marketplace',
      tagline: 'Post, browse and bid on freelance tasks',
      year: '2024',
      description:
        'A full-stack freelance marketplace where users can post, browse and bid on tasks. It includes authentication, role-based access and full CRUD operations.',
      features: ['Post, browse and bid on tasks', 'Authentication', 'Role-based access', 'Create, read, update and delete tasks'],
      technologies: ['React', 'Tailwind CSS', 'DaisyUI', 'Firebase Auth', 'Node.js', 'Express.js', 'MongoDB'],
      liveUrl: 'https://a10-freelancemarketplace.web.app/',
      codeUrl: 'https://github.com/Obaidullah40',
      accent: 'indigo',
      icon: '💼',
    },
  ],

  // A simple, general way of working. Change the words to match how you really work.
  process: [
    { title: 'Discover', description: 'We talk about your goals, users, budget and timeline, so the scope is clear before any code is written.' },
    { title: 'Design', description: 'A clean, responsive layout and a clear plan for pages, features and data, shared with you for feedback.' },
    { title: 'Build', description: 'Clean, tested code in small steps, with regular updates so you always see the progress.' },
    { title: 'Launch & support', description: 'Deployment, performance and SEO checks, and help after launch when something needs a change.' },
  ],

  // Add real client words here. The section stays hidden while this list is empty.
  testimonials: [],
};
