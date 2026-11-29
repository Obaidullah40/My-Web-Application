'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { ContentConfig, FieldConfig } from '@/lib/contentConfigs';

type Values = Record<string, unknown>;
type Item = Values & { _id: string };

const INPUT = 'w-full rounded border border-gray-300 px-3 py-2 text-sm';
const BUTTON = 'rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50';

const str = (value: unknown): string =>
  typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value);
const strList = (value: unknown): string[] => (Array.isArray(value) ? value.map((entry) => String(entry)) : []);

// A saved item -> the values the form shows (numbers and tags become text)
function toForm(config: ContentConfig, item: Values): Values {
  const values: Values = {};
  for (const field of config.fields) {
    const raw = item[field.key];
    if (field.type === 'checkbox') values[field.key] = Boolean(raw);
    else if (field.type === 'list') values[field.key] = strList(raw);
    else if (field.type === 'tags') values[field.key] = strList(raw).join(', ');
    else values[field.key] = str(raw);
  }
  return values;
}

// The form values -> what is sent to the server
function toPayload(config: ContentConfig, values: Values): Values {
  const payload: Values = {};
  for (const field of config.fields) {
    const value = values[field.key];
    if (field.type === 'checkbox') payload[field.key] = Boolean(value);
    else if (field.type === 'list') payload[field.key] = strList(value).filter((entry) => entry.trim());
    else if (field.type === 'tags') payload[field.key] = str(value).split(',').map((tag) => tag.trim()).filter(Boolean);
    else if (field.type === 'number') payload[field.key] = str(value).trim() === '' ? 0 : Number(value);
    else payload[field.key] = str(value);
  }
  return payload;
}

export default function ContentManager({ config }: { config: ContentConfig }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<'new' | Item | null>(null);
  const [values, setValues] = useState<Values>({});
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api<{ success: boolean; data: Item[] }>(config.endpoint);
      setItems(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : `Could not load ${config.title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    const nextOrder = items.reduce((max, item) => Math.max(max, Number(item.sortOrder) || 0), 0) + 1;
    setValues(toForm(config, { ...config.defaults, sortOrder: nextOrder }));
    setEditing('new');
    setError('');
  }

  function startEdit(item: Item) {
    setValues(toForm(config, item));
    setEditing(item);
    setError('');
  }

  function setValue(key: string, value: unknown) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    setSaving(true);
    try {
      const payload = JSON.stringify(toPayload(config, values));
      if (editing === 'new') {
        await api(config.endpoint, { method: 'POST', body: payload });
      } else {
        await api(`${config.endpoint}/${editing._id}`, { method: 'PUT', body: payload });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  // Copies what the website shows today into the database, so it can be edited here.
  async function handleImport() {
    setError('');
    setImporting(true);
    try {
      await api(`${config.endpoint}/import-defaults`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the website content');
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(item: Item) {
    if (!window.confirm(`Delete this ${config.singular}? This cannot be undone.`)) return;
    try {
      await api(`${config.endpoint}/${item._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete');
    }
  }

  function renderField(field: FieldConfig) {
    const id = `field-${field.key}`;
    const value = values[field.key];

    if (field.type === 'checkbox') {
      return (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => setValue(field.key, e.target.checked)} />
          {field.label}
        </label>
      );
    }

    let control: React.ReactNode;
    if (field.type === 'textarea') {
      control = (
        <textarea id={id} rows={4} required={field.required} value={str(value)} onChange={(e) => setValue(field.key, e.target.value)} className={INPUT} />
      );
    } else if (field.type === 'select') {
      control = (
        <select id={id} value={str(value)} onChange={(e) => setValue(field.key, e.target.value)} className={INPUT}>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    } else if (field.type === 'list') {
      const rows = strList(value);
      control = (
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div key={index} className="flex gap-2">
              <input
                aria-label={`${field.label} ${index + 1}`}
                value={row}
                onChange={(e) => setValue(field.key, rows.map((r, i) => (i === index ? e.target.value : r)))}
                className={INPUT}
              />
              <button type="button" onClick={() => setValue(field.key, rows.filter((_, i) => i !== index))} className="text-sm text-red-700">
                Remove
              </button>
            </div>
          ))}
          <button type="button" disabled={rows.length >= 8} onClick={() => setValue(field.key, [...rows, ''])} className={BUTTON}>
            Add point
          </button>
        </div>
      );
    } else {
      const suggestions =
        field.suggestFrom && field.type === 'text'
          ? Array.from(new Set(items.map((item) => str(item[field.suggestFrom as string])).filter(Boolean)))
          : [];
      control = (
        <>
          <input
            id={id}
            type={field.type === 'number' ? 'number' : 'text'}
            required={field.required}
            placeholder={field.placeholder}
            list={suggestions.length > 0 ? `${id}-suggestions` : undefined}
            value={str(value)}
            onChange={(e) => setValue(field.key, e.target.value)}
            className={INPUT}
          />
          {suggestions.length > 0 && (
            <datalist id={`${id}-suggestions`}>
              {suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          )}
        </>
      );
    }

    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">
          {field.label}
          {field.required ? ' *' : ''}
        </label>
        {control}
        {field.help && <p className="mt-1 text-xs text-gray-500">{field.help}</p>}
      </div>
    );
  }

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">{config.title}</h1>
          <p className="text-sm text-gray-600">{config.description}</p>
        </div>
        {!editing && (
          <button onClick={startNew} className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white">
            Add {config.singular}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {editing && (
        <form onSubmit={handleSave} className="mt-4 max-w-3xl space-y-4 rounded-lg border border-gray-200 bg-white p-5">
          <h2 className="text-lg font-semibold">{editing === 'new' ? `Add ${config.singular}` : `Edit ${config.singular}`}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => (
              <div key={field.key} className={field.half ? '' : 'sm:col-span-2'}>
                {renderField(field)}
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className={BUTTON}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {!loading && items.length === 0 && !error && (
        <div className="mt-4 max-w-2xl rounded bg-yellow-50 px-3 py-3 text-sm text-yellow-900">
          <p>{config.emptyHint}</p>
          {config.canImport && (
            <button
              type="button"
              onClick={handleImport}
              disabled={importing}
              className="mt-3 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {importing ? 'Loading...' : `Load the website's current ${config.title.toLowerCase()}`}
            </button>
          )}
        </div>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              {config.columns.map((column) => (
                <th key={column.label} className="px-4 py-3">
                  {column.label}
                </th>
              ))}
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">On website</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={config.columns.length + 3} className="px-4 py-6 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading &&
              items.map((item) => (
                <tr key={item._id} className="border-b border-gray-100 last:border-0">
                  {config.columns.map((column) => (
                    <td key={column.label} className="px-4 py-3">
                      {column.render(item)}
                    </td>
                  ))}
                  <td className="px-4 py-3">{str(item.sortOrder)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.isPublished === false ? 'bg-gray-100 text-gray-700' : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {item.isPublished === false ? 'Hidden' : 'Shown'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button onClick={() => startEdit(item)} className="mr-3 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(item)} className="text-red-700 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
