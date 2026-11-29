'use client';

import ContentManager from '@/components/admin/ContentManager';
import { TESTIMONIALS } from '@/lib/contentConfigs';

export default function TestimonialsPage() {
  return <ContentManager config={TESTIMONIALS} />;
}
