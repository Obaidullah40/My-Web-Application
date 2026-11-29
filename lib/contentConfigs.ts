// What each kind of website content looks like in the admin panel.
// ContentManager reads these settings to build the list and the form.

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'list' | 'tags' | 'checkbox';

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[]; // for select
  suggestFrom?: string; // for text: suggest the values already used by this key
  half?: boolean; // show two fields side by side
}

export interface ColumnConfig {
  label: string;
  render: (item: Record<string, unknown>) => string;
}

export interface ContentConfig {
  endpoint: string;
  title: string;
  singular: string;
  description: string;
  emptyHint: string;
  fields: FieldConfig[];
  columns: ColumnConfig[];
  defaults: Record<string, unknown>;
  canImport?: boolean; // the server can copy the website's built-in items into an empty list
}

const s = (value: unknown) => (typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value));

const ORDER_FIELD: FieldConfig = {
  key: 'sortOrder',
  label: 'Order (smaller comes first)',
  type: 'number',
  half: true,
};
const PUBLISHED_FIELD: FieldConfig = { key: 'isPublished', label: 'Show on the website', type: 'checkbox' };

export const SKILLS: ContentConfig = {
  endpoint: '/skills',
  title: 'Skills',
  singular: 'skill',
  description: 'The skills and technologies shown in the Skills section of your website.',
  emptyHint:
    'No skill is saved here yet, so the website still shows its built-in skills. Load them below to edit them, or add your own.',
  fields: [
    { key: 'name', label: 'Name', type: 'text', required: true, placeholder: 'React', half: true },
    {
      key: 'category',
      label: 'Group',
      type: 'text',
      placeholder: 'Frontend',
      help: 'Skills with the same group are shown together.',
      suggestFrom: 'category',
      half: true,
    },
    { key: 'level', label: 'Level (0 to 100)', type: 'number', half: true },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
  columns: [
    { label: 'Skill', render: (i) => s(i.name) },
    { label: 'Group', render: (i) => s(i.category) },
    { label: 'Level', render: (i) => `${s(i.level)}%` },
  ],
  defaults: { name: '', category: '', level: '80', sortOrder: '0', isPublished: true },
  canImport: true,
};

export const SERVICES: ContentConfig = {
  endpoint: '/services',
  title: 'Services',
  singular: 'service',
  description: 'The services shown in the Services section of your website.',
  emptyHint:
    'No service is saved here yet, so the website still shows its built-in services. Load them below to edit them, or add your own.',
  fields: [
    { key: 'title', label: 'Title', type: 'text', required: true, placeholder: 'Frontend Development' },
    { key: 'description', label: 'Short description', type: 'textarea' },
    { key: 'points', label: 'Bullet points (up to 8)', type: 'list' },
    {
      key: 'icon',
      label: 'Icon',
      type: 'select',
      half: true,
      options: [
        { value: 'code', label: 'Code' },
        { value: 'server', label: 'Server' },
        { value: 'search', label: 'Search' },
        { value: 'wrench', label: 'Wrench' },
      ],
    },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
  columns: [
    { label: 'Service', render: (i) => s(i.title) },
    { label: 'Icon', render: (i) => s(i.icon) },
    { label: 'Points', render: (i) => String(Array.isArray(i.points) ? i.points.length : 0) },
  ],
  defaults: { title: '', description: '', points: [], icon: 'code', sortOrder: '0', isPublished: true },
  canImport: true,
};

export const EXPERIENCE: ContentConfig = {
  endpoint: '/experiences',
  title: 'Experience',
  singular: 'experience',
  description: 'Jobs and training shown in the Experience section of your website.',
  emptyHint:
    'No experience is saved here yet, so the website still shows its built-in entries. Load them below to edit them, or add your own.',
  fields: [
    { key: 'role', label: 'Role', type: 'text', required: true, half: true },
    { key: 'company', label: 'Company or school', type: 'text', required: true, half: true },
    { key: 'startDate', label: 'Start', type: 'text', placeholder: '2024 or 2024-05', half: true },
    { key: 'endDate', label: 'End', type: 'text', placeholder: '2025 or 2025-03', half: true },
    { key: 'isCurrent', label: 'I still work here (shows Present)', type: 'checkbox' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'technologies', label: 'Technologies (separate with commas)', type: 'tags' },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
  columns: [
    { label: 'Role', render: (i) => s(i.role) },
    { label: 'Company', render: (i) => s(i.company) },
    {
      label: 'Period',
      render: (i) => `${s(i.startDate)}${i.isCurrent ? ' - Present' : i.endDate ? ` - ${s(i.endDate)}` : ''}`,
    },
  ],
  defaults: {
    role: '',
    company: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    technologies: '',
    sortOrder: '0',
    isPublished: true,
  },
  canImport: true,
};

export const TESTIMONIALS: ContentConfig = {
  endpoint: '/testimonials',
  title: 'Testimonials',
  singular: 'testimonial',
  description: 'What clients say about you. The section stays hidden on the website until you add one.',
  emptyHint: 'No testimonial yet, so the Testimonials section is hidden on your website. Add one when a client gives you kind words.',
  fields: [
    { key: 'name', label: 'Client name', type: 'text', required: true, half: true },
    { key: 'role', label: 'Designation', type: 'text', placeholder: 'CEO', half: true },
    { key: 'company', label: 'Company', type: 'text', half: true },
    { key: 'rating', label: 'Rating (0 to 5, 0 hides it)', type: 'number', half: true },
    { key: 'text', label: 'Testimonial', type: 'textarea', required: true },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
  columns: [
    { label: 'Client', render: (i) => s(i.name) },
    { label: 'Company', render: (i) => s(i.company) },
    { label: 'Words', render: (i) => (s(i.text).length > 60 ? `${s(i.text).slice(0, 60)}...` : s(i.text)) },
  ],
  defaults: { name: '', role: '', company: '', rating: '0', text: '', sortOrder: '0', isPublished: true },
};
