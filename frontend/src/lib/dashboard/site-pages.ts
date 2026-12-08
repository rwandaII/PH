/**
 * The website's pages and their parts, in the order visitors see them (Dashboard → Pages). Each
 * part lists what can be changed in it: its pictures, the site details it shows (About & contact
 * info fields), its words (from the page-words list, by page and part) and the lists it shows,
 * which have their own editors. Home's parts are in home-parts.ts (they have drawn previews).
 */
import { HOME_PARTS } from "./home-parts";
import type { PlaceKey } from "@/lib/site-images";
import type { SiteInfo } from "@/lib/types";

/** A site detail edited in a part (the same field as on About & contact info). */
export interface PartField {
  name: Exclude<keyof SiteInfo, "featureImage">;
  label: string;
  rows?: number;
  hint?: string;
}

export interface PagePart {
  id: string;
  number: number;
  name: string;
  /** One line: what this part is. */
  about: string;
  /** Its id on the website, for "See it on the website"; empty = top of the page. */
  anchor: string;
  /** Pictures shown in this part, managed right in the part's editor. */
  place?: PlaceKey;
  fields: PartField[];
  /** Lists this part shows, edited elsewhere. */
  lists: { label: string; href: string; about: string }[];
  /** What the site works out by itself. */
  automatic?: string;
}

export interface SitePage {
  id: string;
  name: string;
  about: string;
  /** Its address on the website. */
  path: string;
  /** The picture on its tile. */
  place?: PlaceKey;
  parts: PagePart[];
}

const F = {
  heroText: { name: "heroText", label: "Introduction under the title", rows: 3 },
  aboutText: { name: "aboutText", label: "About the program", rows: 10, hint: "Leave an empty line between paragraphs. The first paragraph also appears on the Home page." },
  mission: { name: "mission", label: "Mission", rows: 3, hint: "Also shown on the Home page." },
  vision: { name: "vision", label: "Vision", rows: 3, hint: "Also shown on the Home page." },
  generalObjective: { name: "generalObjective", label: "General objective", rows: 3 },
  specificObjectives: { name: "specificObjectives", label: "Specific objectives", rows: 6, hint: "One objective per line." },
  coreDistricts: { name: "coreDistricts", label: "Main intervention areas", hint: "Separate with commas, e.g. Musanze, Burera" },
  otherDistricts: { name: "otherDistricts", label: "Other districts reached", hint: "Separate with commas." },
  location: { name: "location", label: "Office location", hint: "Shown under “Our office”, e.g. FJWG+9XF, Ave Mikeno, Musanze." },
  address: { name: "address", label: "Office address" },
  phone: { name: "phone", label: "Phone", hint: "Separate several numbers with commas." },
  contactEmail: { name: "contactEmail", label: "Email" },
  facebookUrl: { name: "facebookUrl", label: "Facebook page", hint: "Full address starting with https://. Leave empty to hide it." },
  twitterUrl: { name: "twitterUrl", label: "X (Twitter) profile", hint: "Full address starting with https://. Leave empty to hide it." },
  linkedinUrl: { name: "linkedinUrl", label: "LinkedIn page", hint: "Full address starting with https://. Leave empty to hide it." },
  mapLink: { name: "mapLink", label: "Google Maps link", hint: "In Google Maps, choose Share → Copy link, and paste it here." },
  latitude: { name: "latitude", label: "Latitude", hint: "e.g. -1.503174 (in Google Maps, right-click the place to copy it)" },
  longitude: { name: "longitude", label: "Longitude", hint: "e.g. 29.629026" },
  streetViewUrl: { name: "streetViewUrl", label: "Street View address", hint: "In Google Maps Street View, choose Share → Embed a map, and paste the address inside src=\"…\"." },
  tagline: { name: "tagline", label: "Tagline", hint: "Also the big heading on the Home page slider." },
} satisfies Record<string, PartField>;

const L = {
  services: { label: "Services", href: "/dashboard/services", about: "The services: their titles, texts, lists and photos." },
  team: { label: "Team members", href: "/dashboard/team", about: "Names, roles, photos and profiles of the team." },
  projects: { label: "Projects", href: "/dashboard/projects", about: "Each project: its title, summary, photos, place and status." },
  news: { label: "News", href: "/dashboard/news", about: "Each story: its title, text, photos and video." },
  partners: { label: "Partners", href: "/dashboard/partners", about: "Each partner: name, logo, country, website and contact." },
  testimonials: { label: "What people say", href: "/dashboard/testimonials", about: "Comments sent from this page appear on Home once you approve them." },
  messages: { label: "Messages", href: "/dashboard/messages", about: "Messages sent with the form on this page arrive here." },
};

