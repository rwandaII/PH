/**
 * Every word on the website that staff can change (Dashboard → Pages), with its original text.
 * The site shows the saved words (from the API) or, when nothing is saved, the original. Keep the
 * keys in step with backend/src/lib/page-text.ts, which checks them on save.
 *
 * Originals are copied exactly from the code they replaced; "\n" is a line break.
 */

import { PAGE_WORDS } from "./words/pages";
import { PROFILE_WORDS } from "./words/profile-words";
import type { WordDef, WordKind } from "./words/types";

export type { WordDef, WordKind } from "./words/types";

/** The most characters a word may have, by kind (the API refuses more). */
export const WORD_LIMITS: Record<WordKind, number> = { line: 300, button: 60, paragraph: 3000 };

export type HomePartId =
  | "slider"
  | "intro"
  | "mission"
  | "services"
  | "work"
  | "team"
  | "testimonials"
  | "vision"
  | "partners"
  | "news"
  | "strip"
  | "stories";

const w = (part: HomePartId, key: string, kind: WordKind, label: string, original: string, hint?: string): WordDef => ({
  key,
  page: "home",
  part,
  kind,
  label,
  original,
  hint,
});

/** The four words of one Home slide (label, heading, text, button), for the page `id`. */
function slide(id: string, page: string, label: string, heading: string, text: string, button: string): WordDef[] {
  return [
    w("slider", `home.slider.${id}.label`, "line", `${page} slide: small label`, label),
    w("slider", `home.slider.${id}.heading`, "line", `${page} slide: heading`, heading, "The last words are shown in bold."),
    w("slider", `home.slider.${id}.text`, "paragraph", `${page} slide: words under the heading`, text),
    w("slider", `home.slider.${id}.button`, "button", `${page} slide: button`, button),
  ];
}

