'use client';

import { useState } from 'react';

// The "Copy" button on a code block in a blog post.
export default function CopyCodeButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (for example on http). Nothing else to do.
    }
  }

  return (
    <button type="button" onClick={copy} className="md-copy" aria-label="Copy code">
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
