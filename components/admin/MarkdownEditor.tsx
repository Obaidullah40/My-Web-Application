'use client';

import { useRef, useState } from 'react';
import Markdown from '@/lib/markdown';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, uploadToCloudinary } from '@/components/admin/ImageUploader';

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

type Mode = 'write' | 'split' | 'preview';

const TOOL = 'rounded px-2 py-1 text-sm text-gray-700 hover:bg-gray-200 disabled:opacity-40';

// The post text box: Markdown with a toolbar (no extra packages) and a live preview.
export default function MarkdownEditor({ id, value, onChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>('split');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Puts text in place of the selection. execCommand keeps the browser's undo (Ctrl+Z) working;
  // where it is not available the value is changed directly.
  function replaceSelection(text: string, selectFrom?: number, selectTo?: number) {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.focus();
    let done = false;
    try {
      done = document.execCommand('insertText', false, text);
    } catch {
      done = false;
    }
    if (!done) onChange(value.slice(0, start) + text + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + (selectFrom ?? text.length), start + (selectTo ?? selectFrom ?? text.length));
    });
  }

  // **bold**, *italic*, `code` ... around the selection (or a placeholder word).
  function wrap(before: string, after: string, placeholder: string) {
    const el = ref.current;
    if (!el) return;
    const selected = value.slice(el.selectionStart, el.selectionEnd) || placeholder;
    replaceSelection(`${before}${selected}${after}`, before.length, before.length + selected.length);
  }

  // "## ", "- ", "1. ", "> " at the start of every selected line.
  function prefixLines(prefix: string | ((n: number) => string)) {
    const el = ref.current;
    if (!el) return;
    const lineStart = value.lastIndexOf('\n', el.selectionStart - 1) + 1;
    const nextBreak = value.indexOf('\n', Math.max(el.selectionEnd - (el.selectionEnd > el.selectionStart ? 1 : 0), el.selectionStart));
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    el.setSelectionRange(lineStart, lineEnd);
    const lines = value.slice(lineStart, lineEnd).split('\n');
    const text = lines
      .map((line, n) => {
        const clean = line.replace(/^(#{1,6} |[-*+] |\d+\. |> )/, '');
        return (typeof prefix === 'function' ? prefix(n) : prefix) + clean;
      })
      .join('\n');
    replaceSelection(text);
  }

  function insertBlock(block: string, selectFrom?: number, selectTo?: number) {
    const el = ref.current;
    if (!el) return;
    const before = value.slice(0, el.selectionStart);
    const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    replaceSelection(
      `${lead}${block}\n\n`,
      selectFrom === undefined ? undefined : lead.length + selectFrom,
      selectTo === undefined ? undefined : lead.length + selectTo
    );
  }

  function insertLink() {
    const el = ref.current;
    if (!el) return;
    const selected = value.slice(el.selectionStart, el.selectionEnd) || 'link text';
    const text = `[${selected}](https://)`;
    // select "https://" so the address can be pasted straight away
    replaceSelection(text, selected.length + 3, selected.length + 11);
  }

  function insertCodeBlock() {
    const el = ref.current;
    if (!el) return;
    const selected = value.slice(el.selectionStart, el.selectionEnd) || 'code here';
    insertBlock(`\`\`\`js\n${selected}\n\`\`\``, 6, 6 + selected.length);
  }

  async function insertPicture(files: FileList | null) {
    const file = files?.[0];
    if (fileRef.current) fileRef.current.value = '';
    if (!file) return;
    setError('');
    if (!IMAGE_TYPES.includes(file.type)) return setError('Please choose a PNG, JPG or WebP picture.');
    if (file.size > MAX_IMAGE_BYTES) return setError('The picture is bigger than 8 MB.');
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file, 'blog');
      const alt = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/[[\]]/g, '');
      insertBlock(`![${alt}](${url})`, 2, 2 + alt.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      wrap('**', '**', 'bold text');
    } else if (mod && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      wrap('*', '*', 'italic text');
    } else if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      insertLink();
    } else if (e.key === 'Tab' && !e.shiftKey && !mod) {
      // Tab indents (for nested lists and code) instead of leaving the box.
      e.preventDefault();
      replaceSelection('  ');
    }
  }

  const tools: { label: string; title: string; action: () => void; className?: string }[] = [
    { label: 'H2', title: 'Heading', action: () => prefixLines('## ') },
    { label: 'H3', title: 'Smaller heading', action: () => prefixLines('### ') },
    { label: 'B', title: 'Bold (Ctrl+B)', action: () => wrap('**', '**', 'bold text'), className: 'font-bold' },
    { label: 'I', title: 'Italic (Ctrl+I)', action: () => wrap('*', '*', 'italic text'), className: 'italic' },
    { label: 'S', title: 'Strikethrough', action: () => wrap('~~', '~~', 'text'), className: 'line-through' },
    { label: '• List', title: 'Bulleted list', action: () => prefixLines('- ') },
    { label: '1. List', title: 'Numbered list', action: () => prefixLines((n) => `${n + 1}. `) },
    { label: '“ Quote', title: 'Quote', action: () => prefixLines('> ') },
    { label: 'Link', title: 'Link (Ctrl+K)', action: insertLink },
    { label: '</>', title: 'Inline code', action: () => wrap('`', '`', 'code'), className: 'font-mono' },
    { label: 'Code block', title: 'Code block', action: insertCodeBlock },
    {
      label: 'Table',
      title: 'Table',
      action: () => insertBlock('| Column | Column |\n| ------ | ------ |\n| Text   | Text   |'),
    },
    { label: '—', title: 'Divider line', action: () => insertBlock('---') },
  ];

  const showEditor = mode !== 'preview';
  const showPreview = mode !== 'write';

  return (
    <div className="rounded border border-gray-300">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
        {showEditor &&
          tools.map((tool) => (
            <button
              key={tool.title}
              type="button"
              title={tool.title}
              aria-label={tool.title}
              onClick={tool.action}
              className={`${TOOL} ${tool.className ?? ''}`}
            >
              {tool.label}
            </button>
          ))}
        {showEditor && (
          <>
            <button
              type="button"
              title="Insert a picture"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className={TOOL}
            >
              {uploading ? 'Uploading...' : 'Picture'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
              onChange={(e) => insertPicture(e.target.files)}
            />
          </>
        )}

        <div className="ml-auto flex overflow-hidden rounded border border-gray-300 text-xs" role="group" aria-label="View">
          {(
            [
              ['write', 'Write'],
              ['split', 'Side by side'],
              ['preview', 'Preview'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
              className={`px-2.5 py-1 ${mode === key ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'} ${
                key === 'split' ? 'hidden lg:block' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="border-b border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className={mode === 'split' ? 'lg:grid lg:grid-cols-2' : ''}>
        {showEditor && (
          <textarea
            ref={ref}
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={24}
            spellCheck
            placeholder={'Write your post here.\n\n## A heading\n\nSome text with **bold** and a [link](https://example.com).\n\n- a list item\n- another one'}
            className="block min-h-[28rem] w-full resize-y border-0 px-3 py-3 font-mono text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gray-400"
          />
        )}
        {/* In side-by-side mode on a small screen only the editor is shown */}
        {showPreview && (
          <div
            className={`site max-h-[48rem] min-h-[28rem] overflow-y-auto bg-site-bg px-5 py-4 text-site-text ${
              mode === 'split' ? 'hidden border-l border-gray-200 lg:block' : ''
            }`}
            aria-label="Preview"
          >
            {value.trim() ? <Markdown source={value} /> : <p className="text-sm text-gray-400">The preview appears here.</p>}
          </div>
        )}
      </div>

      <p className="border-t border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-500">
        Markdown: ## heading, **bold**, *italic*, - list, 1. list, [text](https://link), `code`, ``` for a code block, &gt; quote.
        Shortcuts: Ctrl+B, Ctrl+I, Ctrl+K.
      </p>
    </div>
  );
}
