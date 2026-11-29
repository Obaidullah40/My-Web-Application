// Structured data so search engines understand who this website is about.
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so the data can never close the script tag early.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
