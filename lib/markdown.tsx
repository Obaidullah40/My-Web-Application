// A small Markdown renderer with no extra packages, used by the blog (website and admin preview).
//
// It turns the text into React elements, never into an HTML string, so nothing a post contains
// can run as code on the page. Raw HTML in a post is shown as plain text.
//
// Supported: # headings, paragraphs, **bold**, *italic*, ~~strike~~, `code`, ```code blocks```,
// [links](https://...), ![pictures](https://...), - lists, 1. numbered lists (nested by indenting),
// > quotes, --- lines and | tables |.
import { Fragment, type ReactNode } from 'react';
import CopyCodeButton from '@/components/site/CopyCodeButton';

// ---------- links and pictures ----------

// Only web, email and same-site links. "javascript:" and other tricks become plain text.
export function safeHref(url: string): string | null {
  const value = url.trim();
  if (/^(https?:\/\/|mailto:)/i.test(value)) return value;
  if (value.startsWith('#')) return value;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  return null;
}

// Pictures must come over https.
export function safeImageSrc(url: string): string | null {
  const value = url.trim();
  return /^https:\/\/[^\s"'<>]+$/i.test(value) ? value : null;
}

const isExternal = (href: string) => /^https?:\/\//i.test(href);

// "What's New in Next.js 15?" -> "whats-new-in-nextjs-15". Bangla letters are kept.
export function headingId(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80) || 'section'
  );
}

// ---------- inline text ----------

// One pattern per inline element, tried at the current position (the y flag).
const INLINE: { name: string; re: RegExp }[] = [
  { name: 'escape', re: /\\([\\`*_{}[\]()#+\-.!~|>])/y },
  { name: 'code', re: /(`+)([\s\S]+?)\1(?!`)/y },
  { name: 'image', re: /!\[([^[\]]*)\]\(\s*<?((?:[^\s()<>]|\([^\s()<>]*\))+)>?(?:\s+"([^"]*)")?\s*\)/y },
  { name: 'link', re: /\[((?:[^[\]]|\[[^[\]]*\])+)\]\(\s*<?((?:[^\s()<>]|\([^\s()<>]*\))+)>?(?:\s+"([^"]*)")?\s*\)/y },
  { name: 'autolink', re: /<(https?:\/\/[^\s>]+|mailto:[^\s>]+)>/y },
  { name: 'url', re: /https?:\/\/[^\s<]*[^\s<.,:;"')\]!?*_~]/y },
  { name: 'strong', re: /(\*\*|__)(?=\S)([\s\S]*?\S)\1/y },
  { name: 'em', re: /\*(?=[^\s*])((?:\*\*[\s\S]*?\*\*|[^*])*?[^\s*])\*|\b_(?=\S)([\s\S]*?\S)_\b/y },
  { name: 'del', re: /~~(?=\S)([\s\S]*?\S)~~/y },
  { name: 'break', re: / {2,}\n|\\\n/y },
];

const SPECIAL = /[\\`!\[<h*_~ ]/;

export function renderInline(text: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let buffer = '';
  let pos = 0;
  let key = 0;

  const flush = () => {
    if (buffer) {
      out.push(buffer.replace(/\n/g, ' '));
      buffer = '';
    }
  };

  while (pos < text.length) {
    const ch = text[pos];
    if (!SPECIAL.test(ch)) {
      buffer += ch;
      pos += 1;
      continue;
    }

    let matched = false;
    for (const { name, re } of INLINE) {
      re.lastIndex = pos;
      const m = re.exec(text);
      if (!m) continue;
      // A bare web address only starts after a space or at the start (not inside a word).
      if (name === 'url' && pos > 0 && /[\p{L}\p{N}]/u.test(text[pos - 1])) continue;

      // Read the end now: renderToken calls renderInline again, which moves these shared patterns.
      const end = m.index + m[0].length;
      const k = `${keyPrefix}-${key++}`;
      const node = renderToken(name, m, k);
      if (node === undefined) continue;
      flush();
      out.push(node);
      pos = end;
      matched = true;
      break;
    }

    if (!matched) {
      buffer += ch;
      pos += 1;
    }
  }
  flush();
  return out;
}

function renderToken(name: string, m: RegExpExecArray, k: string): ReactNode | undefined {
  switch (name) {
    case 'escape':
      return m[1];
    case 'code':
      return <code key={k}>{m[2].replace(/^ (.+) $/s, '$1').replace(/\n/g, ' ')}</code>;
    case 'image': {
      const src = safeImageSrc(m[2]);
      if (!src) return m[1] || '';
      // eslint-disable-next-line @next/next/no-img-element
      return <img key={k} src={src} alt={m[1]} title={m[3] || undefined} loading="lazy" decoding="async" />;
    }
    case 'link': {
      const href = safeHref(m[2]);
      const children = renderInline(m[1], k);
      if (!href) return <Fragment key={k}>{children}</Fragment>;
      return isExternal(href) ? (
        <a key={k} href={href} title={m[3] || undefined} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <a key={k} href={href} title={m[3] || undefined}>
          {children}
        </a>
      );
    }
    case 'autolink':
    case 'url': {
      const href = safeHref(name === 'autolink' ? m[1] : m[0]);
      if (!href) return undefined;
      return (
        <a key={k} href={href} target="_blank" rel="noopener noreferrer">
          {href.replace(/^mailto:/i, '')}
        </a>
      );
    }
    case 'strong':
      return <strong key={k}>{renderInline(m[2], k)}</strong>;
    case 'em':
      return <em key={k}>{renderInline(m[1] ?? m[2], k)}</em>;
    case 'del':
      return <del key={k}>{renderInline(m[1], k)}</del>;
    case 'break':
      return <br key={k} />;
    default:
      return undefined;
  }
}

// ---------- blocks ----------

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; lang: string; text: string }
  | { type: 'quote'; blocks: Block[] }
  | { type: 'list'; ordered: boolean; start: number; items: Block[][]; tight: boolean }
  | { type: 'hr' }
  | { type: 'table'; align: ('left' | 'center' | 'right' | undefined)[]; head: string[]; rows: string[][] };

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)[^\n]*$/;
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^ {0,3}> ?(.*)$/;
const LIST_ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])( +|$)(.*)$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const isBlank = (line: string) => line.trim() === '';

