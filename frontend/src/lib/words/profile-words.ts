/**
 * The organisational profile texts (../profile.ts, from the programme's document) as words staff can
 * change. Every sentence, name and figure in the profile becomes one word, keyed by where it sits
 * (e.g. profile.achievements.water.numbers.0.value); its original is the document's text. The pages
 * read the profile through profileFrom(words), which puts saved words in place of the originals.
 * No "@/" imports: the backend reads this file too.
 */
import * as P from "../profile";
import type { WordDef, WordKind } from "./types";

export const PROFILE = {
  targetGroupsIntro: P.TARGET_GROUPS_INTRO,
  targetGroups: P.TARGET_GROUPS,
  achievements: P.ACHIEVEMENTS,
  approaches: P.APPROACHES,
  partnershipsIntro: P.PARTNERSHIPS_INTRO,
  keyDonors: P.KEY_DONORS,
  partnershipGoal: P.PARTNERSHIP_GOAL,
};
export type Profile = typeof PROFILE;

/** Where each profile text appears: page, part, and how staff know it. */
const WHERE: Record<keyof Profile, { page: string; part: string; label: string }> = {
  targetGroupsIntro: { page: "about", part: "targets", label: "Introduction" },
  targetGroups: { page: "about", part: "targets", label: "Group" },
  achievements: { page: "about", part: "achievements", label: "" },
  approaches: { page: "about", part: "approaches", label: "Approach" },
  partnershipsIntro: { page: "partners", part: "intro", label: "Introduction" },
  keyDonors: { page: "partners", part: "intro", label: "Highlighted sentence (partner names in it are linked)" },
  partnershipGoal: { page: "partners", part: "going", label: "Paragraph" },
};

/** Fields that are not words (icons, flags). */
const SKIP = new Set(["icon", "plus"]);

/** Plain names for the field names in the profile. */
const NAMES: Record<string, string> = {
  water: "Access to safe water",
  hygiene: "Hygiene and sanitation",
  capacity: "Capacity building",
  title: "title",
  text: "text",
  name: "name",
  label: "words",
  value: "number",
  short: "short name",
  numbers: "figure",
  structures: "structure",
  intro: "introduction",
  expertise: "expertise",
  competence: "competence",
};

function labelOf(top: keyof Profile, path: (string | number)[]): string {
  const parts = [WHERE[top].label].filter(Boolean);
  path.forEach((seg, i) => {
    if (typeof seg === "number") {
      // "Approach 3", "paragraph 2", "figure 1"
      const prev = path[i - 1];
      if (i === 0) parts[parts.length - 1] = `${parts[parts.length - 1] || "Item"} ${seg + 1}`;
      else if (prev === "text") parts[parts.length - 1] = `paragraph ${seg + 1}`;
      else parts[parts.length - 1] = `${parts[parts.length - 1]} ${seg + 1}`;
    } else parts.push(NAMES[seg] ?? seg);
  });
  const label = parts.join(" › ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function keyOf(top: keyof Profile, path: (string | number)[]): string {
  return ["profile", top, ...path].join(".");
}

function walk(value: unknown, visit: (path: (string | number)[], leaf: string | number) => void, path: (string | number)[] = []) {
  if (typeof value === "string" || typeof value === "number") visit(path, value);
  else if (Array.isArray(value)) value.forEach((v, i) => walk(v, visit, [...path, i]));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) if (!SKIP.has(k)) walk(v, visit, [...path, k]);
  }
}

/** Every profile text as a word. */
export const PROFILE_WORDS: WordDef[] = (Object.keys(PROFILE) as (keyof Profile)[]).flatMap((top) => {
  const out: WordDef[] = [];
  walk(PROFILE[top], (path, leaf) => {
    const original = String(leaf);
    const kind: WordKind = original.length > 140 ? "paragraph" : "line";
    out.push({
      key: keyOf(top, path),
      page: WHERE[top].page,
      part: WHERE[top].part,
      label: labelOf(top, path),
      original,
      kind,
      hint: typeof leaf === "number" ? "A number (digits only)." : undefined,
    });
  });
  return out;
});

/** The profile with saved words in place of the originals (numbers stay numbers). */
export function profileFrom(words: Record<string, string>): Profile {
  const copy = (value: unknown, top: keyof Profile, path: (string | number)[]): unknown => {
    if (typeof value === "string") return words[keyOf(top, path)] ?? value;
    if (typeof value === "number") {
      const n = Number(String(words[keyOf(top, path)] ?? "").replace(/[^\d.]/g, ""));
      return words[keyOf(top, path)] !== undefined && Number.isFinite(n) && n > 0 ? n : value;
    }
    if (Array.isArray(value)) return value.map((v, i) => copy(v, top, [...path, i]));
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SKIP.has(k) ? v : copy(v, top, [...path, k])]));
    }
    return value;
  };
  return Object.fromEntries((Object.keys(PROFILE) as (keyof Profile)[]).map((top) => [top, copy(PROFILE[top], top, [])])) as Profile;
}
