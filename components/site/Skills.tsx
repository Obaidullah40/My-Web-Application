import Reveal from '@/components/site/Reveal';
import Section from '@/components/site/Section';
import type { SkillGroup } from '@/lib/site/types';

export default function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <Section
      id="skills"
      eyebrow="My stack"
      title="Skills and technologies"
      description="The tools I use every day to ship modern web applications."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 90} className="h-full">
          <div className="gradient-border h-full rounded-2xl border border-site-border bg-site-surface p-6">
            <h3 className="text-lg font-bold">{group.title}</h3>
            <ul className="mt-5 space-y-4">
              {group.skills.map((skill) => (
                <li key={skill.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{skill.name}</span>
                    <span className="text-site-muted">{skill.level}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${skill.name} proficiency`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={skill.level}
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-site-surface2"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-site-accent to-site-accent2"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
