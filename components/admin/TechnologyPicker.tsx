'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { MAX_TECHS, MAX_TECH_LENGTH, TECH_GROUPS, cleanTech, sameTech } from '@/lib/technologies';

interface Props {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}

interface TechnologiesResponse {
  success: boolean;
  technologies: string[];
}

const ALL_PRESETS = TECH_GROUPS.flatMap((group) => group.items);

export default function TechnologyPicker({ value, onChange, disabled = false }: Props) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState('');
  const [usedBefore, setUsedBefore] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadUsedBefore() {
      try {
        const res = await api<TechnologiesResponse>('/projects/technologies');
        if (cancelled) return;
        const extra: string[] = [];
        (res.technologies ?? []).forEach((raw) => {
          const name = cleanTech(String(raw));
          if (!name) return;
          if (ALL_PRESETS.some((preset) => sameTech(preset, name))) return;
          if (extra.some((existing) => sameTech(existing, name))) return;
          extra.push(name);
        });
        setUsedBefore(extra);
      } catch {
        // Not fatal: the picker still works with the presets alone.
      }
    }

    loadUsedBefore();
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    if (usedBefore.length === 0) return TECH_GROUPS;
    return [...TECH_GROUPS, { label: 'Used before', items: usedBefore }];
  }, [usedBefore]);

  const needle = query.trim().toLowerCase();
  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({
          label: group.label,
          items: needle ? group.items.filter((item) => item.toLowerCase().includes(needle)) : group.items,
        }))
        .filter((group) => group.items.length > 0),
    [groups, needle],
  );

  const atLimit = value.length >= MAX_TECHS;

  function toggle(name: string) {
    if (disabled) return;
    if (value.some((item) => sameTech(item, name))) {
      onChange(value.filter((item) => !sameTech(item, name)));
      return;
    }
    if (value.length >= MAX_TECHS) {
      setDraftError(`You can select up to ${MAX_TECHS} technologies.`);
      return;
    }
    setDraftError('');
    onChange([...value, name]);
  }

  function addOther() {
    if (disabled) return;

    const cleaned = cleanTech(draft);
    if (!cleaned) return;

    if (cleaned.length > MAX_TECH_LENGTH) {
      setDraftError(`Technology names can be at most ${MAX_TECH_LENGTH} characters.`);
      return;
    }

    if (value.some((item) => sameTech(item, cleaned))) {
      setDraftError('');
      setDraft('');
      return;
    }

    if (value.length >= MAX_TECHS) {
      setDraftError(`You can select up to ${MAX_TECHS} technologies.`);
      return;
    }

    const preset = groups.flatMap((group) => group.items).find((item) => sameTech(item, cleaned));
    onChange([...value, preset ?? cleaned]);
    setDraft('');
    setDraftError('');
  }

  return (
    <div className="space-y-4 rounded border border-gray-200 p-3">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Selected</p>
        {value.length === 0 ? (
          <p className="text-sm text-gray-500">No technologies selected yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {value.map((tech) => (
              <li
                key={tech}
                className="flex items-center gap-1 rounded bg-gray-900 px-2 py-1 text-xs text-white"
              >
                <span>{tech}</span>
                <button
                  type="button"
                  aria-label={`Remove ${tech}`}
                  disabled={disabled}
                  onClick={() => onChange(value.filter((item) => item !== tech))}
                  className="rounded px-1 text-white/80 hover:text-white disabled:opacity-50"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-gray-500">
          {value.length} of {MAX_TECHS} selected
        </p>
      </div>

      <div>
        <label htmlFor="techSearch" className="mb-1 block text-sm font-medium">
          Search technologies
        </label>
        <input
          id="techSearch"
          type="search"
          value={query}
          disabled={disabled}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type to filter the list"
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-3">
        {visibleGroups.length === 0 ? (
          <p className="text-sm text-gray-500">No preset technologies match your search.</p>
        ) : (
          visibleGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const selected = value.some((tech) => sameTech(tech, item));
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      disabled={disabled}
                      onClick={() => toggle(item)}
                      className={
                        selected
                          ? 'rounded border border-gray-900 bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-60'
                          : 'rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-60'
                      }
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2 border-t border-gray-200 pt-3">
        <label htmlFor="techOther" className="mb-1 block text-sm font-medium">
          Add other technology
        </label>
        <div className="flex gap-2">
          <input
            id="techOther"
            value={draft}
            disabled={disabled || atLimit}
            maxLength={MAX_TECH_LENGTH}
            onChange={(e) => {
              setDraft(e.target.value);
              if (draftError) setDraftError('');
            }}
            placeholder="Not in the list? Type it here"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addOther();
              }
            }}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={addOther}
            disabled={disabled || atLimit}
            className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-60"
          >
            Add
          </button>
        </div>
        {draftError && (
          <p role="alert" className="text-xs text-red-600">
            {draftError}
          </p>
        )}
        {atLimit && (
          <p className="text-xs text-gray-500">
            You have reached the limit of {MAX_TECHS} technologies.
          </p>
        )}
      </div>
    </div>
  );
}
