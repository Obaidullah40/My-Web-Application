'use client';

import ContentManager from '@/components/admin/ContentManager';
import { EXPERIENCE } from '@/lib/contentConfigs';

export default function ExperiencePage() {
  return <ContentManager config={EXPERIENCE} />;
}