/** Home, in website order. */
const HOME_WORDS: WordDef[] = [
  // One slide per page, in menu order: a small label, a heading, a few words and a button to the page.
  ...slide("about", "About", "About us", "Who we are", "Operating since 2007, the Hydraulic Program of Ruhengeri Diocese aims to supply beneficiaries with potable and sufficient water, and promote hygiene and sanitation, especially for people in the most remote areas.", "Read more"),
  ...slide("projects", "Projects", "Projects", "Our projects", "Since 2007 the program has supplied water, promoted hygiene and sanitation and protected the environment, specifically for poor people living in remote areas.", "Read more"),
  ...slide("news", "News", "News", "News from the field", "Stories from our work in the field, as they are published.", "Read more"),
  ...slide("partners", "Partners", "Partners", "Working together for safe water", "The Hydraulic Program cooperates with various foreign and local organizations. Together we supply water, promote hygiene and sanitation, and protect the environment, specifically for poor people living in remote areas.", "Read more"),
  ...slide("team", "Our team", "Our team", "Meet our team", "A competent multidisciplinary technical team with the expertise and capacity to perform a wide range of tasks across the Water, Sanitation and Hygiene (WASH) domains.", "View more"),
  ...slide("gallery", "Gallery", "Gallery", "Photo gallery", "Photos from the program's work: water points, schools, trainings and community meetings.", "View more"),
  ...slide("contact", "Contact", "Contact us", "We would like to hear from you", "Write to us, call us or visit our office in Musanze, Northern Province.", "Contact us"),

  w("mission", "home.mission.heading", "line", "Heading", "Our mission"),
  w("mission", "home.mission.button", "button", "Button", "Learn more", "Opens the About page."),

  w("services", "home.services.heading", "line", "Heading on the photo", "Our\nservices", "Press Enter to start a new line."),
  w("services", "home.services.button", "button", "Button under each service", "Learn more", "Opens that service on the About page."),

  w("work", "home.work.heading", "line", "Heading", "Our work"),
  w(
    "work",
    "home.work.text",
    "paragraph",
    "Sentence under the heading",
    "Water supply, promotion of hygiene and sanitation, protection of environment and human capacity building, for poor families in remote areas of Ruhengeri Diocese and beyond.",
  ),
  w("work", "home.work.link", "button", "Link to every project", "All projects"),
  w("work", "home.work.where", "line", "Label “Where”", "Where"),
  w("work", "home.work.status", "line", "Label “Status”", "Status"),
  w("work", "home.work.defaultPlace", "line", "Place shown when a project has none", "Ruhengeri Diocese"),
  w("work", "home.work.readAbout", "button", "Link under the chosen project (computers)", "Read about this project"),
  w("work", "home.work.button", "button", "Link under each project (phones)", "Read more"),

  w("team", "home.team.profile", "button", "Link under each person", "View full profile"),

  w("testimonials", "home.testimonials.heading", "line", "Heading", "What people say about us"),
  w("testimonials", "home.testimonials.text", "paragraph", "Sentence under the heading", "Comments from the people and communities we work with."),
  w("testimonials", "home.testimonials.share", "button", "Button", "Share your comment", "Opens the comment form on the Contact page."),
  w("testimonials", "home.testimonials.more", "button", "Link to open a long comment", "View more"),
  w("testimonials", "home.testimonials.less", "button", "Link to close it again", "View less"),
  w(
    "testimonials",
    "home.testimonials.empty",
    "paragraph",
    "Words when there are no comments yet",
    "No comments yet. Has our work made a difference for you or your community?",
  ),
  w("testimonials", "home.testimonials.first", "button", "Link after those words", "Be the first to tell us"),

  w("vision", "home.vision.heading", "line", "Heading", "Our vision for\nsafe water", "Press Enter to start a new line."),
  w("vision", "home.vision.link", "button", "Link under the vision", "About our work"),
  w("vision", "home.vision.doneTitle", "line", "Circle title (when projects are completed)", "Our progress"),
  w(
    "vision",
    "home.vision.doneText",
    "paragraph",
    "Circle sentence (when projects are completed)",
    "Projects completed so far, out of {total} we have published.",
    "{total} becomes the number of projects on the site. Keep it in the sentence.",
  ),
  w("vision", "home.vision.doneLabel", "line", "Words under the number (when projects are completed)", "water projects completed"),
  w("vision", "home.vision.ongoingTitle", "line", "Circle title (before any project is completed)", "Our work today"),
  w(
    "vision",
    "home.vision.ongoingText",
    "paragraph",
    "Circle sentence (before any project is completed)",
    "Areas of work the program is running now. Open each one to read more.",
  ),
  w("vision", "home.vision.ongoingLabel", "line", "Words under the number (before any project is completed)", "areas of work in progress"),

  w("partners", "home.partners.heading", "line", "Heading", "Working together for\nsafe water", "Press Enter to start a new line."),
  w(
    "partners",
    "home.partners.text1",
    "paragraph",
    "First paragraph",
    "The Hydraulic Program cooperates with various foreign and local organizations. Together we supply water, promote hygiene and sanitation, and protect the environment, specifically for poor people living in remote areas.",
  ),
  w("partners", "home.partners.text2", "paragraph", "Second paragraph (bold)", "Join the organisations that already fund, build and maintain this work with us."),
  w("partners", "home.partners.listTitle", "line", "Title above the partner names", "Our partners"),
  w("partners", "home.partners.one", "line", "Word after the number: one", "organisation", "Shown as “1 organisation”."),
  w("partners", "home.partners.many", "line", "Word after the number: several", "organisations", "Shown as “14 organisations”."),
  w("partners", "home.partners.seeEach", "button", "Button beside the names", "See each partner"),
  w("partners", "home.partners.noticeLabel", "line", "Notice: bold start", "How to partner:"),
  w(
    "partners",
    "home.partners.notice",
    "paragraph",
    "Notice: the rest",
    "write to us through the contact page with the water, hygiene or environment project you would like to fund or co-build.",
  ),
  w("partners", "home.partners.button", "button", "Link at the bottom", "Become a partner"),
  w("partners", "home.partners.badge", "line", "Words above the logos under the photo", "In partnership with"),
  w("partners", "home.partners.badgeLink", "button", "Link under those logos", "See our partners"),

  w("news", "home.news.heading", "line", "Heading", "News from the field"),
  w("news", "home.news.all", "button", "Link to every story", "All news"),
  w("news", "home.news.read", "button", "Link under the big story", "Read the story"),
  w("news", "home.news.more", "line", "Title above the smaller stories", "More from the program"),

  w("strip", "home.strip.eyebrow", "line", "Small words above the heading", "Together for safe water"),
  w("strip", "home.strip.heading", "line", "Heading", "Our partners"),
  w(
    "strip",
    "home.strip.text",
    "paragraph",
    "Sentence under the heading",
    "The organisations that fund, build and maintain this work with us. Choose a logo to see what each partner does.",
  ),
  w("strip", "home.strip.button", "button", "Button", "Meet our partners"),

  w("stories", "home.stories.heading", "line", "Heading on the photo", "Our stories"),
  w("stories", "home.stories.all", "button", "Link under the heading", "View all stories"),
  w("stories", "home.stories.facebook", "button", "Facebook link words", "Follow us on Facebook", "Shown only when the Facebook page address is filled in."),
  w("stories", "home.stories.question", "line", "Question on the right", "Do you have more questions about our work?"),
  w("stories", "home.stories.button", "button", "Button", "Send us a message"),
];

/** Every word on the site: Home, the other pages, and the profile texts (About, Team, Partners). */
export const WORDS: WordDef[] = [...HOME_WORDS, ...PAGE_WORDS, ...PROFILE_WORDS];

/** Every word, resolved: the saved words where there are some, else the original. */
export type Words = Record<string, string>;

/** Saved words (from the API) merged over the originals. Saved keys that are no longer listed are dropped. */
export function wordsFrom(saved: Record<string, string>): Words {
  return Object.fromEntries(WORDS.map((d) => [d.key, saved[d.key]?.trim() ? saved[d.key] : d.original]));
}

/** "{total} projects" + { total: 12 } → "12 projects". Unknown placeholders stay as written. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}

/** The placeholders in a text: "out of {total}" → ["total"]. */
export function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
}

/** The words of one part of a page, in website order. */
export function wordsOfPart(part: string, page = "home"): WordDef[] {
  return WORDS.filter((d) => d.page === page && d.part === part);
}

/** Only the words whose keys start with `prefix` ("home."), for components that run in the browser. */
export function pickWords(words: Words, prefix: string): Words {
  return Object.fromEntries(Object.entries(words).filter(([key]) => key.startsWith(prefix)));
}
