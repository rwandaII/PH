"use client";

import { hintClass, labelClass } from "./ui";
import { WORD_LIMITS, type WordDef } from "@/lib/page-text";

/**
 * One word of the website (Dashboard → Pages): a box for short words, a bigger box for sentences
 * and for headings with line breaks. Left empty, the site shows the original words, which the box
 * then shows in grey. "Use the original words" puts them back.
 */
export function WordField({ def, value, error, onChange }: { def: WordDef; value: string; error?: string; onChange: (value: string) => void }) {
  const id = `w-${def.key.replace(/\./g, "-")}`;
  const multiline = def.kind === "paragraph" || def.original.includes("\n");
  const changed = value.trim() !== "" && value !== def.original;
  const props = {
    id,
    value,
    placeholder: def.original,
    maxLength: WORD_LIMITS[def.kind],
    "aria-invalid": !!error,
    "aria-describedby": [def.hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  const rows = def.kind === "paragraph" ? Math.min(6, Math.max(2, Math.ceil(def.original.length / 70))) : def.original.split("\n").length;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={id} className={labelClass}>
          {def.label}
        </label>
        {changed && (
          <button type="button" onClick={() => onChange(def.original)} className="min-h-8 text-[0.78125rem] font-semibold text-accent hover:underline">
            Use the original words
          </button>
        )}
      </div>
      {multiline ? <textarea rows={rows} {...props} className="field resize-y" /> : <input type="text" {...props} className="field" />}
      {def.hint && (
        <p id={`${id}-hint`} className={hintClass}>
          {def.hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[0.8125rem] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
