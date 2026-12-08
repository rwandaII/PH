/**
 * Writes src/lib/page-word-keys.ts from the website's list of words (frontend/src/lib/page-text.ts):
 * every key staff may change, its kind (which sets the length limit) and the placeholders it must keep.
 * Run after adding or removing words on the website: npm run words:sync
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { placeholdersOf, WORDS } from '../../frontend/src/lib/page-text.ts';

const keys: Record<string, { kind: string; placeholders?: string[] }> = {};
for (const w of WORDS) {
  if (keys[w.key]) throw new Error(`The word ${w.key} is listed twice`);
  const placeholders = placeholdersOf(w.original);
  keys[w.key] = placeholders.length ? { kind: w.kind, placeholders } : { kind: w.kind };
}

const out = `// Written by scripts/sync-page-words.ts from frontend/src/lib/page-text.ts. Do not edit by hand.
import type { WordKind } from './page-text.js';

export const PAGE_WORD_KEYS: Record<string, { kind: WordKind; placeholders?: string[] }> = ${JSON.stringify(keys, null, 2)};
`;
writeFileSync(fileURLToPath(new URL('../src/lib/page-word-keys.ts', import.meta.url)), out);
console.log(`Wrote ${Object.keys(keys).length} words to src/lib/page-word-keys.ts`);