/** Numbers the parts 1, 2, 3… in the order given. */
function parts(list: Omit<PagePart, "number">[]): PagePart[] {
  return list.map((p, i) => ({ ...p, number: i + 1 }));
}

const HEADER = "The photo header at the top: the pictures that fade from one to the next, the big title and the words beside it.";

export const SITE_PAGES: SitePage[] = [
  {
    id: "home",
    name: "Home",
    about: "The first page: slider, introduction, mission, services, projects, team, partners and more.",
    path: "/",
    parts: HOME_PARTS.map((p) => ({ id: p.id, number: p.number, name: p.name, about: p.about, anchor: p.anchor, fields: [], lists: p.lists, automatic: p.automatic })),
  },
  {
    id: "about",
    name: "About",
    about: "Who we are, mission and vision, objectives, services, where we work, achievements, how we work and more.",
    path: "/about",
    place: "about.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "about.header", fields: [F.heroText], lists: [] },
      { id: "facts", name: "Blue band with three figures", about: "Working since, main intervention areas and intervention domains.", anchor: "", fields: [], lists: [], automatic: "The number of intervention areas and domains is counted from your details and services." },
      { id: "who", name: "Who we are", about: "The programme's description and the photos beside it.", anchor: "who", place: "about.portrait", fields: [F.aboutText], lists: [] },
      { id: "mission", name: "Mission and vision", about: "The dark band with the mission, the vision and photos.", anchor: "mission", place: "about.mission", fields: [F.mission, F.vision], lists: [] },
      { id: "objectives", name: "Strategic objectives", about: "The general objective and the numbered specific objectives.", anchor: "objectives", fields: [F.generalObjective, F.specificObjectives], lists: [] },
      { id: "services", name: "Our services", about: "Each intervention domain in full, with its photo.", anchor: "services", fields: [], lists: [L.services] },
      { id: "targets", name: "Who we work for", about: "The target groups and beneficiaries.", anchor: "target-groups", fields: [], lists: [] },
      { id: "areas", name: "Where we work", about: "The blue box with the main intervention areas and the other districts reached.", anchor: "areas", fields: [F.coreDistricts, F.otherDistricts], lists: [] },
      { id: "achievements", name: "Key achievements", about: "The figures and the community-based structures.", anchor: "achievements", fields: [], lists: [] },
      { id: "approaches", name: "How we work", about: "The technical approaches, as numbered cards.", anchor: "approaches", fields: [], lists: [] },
      { id: "structure", name: "How we are organised", about: "The organisational chart; each box links to the people in it.", anchor: "structure", fields: [], lists: [L.team], automatic: "The numbers in the chart are counted from the team members." },
      { id: "team", name: "Our team", about: "A preview of the first three team members.", anchor: "team", fields: [], lists: [L.team] },
    ]),
  },
  {
    id: "team",
    name: "Our team",
    about: "The key technical team and how the programme is organised.",
    path: "/team",
    place: "team.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "team.header", fields: [], lists: [] },
      { id: "facts", name: "Blue band with three figures", about: "Permanent staff, field team and working since.", anchor: "", fields: [], lists: [] },
      { id: "keyTeam", name: "Key technical team", about: "A card for each person: photo, name, role, expertise and competence.", anchor: "key-team", fields: [], lists: [L.team], },
      { id: "structure", name: "How we are organised", about: "The organisational chart; each box links to the people in it.", anchor: "structure", fields: [], lists: [L.team] },
    ]),
  },
  {
    id: "projects",
    name: "Projects",
    about: "Every area of work with its photo, place and status.",
    path: "/projects",
    place: "projects.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "projects.header", fields: [], lists: [] },
      { id: "facts", name: "Blue band with three figures", about: "Areas of work, in progress and completed.", anchor: "", fields: [], lists: [], automatic: "The numbers are counted from your projects." },
      { id: "list", name: "The projects", about: "One section per project, each with its photo and a link to its own page.", anchor: "", fields: [], lists: [L.projects] },
    ]),
  },
  {
    id: "news",
    name: "News",
    about: "The stories, newest first. While there are none, the page says news is coming soon.",
    path: "/news",
    place: "news.header",
    parts: parts([
      { id: "header", name: "Header", about: "The top of the page: the latest story over its photos (or, with no stories yet, the title).", anchor: "", place: "news.header", fields: [], lists: [] },
      { id: "stories", name: "The stories", about: "Every story, the videos and photos from the stories.", anchor: "stories", fields: [], lists: [L.news] },
      { id: "empty", name: "News is coming soon", about: "Shown while no story is published.", anchor: "", fields: [], lists: [] },
    ]),
  },
  {
    id: "partners",
    name: "Partners",
    about: "Who we work with, the partner maps, where we are going and how to become a partner.",
    path: "/partners",
    place: "partners.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "partners.header", fields: [], lists: [] },
      { id: "intro", name: "Who we work with", about: "The introduction, the key donors sentence and the partners in numbers.", anchor: "", fields: [], lists: [L.partners] },
      { id: "international", name: "International partners", about: "The map of Europe and a card for each international partner.", anchor: "international", fields: [], lists: [L.partners] },
      { id: "misereor", name: "MISEREOR photo slide", about: "Photos of the work with MISEREOR, beside its name, logo and description.", anchor: "misereor", place: "partners.misereor", fields: [], lists: [L.partners] },
      { id: "local", name: "Local partners", about: "The map of Rwanda and a card for each local partner.", anchor: "local", fields: [], lists: [L.partners] },
      { id: "going", name: "Where we are going", about: "The partnership text from the programme's document.", anchor: "where-we-are-going", fields: [], lists: [] },
      { id: "become", name: "Become a partner", about: "The invitation and the button to the Contact page.", anchor: "become-a-partner", fields: [], lists: [] },
    ]),
  },
  {
    id: "gallery",
    name: "Gallery",
    about: "Every photo from the projects and stories.",
    path: "/gallery",
    place: "gallery.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "gallery.header", fields: [], lists: [] },
      { id: "facts", name: "Blue band with figures", about: "Photos, stories and projects.", anchor: "", fields: [], lists: [], automatic: "The numbers are counted from the photos of your projects and stories." },
      { id: "albums", name: "The photos", about: "The photos, grouped by project and story.", anchor: "", fields: [], lists: [L.projects, L.news] },
    ]),
  },
  {
    id: "contact",
    name: "Contact",
    about: "Contact details, the message form, the map and the comment form.",
    path: "/contact",
    place: "contact.header",
    parts: parts([
      { id: "header", name: "Header", about: HEADER, anchor: "", place: "contact.header", fields: [], lists: [] },
      { id: "details", name: "Contact details and message form", about: "Office, phone, email, social media, and the form to send a message.", anchor: "", fields: [F.location, F.address, F.phone, F.contactEmail, F.facebookUrl, F.twitterUrl, F.linkedinUrl], lists: [L.messages] },
      { id: "map", name: "Find us", about: "The map, Street View and directions.", anchor: "find-us", fields: [F.latitude, F.longitude, F.mapLink, F.streetViewUrl], lists: [], automatic: "The map shows only when both latitude and longitude are filled in." },
      { id: "comment", name: "Tell us what you think", about: "The form visitors use to leave a comment.", anchor: "comment", fields: [], lists: [L.testimonials] },
    ]),
  },
  {
    id: "layout",
    name: "On every page",
    about: "The top menu and the footer.",
    path: "/",
    parts: parts([
      { id: "menu", name: "Top menu", about: "The menu words and the Contact button at the top of every page.", anchor: "", fields: [], lists: [] },
      { id: "footer", name: "Footer", about: "The columns at the bottom of every page.", anchor: "", fields: [F.tagline], lists: [], automatic: "The footer also shows the first paragraph of About the program and your contact details." },
    ]),
  },
];

export function sitePage(id: string): SitePage | undefined {
  return SITE_PAGES.find((p) => p.id === id);
}

export function pagePart(pageId: string, partId: string): PagePart | undefined {
  return sitePage(pageId)?.parts.find((p) => p.id === partId);
}

/** The address of a part on the website, for "See it on the website". */
export function partHref(page: SitePage, part: PagePart): string {
  return part.anchor ? `${page.path === "/" ? "/" : page.path}#${part.anchor}` : page.path;
}
