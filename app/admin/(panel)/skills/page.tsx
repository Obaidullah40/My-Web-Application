'use client';

import ContentManager from '@/components/admin/ContentManager';
import { SKILLS } from '@/lib/contentConfigs';

export default function SkillsPage() {
  return <ContentManager config={SKILLS} />;
}
