import { z } from 'zod';
import { prisma } from '../db.js';
import { PAGE_WORD_KEYS } from './page-word-keys.js';

/**
 * Words on the website that staff can change (Dashboard → Pages). The keys, their kind (which sets
 * the length limit) and the placeholders they must keep come from the website's own list
 * (frontend/src/lib/page-text.ts) through scripts/sync-page-words.ts, in page-word-keys.ts.
 */
export type WordKind = 'line' | 'button' | 'paragraph';

export const WORD_LIMITS: Record<WordKind, number> = { line: 300, button: 60, paragraph: 3000 };

export const PAGE_TEXT_KEYS = PAGE_WORD_KEYS;

/**
 * A dashboard save: `{ key: words }`. Null or blank words mean "back to the original" (the row is
 * deleted). Unknown keys, words over the limit and words missing a placeholder are refused, each
 * reported on its own key.
 */
export const pageTextSave = z.record(z.string(), z.string().nullable()).superRefine((words, ctx) => {
  for (const [key, value] of Object.entries(words)) {
    const def = PAGE_TEXT_KEYS[key];
    if (!def) {
      ctx.addIssue({ code: 'custom', path: [key], message: 'This word is not on the website' });
      continue;
    }
    const text = value?.trim() ?? '';
    if (!text) continue;
    const limit = WORD_LIMITS[def.kind];
    if (text.length > limit) ctx.addIssue({ code: 'custom', path: [key], message: `Keep it under ${limit} characters` });
    for (const name of def.placeholders ?? []) {
      if (!text.includes(`{${name}}`)) ctx.addIssue({ code: 'custom', path: [key], message: `Keep {${name}} in the words: the site puts the number there` });
    }
  }
});

/** Every saved word as `{ key: words }`. */
export async function savedWords(): Promise<Record<string, string>> {
  const rows = await prisma.pageText.findMany({ orderBy: { key: 'asc' } });
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** Saves the words; null or blank deletes the row (back to the original). */
export async function saveWords(words: Record<string, string | null>): Promise<void> {
  await prisma.$transaction(
    Object.entries(words).map(([key, value]) => {
      const text = value?.trim() ?? '';
      return text
        ? prisma.pageText.upsert({ where: { key }, update: { value: text }, create: { key, value: text } })
        : prisma.pageText.deleteMany({ where: { key } });
    }),
  );
}
