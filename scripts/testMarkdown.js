// Run: node scripts/testMarkdown.js
// Tests the blog's Markdown renderer (lib/markdown.tsx). Uses the TypeScript already installed; nothing to add.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');

// Load lib/markdown.tsx without Next.js (the copy button is replaced by nothing).
const file = path.join(__dirname, '..', 'lib', 'markdown.tsx');
const source = fs
  .readFileSync(file, 'utf8')
  .replace(/import CopyCodeButton from '[^']+';/, 'const CopyCodeButton = () => null;');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const mod = new Module(file);
mod.paths = Module._nodeModulePaths(path.dirname(file));
mod._compile(outputText, file);
const { default: Markdown, extractHeadings } = mod.exports;

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const html = (md) => renderToStaticMarkup(React.createElement(Markdown, { source: md }));

function timed(label, md, maxMs = 2000) {
  const start = Date.now();
  html(md);
  const ms = Date.now() - start;
  assert.ok(ms < maxMs, `${label} took ${ms} ms`);
}

// --- basic formatting ---
assert.ok(html('## Hi **there**').includes('<h2 id="hi-there">Hi <strong>there</strong></h2>'));
assert.ok(html('# Title').includes('<h2'), 'a # heading becomes h2 (the page title is the only h1)');
assert.ok(html('*a* _b_ ~~c~~ `d`').includes('<em>a</em> <em>b</em> <del>c</del> <code>d</code>'));
assert.ok(html('snake_case_word').includes('snake_case_word'));
assert.ok(html('- a\n- b').includes('<ul><li>a</li><li>b</li></ul>'));
assert.ok(html('3. a\n4. b').includes('<ol start="3">'));
assert.ok(html('```js\nconst a = 1;\n```').includes('<code class="language-js">const a = 1;</code>'));
assert.ok(html('> quote').includes('<blockquote><p>quote</p></blockquote>'));
assert.ok(html('| a | b |\n|---|--:|\n| 1 | 2 |').includes('<td style="text-align:right">2</td>'));
console.log('PASS  headings, emphasis, lists, code, quotes, tables');

// --- links and safety ---
assert.ok(html('[x](https://a.com)').includes('<a href="https://a.com" target="_blank" rel="noopener noreferrer">x</a>'));
assert.ok(html('[x](/blog)').includes('<a href="/blog">x</a>'));
assert.ok(!html('[x](javascript:alert(1))').includes('href'), 'javascript: links are dropped');
assert.ok(!html('[x](//evil.com)').includes('href'), 'protocol-relative links are dropped');
assert.ok(html('<script>alert(1)</script>').includes('&lt;script&gt;'), 'raw HTML is shown as text');
assert.ok(!html('![p](http://a.com/x.png)').includes('<img'), 'pictures need https');
assert.ok(html('![p](https://a.com/x.png)').includes('<img src="https://a.com/x.png" alt="p"'));
console.log('PASS  only safe links and pictures; HTML is never run');

// --- contents list ---
assert.deepStrictEqual(
  extractHeadings('## One\n\n### Two\n\n## One').map((h) => h.id),
  ['one', 'two', 'one-1']
);
assert.strictEqual(extractHeadings('## বাংলা শিরোনাম')[0].id, 'বাংলা-শিরোনাম');
console.log('PASS  heading ids are unique and keep Bangla letters');

// --- never hangs (a link inside text once looped forever) ---
timed('link text with spaces', 'Questions? [Get in touch](/#contact).');
for (const chunk of ['[', '![', '[a](', '`', '**', '_', '~~', '<http', 'https://', '> ', '- ', '1. ']) {
  timed(`10000 x "${chunk}"`, `${chunk.repeat(10000)}x`);
}
console.log('PASS  odd or very long input finishes quickly');

console.log('\nAll Markdown tests passed.');