function splitRow(line: string): string[] {
  let row = line.trim();
  if (row.startsWith('|')) row = row.slice(1);
  if (row.endsWith('|') && !row.endsWith('\\|')) row = row.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < row.length; i += 1) {
    if (row[i] === '\\' && row[i + 1] === '|') {
      cell += '|';
      i += 1;
    } else if (row[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += row[i];
    }
  }
  cells.push(cell.trim());
  return cells;
}

// Does this line start a new block (so a paragraph must stop before it)?
function startsBlock(line: string, next: string | undefined): boolean {
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line) ||
    QUOTE.test(line) ||
    LIST_ITEM.test(line) ||
    (line.includes('|') && next !== undefined && TABLE_DIVIDER.test(next) && next.includes('-'))
  );
}

function parseBlocks(lines: string[], depth = 0): Block[] {
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (isBlank(line)) {
      i += 1;
      continue;
    }

    // ``` code block ```
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1];
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`).test(lines[i])) {
        body.push(lines[i]);
        i += 1;
      }
      i += 1; // the closing fence (or the end of the text)
      blocks.push({ type: 'code', lang: fence[2].toLowerCase(), text: body.join('\n') });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] ?? '' });
      i += 1;
      continue;
    }

    if (HR.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // > quote (may hold any other block)
    if (QUOTE.test(line)) {
      const inner: string[] = [];
      while (i < lines.length && !isBlank(lines[i])) {
        const q = QUOTE.exec(lines[i]);
        if (q) inner.push(q[1]);
        else if (startsBlock(lines[i], lines[i + 1])) break;
        else inner.push(lines[i]); // a lazy continuation line
        i += 1;
      }
      blocks.push({ type: 'quote', blocks: depth < 8 ? parseBlocks(inner, depth + 1) : [] });
      continue;
    }

    // - list / 1. list
    const first = LIST_ITEM.exec(line);
    if (first) {
      const ordered = /\d/.test(first[2]);
      const items: Block[][] = [];
      let tight = true;

      while (i < lines.length) {
        const m = LIST_ITEM.exec(lines[i]);
        if (!m || /\d/.test(m[2]) !== ordered) break;
        const indent = m[1].length + m[2].length + Math.max(1, Math.min(m[3].length, 4));
        const itemLines = [m[4]];
        i += 1;
        let sawBlank = false;
        while (i < lines.length) {
          const next = lines[i];
          if (isBlank(next)) {
            sawBlank = true;
            itemLines.push('');
            i += 1;
            continue;
          }
          const leading = next.length - next.trimStart().length;
          if (leading >= Math.min(indent, 4) || (leading >= 2 && LIST_ITEM.test(next))) {
            itemLines.push(next.slice(Math.min(leading, indent)));
            sawBlank = false;
            i += 1;
            continue;
          }
          if (!sawBlank && !startsBlock(next, lines[i + 1])) {
            itemLines.push(next); // lazy continuation of the paragraph
            i += 1;
            continue;
          }
          break;
        }
        while (itemLines.length > 0 && isBlank(itemLines[itemLines.length - 1])) itemLines.pop();
        if (itemLines.some(isBlank)) tight = false;
        items.push(depth < 8 ? parseBlocks(itemLines, depth + 1) : []);
        const after = i < lines.length ? LIST_ITEM.exec(lines[i]) : null;
        if (sawBlank && after && /\d/.test(after[2]) === ordered) tight = false;
      }

      blocks.push({ type: 'list', ordered, start: ordered ? parseInt(first[2], 10) : 1, items, tight });
      continue;
    }

    // | table |
    const next = lines[i + 1];
    if (line.includes('|') && next !== undefined && TABLE_DIVIDER.test(next) && next.includes('-')) {
      const head = splitRow(line);
      const align = splitRow(next).map((cell) => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center' as const;
        if (right) return 'right' as const;
        if (left) return 'left' as const;
        return undefined;
      });
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && !isBlank(lines[i]) && lines[i].includes('|')) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', align, head, rows });
      continue;
    }

    // paragraph: everything up to a blank line or the start of another block
    const para: string[] = [line];
    i += 1;
    while (i < lines.length && !isBlank(lines[i]) && !startsBlock(lines[i], lines[i + 1])) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: para.map((l, n) => (n === 0 ? l.trimStart() : l)).join('\n').replace(/\s+$/, '') });
  }

  return blocks;
}

function parse(markdown: string): Block[] {
  return parseBlocks(String(markdown || '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n'));
}

// ---------- headings for the table of contents ----------

export interface MarkdownHeading {
  id: string;
  level: number;
  text: string;
}

function plainInline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\\(.)/g, '$1')
    .trim();
}

// Gives every heading a unique id, the same way extractHeadings and the renderer do.
function idMaker() {
  const used = new Map<string, number>();
  return (text: string) => {
    const base = headingId(plainInline(text));
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

// The ## and ### headings of a post (top level only), for a "Contents" list.
export function extractHeadings(markdown: string): MarkdownHeading[] {
  const nextId = idMaker();
  return parse(markdown)
    .filter((b): b is Extract<Block, { type: 'heading' }> => b.type === 'heading')
    .map((b) => ({ id: nextId(b.text), level: b.level, text: plainInline(b.text) }))
    .filter((h) => h.level === 2 || h.level === 3);
}

// ---------- rendering ----------

function renderBlocks(blocks: Block[], nextId: (text: string) => string, prefix: string, tight = false): ReactNode[] {
  return blocks.map((block, index) => {
    const k = `${prefix}-${index}`;
    switch (block.type) {
      case 'heading': {
        // One h1 per page is the post title, so # in a post becomes h2, ## becomes h2 too, and so on.
        const level = Math.min(Math.max(block.level, 2), 6);
        const Tag = `h${level}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        const id = nextId(block.text);
        return (
          <Tag key={k} id={id}>
            {renderInline(block.text, k)}
          </Tag>
        );
      }
      case 'paragraph': {
        const content = renderInline(block.text, k);
        return tight ? <Fragment key={k}>{content}</Fragment> : <p key={k}>{content}</p>;
      }
      case 'code':
        return (
          <div key={k} className="md-code">
            <div className="md-code-bar">
              <span>{block.lang || 'code'}</span>
              <CopyCodeButton text={block.text} />
            </div>
            <pre>
              <code className={block.lang ? `language-${block.lang}` : undefined}>{block.text}</code>
            </pre>
          </div>
        );
      case 'quote':
        return <blockquote key={k}>{renderBlocks(block.blocks, nextId, k)}</blockquote>;
      case 'hr':
        return <hr key={k} />;
      case 'list': {
        const items = block.items.map((item, n) => (
          <li key={`${k}-${n}`}>{renderBlocks(item, nextId, `${k}-${n}`, block.tight)}</li>
        ));
        return block.ordered ? (
          <ol key={k} start={block.start !== 1 ? block.start : undefined}>
            {items}
          </ol>
        ) : (
          <ul key={k}>{items}</ul>
        );
      }
      case 'table':
        return (
          <div key={k} className="md-table">
            <table>
              <thead>
                <tr>
                  {block.head.map((cell, n) => (
                    <th key={n} style={{ textAlign: block.align[n] }}>
                      {renderInline(cell, `${k}-h${n}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {block.head.map((_, n) => (
                      <td key={n} style={{ textAlign: block.align[n] }}>
                        {renderInline(row[n] ?? '', `${k}-${r}-${n}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return null;
    }
  });
}

// The whole post. Style it by wrapping it in an element with the "md" class (app/globals.css).
export default function Markdown({ source, className = 'md' }: { source: string; className?: string }) {
  return <div className={className}>{renderBlocks(parse(source), idMaker(), 'b')}</div>;
}
