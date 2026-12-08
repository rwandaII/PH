/**
 * The fixed words of every page except Home (Home's are in ../page-text.ts), page by page and
 * part by part, in website order. Each original is copied exactly from the code it replaced;
 * "\n" is a line break. Keys: <page>.<part>.<name>. No "@/" imports here: the backend reads this
 * file to know which keys it may save (backend/scripts/sync-page-words.ts).
 */
import type { WordDef, WordKind } from "./types";

const def =
  (page: string) =>
  (part: string, key: string, kind: WordKind, label: string, original: string, hint?: string): WordDef => ({
    key: `${page}.${part}.${key}`,
    page,
    part,
    kind,
    label,
    original,
    hint,
  });

const NEW_LINE = "Press Enter to start a new line.";

const about = def("about");
const team = def("team");
const projects = def("projects");
const news = def("news");
const partners = def("partners");
const gallery = def("gallery");
const contact = def("contact");
const layout = def("layout");

export const PAGE_WORDS: WordDef[] = [
  // ---------- About ----------
  about("header", "title", "line", "Big title", "About the program"),
  about("header", "place", "line", "Place under the title", "Musanze, Northern Province, Rwanda"),
  about("header", "contact", "button", "Button in the page menu", "Contact us"),
  about("facts", "since", "line", "First figure: words", "Working since"),
  about("facts", "sinceValue", "line", "First figure: the year", "2007"),
  about("facts", "districts", "line", "Second figure: words", "Main intervention areas", "The number is counted from the main intervention areas (About & contact info)."),
  about("facts", "domains", "line", "Third figure: words", "Intervention domains", "The number is counted from your services."),
  about("who", "heading", "line", "Heading", "Who we are"),
  about("who", "empty", "paragraph", "Shown while the text below is empty", "Information about the program will appear here soon."),
  about("mission", "missionHeading", "line", "Mission heading", "Our mission"),
  about("mission", "visionHeading", "line", "Vision heading", "Our vision"),
  about("objectives", "heading", "line", "Heading", "Strategic objectives"),
  about("objectives", "general", "line", "Label above the general objective", "General objective"),
  about("objectives", "specific", "line", "Label above the specific objectives", "Specific objectives"),
  about("services", "heading", "line", "Heading", "Our services"),
  about("services", "text", "paragraph", "Sentence under the heading", "The programme works in {count} intervention domains.", "{count} becomes the number of services, in words (four)."),
  about("services", "includes", "line", "Label above each service's list", "What it includes"),
  about("services", "photoLabel", "line", "Small label on each photo", "Service"),
  about("targets", "eyebrow", "line", "Small label above the heading", "Target groups and beneficiaries"),
  about("targets", "heading", "line", "Heading", "Who we work for"),
  about("areas", "heading", "line", "Heading", "Where we work"),
  about("areas", "main", "line", "Box title", "Main intervention areas"),
  about("areas", "region", "line", "Line under the box title", "North-western Rwanda"),
  about("areas", "also", "line", "Label above the other districts", "Also worked in"),
  about("achievements", "eyebrow", "line", "Small label above the heading", "What we have done"),
  about("achievements", "heading", "line", "Heading", "Key achievements"),
  about("achievements", "structures", "line", "Label above the list of structures", "Community-based structures"),
  about("approaches", "eyebrow", "line", "Small label above the heading", "Technical approaches and implementation strategy"),
  about("approaches", "heading", "line", "Heading", "How we work"),
  about(
    "approaches",
    "text",
    "paragraph",
    "Sentence under the heading",
    "The Hydraulic Programme adopts the following complementary and integrated implementation approaches to ensure community participation, sustainable WASH services, behavioral change and environmental resilience.",
  ),
  about("structure", "heading", "line", "Heading", "How we are organised"),
  about("team", "heading", "line", "Heading", "Our team"),
  about(
    "team",
    "text",
    "paragraph",
    "Sentence under the heading",
    "Our key technical team: a competent multidisciplinary team across the Water, Sanitation and Hygiene (WASH) domains, supported by field extensionists.",
  ),
  about("team", "button", "button", "Button", "Meet the whole team"),

  // ---------- Our team ----------
  team("header", "title", "line", "Big title", "Our team"),
  team("header", "place", "line", "Place under the title", "Musanze, Northern Province, Rwanda"),
  team(
    "header",
    "text",
    "paragraph",
    "Text under the title",
    "A competent multidisciplinary technical team with the expertise and capacity to perform a wide range of tasks across the Water, Sanitation and Hygiene (WASH) domains.",
  ),
  team("facts", "staff", "line", "First figure: words", "Permanent staff"),
  team("facts", "staffValue", "line", "First figure: the number", "6"),
  team("facts", "field", "line", "Second figure: words", "Field team"),
  team("facts", "fieldValue", "line", "Second figure: the number", "12"),
  team("facts", "since", "line", "Third figure: words", "Working since"),
  team("facts", "sinceValue", "line", "Third figure: the year", "2007"),
  team("keyTeam", "eyebrow", "line", "Small label above the heading", "Technical expertise and areas of competence"),
  team("keyTeam", "heading", "line", "Heading", "Key technical team"),
  team("keyTeam", "empty", "paragraph", "Shown while there are no team members", "Team profiles will appear here soon."),
  team("structure", "heading", "line", "Heading", "How we are organised"),
  team(
    "structure",
    "text",
    "paragraph",
    "Text",
    "The programme works under the development department of the Catholic Diocese of Ruhengeri. Choose a box to see the people who work there.",
  ),
  team("structure", "button", "button", "Button", "Work with us"),

  // ---------- Projects ----------
  projects("header", "title", "line", "Big title", "Our projects"),
  projects("header", "place", "line", "Place under the title", "Ruhengeri Diocese and beyond"),
  projects(
    "header",
    "text",
    "paragraph",
    "Text under the title",
    "Since 2007 the program has supplied water, promoted hygiene and sanitation and protected the environment, specifically for poor people living in remote areas.",
  ),
  projects("header", "support", "button", "Button in the page menu", "Support our work"),
  projects("facts", "areas", "line", "First figure: words", "Areas of work", "The numbers are counted from your projects."),
  projects("facts", "ongoing", "line", "Second figure: words", "In progress"),
  projects("facts", "completed", "line", "Third figure: words", "Completed"),
  projects("list", "where", "line", "Label “Where”", "Where"),
  projects("list", "status", "line", "Label “Status”", "Status"),
  projects("list", "defaultPlace", "line", "Place shown when a project has none", "Ruhengeri Diocese"),
  projects("list", "button", "button", "Button under each project", "Read about this project"),
  projects("list", "empty", "paragraph", "Shown while there are no projects", "No projects have been published yet."),

  // ---------- News ----------
  news("header", "title", "line", "Big title", "News from the field"),
  news("header", "read", "button", "Button on the latest story", "Read the story"),
  news("stories", "all", "line", "Menu: all stories", "All stories"),
  news("stories", "gallery", "line", "Menu and heading: photos", "From the gallery"),
  news("stories", "share", "button", "Button in the page menu", "Share news with us"),
  news("stories", "more", "line", "Heading above the other stories", "More stories"),
  news("stories", "moreSoon", "paragraph", "Shown when there is only one story", "More stories will appear here as they are published."),
  news("stories", "videos", "paragraph", "Sentence above the videos", "Watch our work in the field. Press play on any video."),
  news("empty", "heading", "line", "Heading", "News is coming soon"),
  news(
    "empty",
    "text",
    "paragraph",
    "Text",
    "Stories from our work in the field will be published here. In the meantime, you can read about our areas of work, see photos from the field, or write to us.",
  ),
  news("empty", "projects", "button", "First button", "Our areas of work"),
  news("empty", "gallery", "button", "Second button", "Photo gallery"),
  news("empty", "contact", "button", "Third button", "Contact us"),

  // ---------- Partners ----------
  partners("header", "title", "line", "Big title", "Our\nPartners", NEW_LINE),
  partners("header", "subtitle", "line", "Words beside the title", "Working\ntogether for\nsafe water", NEW_LINE),
  partners("intro", "heading", "line", "Heading", "Who we work with"),
  partners("intro", "figPartners", "line", "Figure: all partners", "Partners and stakeholders"),
  partners("intro", "figInternational", "line", "Figure: international partners", "International partners"),
  partners("intro", "figLocal", "line", "Figure: local partners", "Local partners"),
  partners("intro", "figCountry", "line", "Figure: one country abroad", "Country abroad"),
  partners("intro", "figCountries", "line", "Figure: several countries abroad", "Countries abroad"),
  partners("intro", "sinceLabel", "line", "Dark box: small label", "Since 2007"),
  partners("intro", "since", "paragraph", "Dark box: text", "MISEREOR: privileged partner that finances the Hydraulic Program from 2007 up to today."),
  partners("intro", "jumpGoing", "line", "Page menu: Where we are going", "Where we are going"),
  partners("intro", "jumpBecome", "line", "Page menu: Become a partner", "Become a partner"),
  partners("international", "eyebrow", "line", "Small label above the heading", "From Europe to Ruhengeri"),
  partners("international", "heading", "line", "Heading", "International partners"),
  partners("local", "eyebrow", "line", "Small label above the heading", "Here in Rwanda"),
  partners("local", "heading", "line", "Heading", "Local partners"),
  partners("going", "eyebrow", "line", "Small label above the heading", "Partnership"),
  partners("going", "heading", "line", "Heading", "Where we are going"),
  partners("going", "number", "line", "Big number", "15+"),
  partners("going", "numberText", "line", "Words beside the big number", "years of experience in water, sanitation and hygiene"),
  partners("become", "heading", "line", "Heading", "Become a partner"),
  partners("become", "text", "paragraph", "Text", "Fund a project, co-build with us, or share your expertise. Tell us how you would like to help."),
  partners("become", "button", "button", "Button", "Contact us"),

  // ---------- Gallery ----------
  gallery("header", "title", "line", "Big title", "Photo gallery"),
  gallery("header", "place", "line", "Place under the title", "Ruhengeri Diocese"),
  gallery(
    "header",
    "text",
    "paragraph",
    "Text under the title",
    "Photos from the program's work: water points, schools, trainings and community meetings. Choose any photo to see it full screen.",
  ),
  gallery("facts", "photos", "line", "First figure: words", "Photos", "The numbers are counted from the photos of your projects and stories."),
  gallery("facts", "stories", "line", "Second figure: words", "Stories"),
  gallery("facts", "projects", "line", "Third figure: words", "Projects"),
  gallery("albums", "empty", "paragraph", "Shown while there are no photos", "No photos have been published yet."),

  // ---------- Contact ----------
  contact("header", "title", "line", "Big title", "Contact\nUs", NEW_LINE),
  contact("header", "subtitle", "line", "Words beside the title", "We would\nlike to hear\nfrom you", NEW_LINE),
  contact("details", "office", "line", "Office title", "Our office"),
  contact("details", "map", "button", "Link to the map", "See us on the map"),
  contact("details", "phone", "line", "Phone title", "Phone"),
  contact("details", "email", "line", "Email title", "Email"),
  contact("details", "follow", "line", "Social media title", "Follow us"),
  contact("details", "none", "paragraph", "Shown when no contact details are filled in", "Use the form to send us a message. We reply by email."),
  contact("details", "form", "line", "Heading above the message form", "Send us a message"),
  contact("map", "heading", "line", "Heading", "Find us"),
  contact(
    "map",
    "text",
    "paragraph",
    "Text",
    "Our office in Musanze, Northern Province. Use the map or Street View to see where we are, and get directions from where you are.",
  ),
  contact("comment", "heading", "line", "Heading", "Tell us what you think about us"),
  contact(
    "comment",
    "text",
    "paragraph",
    "Text",
    "Has our work made a difference for you, your school or your community? Share a few words. After our team reads and approves your comment, it appears with your name in “What people say” on our home page.",
  ),
  contact("comment", "form", "line", "Heading above the comment form", "Your comment"),

  // ---------- On every page: top menu and footer ----------
  layout("menu", "about", "line", "Menu: About", "About us"),
  layout("menu", "projects", "line", "Menu: Projects", "Projects"),
  layout("menu", "news", "line", "Menu: News", "News"),
  layout("menu", "partners", "line", "Menu: Partners", "Partners"),
  layout("menu", "team", "line", "Menu: Our team", "Our team"),
  layout("menu", "contact", "line", "Contact button (top right)", "Contact\nUs", NEW_LINE),
  layout("footer", "aboutHeading", "line", "First column: title", "About us"),
  layout("footer", "aboutProgram", "line", "Link to About", "About the program"),
  layout("footer", "aboutTeam", "line", "Link to Our team", "Our team"),
  layout("footer", "linksHeading", "line", "Second column: title", "Quick links"),
  layout("footer", "projects", "line", "Link to Projects", "Projects"),
  layout("footer", "news", "line", "Link to News", "News"),
  layout("footer", "gallery", "line", "Link to the gallery", "Photo gallery"),
  layout("footer", "partners", "line", "Link to Partners", "Partners"),
  layout("footer", "contact", "line", "Link to Contact", "Contact"),
  layout("footer", "contactHeading", "line", "Third column: title", "Contact"),
  layout("footer", "office", "line", "Third column: office label", "Our office"),
];
