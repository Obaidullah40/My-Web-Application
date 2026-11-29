// A slowly moving strip of technology names. It only decorates the page (the same
// names are listed in the Skills section), so screen readers skip it.
export default function TechMarquee({ items }: { items: string[] }) {
  const loop = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-5 [-webkit-mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)] [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]"
    >
      <ul className="flex w-max animate-marquee motion-reduce:animate-none">
        {loop.map((item, index) => (
          <li
            key={`${item}-${index}`}
            className="mr-3 rounded-full border border-site-border bg-site-surface px-5 py-2 text-sm font-medium text-site-muted"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
