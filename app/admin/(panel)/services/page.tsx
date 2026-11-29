'use client';

import ContentManager from '@/components/admin/ContentManager';
import { SERVICES } from '@/lib/contentConfigs';

export default function ServicesPage() {
  return <ContentManager config={SERVICES} />;
}
