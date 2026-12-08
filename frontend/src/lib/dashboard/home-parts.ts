import type { HomePartId } from "@/lib/page-text";
import { picturesOf, type PlaceKey, type SiteImageRow } from "@/lib/site-images";
import type { NewsSummary, ProjectSummary, SiteInfo, TeamMember } from "@/lib/types";

/** A site field edited in a part, with the label and hint staff see (as on the About & contact info page). */
export interface PartSiteField {
  name: "tagline" | "heroText" | "mission" | "vision" | "facebookUrl";
  label: string;
  rows?: number;
  hint?: string;
  type?: "url";
}

/** One part of the Home page, as staff see it in Dashboard → Pages → Home. */
export interface HomePart {
  id: HomePartId;
  number: number;
  name: string;
  /** One line: what this part is. */
  about: string;
  /** Its id on the website, for "See it on the website" (/#anchor). */
  anchor: string;
  /** Background of its preview, close to the website's. */
  bg: string;
  dark: boolean;
  siteFields: PartSiteField[];
  picture?: { place: PlaceKey; label: string; hint: string };
  /** Lists this part shows, edited elsewhere. */
  lists: { label: string; href: string; about: string }[];
  /** What the site chooses by itself. */
  automatic?: string;
}

export const HOME_PARTS: HomePart[] = [
  {
    id: "slider",
    number: 1,
    name: "Big slider at the top",
    about: "The first thing visitors see: one slide per page (About, Projects, News, Partners, Our team, Gallery, Contact), changing every 7 seconds.",
    anchor: "hero",
    bg: "bg-navy",
    dark: true,
    siteFields: [],
    lists: [],
    automatic: "Each slide's photo is the first picture of that page's header slider (Pictures & sliders) not already used by an earlier slide.",
  },
  {
    id: "intro",
    number: 2,
    name: "Introduction and blue card",
    about: "The blue band under the slider: the introduction on the left, a card with a photo on the right.",
    anchor: "about",
    bg: "bg-[#0077b6]",
    dark: true,
    siteFields: [],
    lists: [],
  },
  {
    id: "mission",
    number: 3,
    name: "Our mission",
    about: "A dark blue strip with the mission and a button to the About page.",
    anchor: "mission",
    bg: "bg-[#0b4f6c]",
    dark: true,
    siteFields: [{ name: "mission", label: "Mission", rows: 3, hint: "Also shown on the About page." }],
    lists: [],
  },
  {
    id: "services",
    number: 4,
    name: "Our services",
    about: "A photo with the heading, then one column per service.",
    anchor: "services",
    bg: "bg-[linear-gradient(180deg,#0b4f6c_0%,#5b8fa8_30%,#e6f2f7_100%)]",
    dark: true,
    siteFields: [],
    picture: { place: "home.services", label: "Photo with the heading", hint: "A tall or square photo of the work." },
    lists: [{ label: "Services", href: "/dashboard/services", about: "Each service is one column: its title, summary and what it includes." }],
  },
  {
    id: "work",
    number: 5,
    name: "Our work",
    about: "Your projects as a list; choosing one shows its photo and facts.",
    anchor: "work",
    bg: "bg-mist",
    dark: false,
    siteFields: [],
    lists: [{ label: "Projects", href: "/dashboard/projects", about: "Every project is listed here with its photo, place and status." }],
  },
  {
    id: "team",
    number: 6,
    name: "Our team",
    about: "Two team members at a time, with their photo and a few words.",
    anchor: "team",
    bg: "bg-white",
    dark: false,
    siteFields: [],
    lists: [{ label: "Team members", href: "/dashboard/team", about: "Names, roles, photos and the words shown come from each team member." }],
  },
  {
    id: "vision",
    number: 7,
    name: "Our vision",
    about: "The vision, and a blue circle that counts your projects.",
    anchor: "vision",
    bg: "bg-white",
    dark: false,
    siteFields: [{ name: "vision", label: "Vision", rows: 3, hint: "Also shown on the About page." }],
    lists: [{ label: "Projects", href: "/dashboard/projects", about: "The circle counts the projects marked completed (or, before any is completed, those in progress)." }],
    automatic: "The number in the circle is counted by the site from your projects.",
  },
  {
    id: "partners",
    number: 8,
    name: "Working together",
    about: "The partners section: a photo with partner logos, words about working together and how to partner.",
    anchor: "partners",
    bg: "bg-[linear-gradient(180deg,#0369a1_0%,#023e7d_70%,#012a4a_100%)]",
    dark: true,
    siteFields: [],
    picture: { place: "home.partners", label: "Photo in this part", hint: "A photo with partners or visitors." },
    lists: [{ label: "Partners", href: "/dashboard/partners", about: "The partner names and the logos under the photo come from your partners." }],
  },
  {
    id: "news",
    number: 9,
    name: "News from the field",
    about: "Your latest story large, and the next three beside it.",
    anchor: "news",
    bg: "bg-white",
    dark: false,
    siteFields: [],
    lists: [{ label: "News", href: "/dashboard/news", about: "Shows your four latest published stories." }],
  },
  {
    id: "strip",
    number: 10,
    name: "Partner logos",
    about: "A light strip where your partners' logos glide past.",
    anchor: "partner-strip",
    bg: "bg-mist",
    dark: false,
    siteFields: [],
    lists: [{ label: "Partners", href: "/dashboard/partners", about: "Each partner with a logo appears in the moving strip." }],
  },
  {
    id: "stories",
    number: 11,
    name: "Our stories and questions",
    about: "A photo with “Our stories”, and a button to send you a message.",
    anchor: "stories",
    bg: "bg-deep",
    dark: true,
    siteFields: [{ name: "facebookUrl", label: "Facebook page address", type: "url", hint: "Full address starting with https://. Leave empty to hide the Facebook link." }],
    picture: { place: "home.stories", label: "Background photo", hint: "A wide photo; it is shown tinted blue behind the words." },
    lists: [{ label: "News", href: "/dashboard/news", about: "The video-style picture opens your latest story." }],
  },
  {
    id: "testimonials",
    number: 12,
    name: "What people say",
    about: "The last part before the footer: comments from the people you work with, two at a time.",
    anchor: "what-people-say",
    bg: "bg-white",
    dark: false,
    siteFields: [],
    lists: [{ label: "What people say", href: "/dashboard/testimonials", about: "Comments appear here once you approve them." }],
  },
];

/** The photo shown in a part's preview: its own picture, or the first project / story it shows. */
export function partPhoto(
  part: HomePart,
  d: { pictures: SiteImageRow[]; projects: Pick<ProjectSummary, "coverImage">[]; news: Pick<NewsSummary, "coverImage">[]; team: Pick<TeamMember, "photo">[] },
): string | null {
  if (part.picture) return picturesOf(d.pictures, part.picture.place)[0] ?? null;
  if (part.id === "slider" || part.id === "work") return d.projects[0]?.coverImage ?? null;
  if (part.id === "news") return d.news[0]?.coverImage ?? null;
  if (part.id === "team") return d.team.find((m) => m.photo)?.photo ?? null;
  return null;
}

export function homePart(id: string): HomePart | undefined {
  return HOME_PARTS.find((p) => p.id === id);
}

/** Values the preview needs from the site info. */
export type PartSite = Pick<SiteInfo, PartSiteField["name"] | "aboutText" | "featureImage" | "featureTitle" | "featureText" | "featureButton" | "featureLink">;
