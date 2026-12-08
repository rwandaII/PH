/** Shared by the word lists (no imports, so the backend can read these files too). */

export type WordKind = "line" | "button" | "paragraph";

export interface WordDef {
  key: string;
  /** The page it is on ("home", "about", … "layout" for the top menu and footer). */
  page: string;
  /** The part of that page (Dashboard → Pages → page → part). */
  part: string;
  /** What staff see above the field. */
  label: string;
  original: string;
  kind: WordKind;
  hint?: string;
}
