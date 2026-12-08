import type { WordDef, Words } from "@/lib/page-text";

/**
 * A short look at one part of a page, from its real content: its pictures, then its words in
 * website order (the first one larger, like a heading). Used on the page screen and in the editor.
 */
export function PagePartPreview({
  defs,
  words,
  fields,
  pictures,
  compact = false,
}: {
  defs: WordDef[];
  words: Words;
  fields: { label: string; value: string }[];
  pictures: string[];
  compact?: boolean;
}) {
  const lines = [
    ...defs.map((d) => ({ key: d.key, text: words[d.key] ?? d.original })),
    ...fields.filter((f) => f.value.trim()).map((f) => ({ key: f.label, text: f.value })),
  ].filter((l) => l.text.trim());
  const shown = compact ? lines.slice(0, 4) : lines.slice(0, 14);
  const more = lines.length - shown.length;

  return (
    <div className="overflow-hidden border border-line bg-white">
      {pictures.length > 0 && (
        <div className="flex h-28 gap-px bg-line">
          {pictures.slice(0, 3).map((src) => (
            <img key={src} src={src} alt="" className="h-full min-w-0 flex-1 object-cover" />
          ))}
        </div>
      )}
      <div className="space-y-2 p-5">
        {shown.length === 0 && pictures.length === 0 && <p className="text-[0.8125rem] text-muted">This part shows the items of its list (see below).</p>}
        {shown.map((l, i) => (
          <p
            key={l.key}
            className={
              i === 0
                ? "font-display whitespace-pre-line text-[1.25rem] leading-[1.2] text-navy"
                : "line-clamp-3 whitespace-pre-line text-[0.8125rem] leading-[1.5] text-ink"
            }
          >
            {l.text}
          </p>
        ))}
        {more > 0 && <p className="text-[0.75rem] font-semibold text-accent">+ {more} more</p>}
      </div>
    </div>
  );
}
