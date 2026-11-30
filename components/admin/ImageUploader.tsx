'use client';

import { useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { optimizeImage } from '@/lib/images';
import type { PortfolioScreenshot, UploadSignature } from '@/types/portfolio';

interface Props {
  value: PortfolioScreenshot[];
  onChange: (next: PortfolioScreenshot[]) => void;
  max?: number;
}

const BUTTON = 'rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50 disabled:opacity-40';

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

// Uploads a picture straight from the browser to Cloudinary.
// The server only signs the upload, so the secret key never reaches the browser.
// kind picks the Cloudinary folder: portfolio pictures or blog pictures.
export async function uploadToCloudinary(file: File, kind: 'portfolio' | 'blog' = 'portfolio'): Promise<string> {
  const sign = await api<UploadSignature>('/uploads/sign', { method: 'POST', body: JSON.stringify({ kind }) });

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', sign.apiKey);
  form.append('timestamp', String(sign.timestamp));
  form.append('signature', sign.signature);
  form.append('folder', sign.folder);
  form.append('allowed_formats', sign.allowedFormats);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'The upload failed');
  }
  return data.secure_url;
}

export default function ImageUploader({ value, onChange, max = 12 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError('');

    const list = Array.from(files);
    if (value.length + list.length > max) {
      setError(`You can add at most ${max} pictures.`);
      return;
    }

    const added: PortfolioScreenshot[] = [];
    try {
      for (let i = 0; i < list.length; i += 1) {
        const file = list[i];
        if (!IMAGE_TYPES.includes(file.type)) throw new Error(`${file.name}: please choose a PNG, JPG or WebP picture`);
        if (file.size > MAX_IMAGE_BYTES) throw new Error(`${file.name} is bigger than 8 MB`);
        setBusy(`Uploading ${i + 1} of ${list.length}...`);
        added.push({ url: await uploadToCloudinary(file), caption: '' });
      }
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : 'The upload failed');
    } finally {
      setBusy('');
      if (inputRef.current) inputRef.current.value = '';
      // keep the pictures that did upload, even if a later one failed
      if (added.length > 0) onChange([...value, ...added]);
    }
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {value.length === 0 ? (
        <p className="mb-3 text-sm text-gray-500">No pictures yet.</p>
      ) : (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((shot, index) => (
            <li key={shot.url} className="rounded border border-gray-200 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={optimizeImage(shot.url, 360)}
                alt={`Screenshot ${index + 1}`}
                className="h-28 w-full rounded object-cover"
              />
              <p className="mt-1 text-xs text-gray-500">{index === 0 ? 'Cover picture' : `Picture ${index + 1}`}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className={BUTTON}>
                  Earlier
                </button>
                <button
                  type="button"
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                  className={BUTTON}
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        disabled={Boolean(busy) || value.length >= max}
        onChange={(e) => handleFiles(e.target.files)}
        aria-label="Choose pictures to upload"
        className="block text-sm"
      />
      {busy && <p className="mt-2 text-sm text-gray-600">{busy}</p>}
      <p className="mt-2 text-xs text-gray-500">
        PNG, JPG or WebP, up to 8 MB each, at most {max} pictures. The first picture is the cover shown on the website.
        Save the project after uploading.
      </p>
    </div>
  );
}
