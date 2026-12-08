# Dashboard that follows the website (page by page) — design

Date: 2026-11-22. First page to build: **Home**.

## Intent

The staff of the Hydraulic Program find the dashboard confusing: it is arranged by type of content
(News, Partners, Pictures & sliders, About & contact info…), and nothing tells them where on the site
each thing appears. Many words on the site cannot be changed at all, because they are written in the code.

The user wants a dashboard that **shows the website the way visitors see it**: open "Home", see every part
of the home page in order, with its pictures and words, click a part and change it. **Everything** on the
site must be editable, including the fixed headings and sentences. It must be easy for anyone on the staff.

## Goals

- Dashboard start: the website's pages as tiles. Opening a page lists its parts top to bottom, each with a
  small preview (its pictures and words) and an **Edit** button.
- Every word and picture visitors see can be changed, from the part where it appears.
- Editing one part shows only that part's fields, in the order they appear on the site, with a preview
  that updates while typing (like Dashboard → Home page card today).
- Lists (news, projects, team, partners, services, testimonials, certificates) are reached from the part
  that shows them ("This part shows your 4 latest news stories → Manage news").

## Non-goals (for now)

- Reordering, hiding or adding parts of a page.
- Choosing which stories or projects the home slider shows (it stays automatic; the editor explains it).
- Editing directly on the live website (approach B, not chosen).
- Translations / several languages.

## Anti-goals (a failure even if it works)

- The public site looks different or gets slower. Page words must be cached like the rest of the content
  and served from the pre-built pages.
- Any word on the site changes by itself when this ships. Until staff edit a word, the site shows today's word.
- Staff have to know web addresses, keys or code names to find something.
- A blank field silently empties a heading on the site with no way back (see "Back to the original words").

## Approaches considered

- **A. Dashboard that follows the website, section by section — chosen by the user.** Pages as tiles,
  parts in order with previews, an editor per part. Reuses the existing list editors; the public site's
  look and code paths stay as they are apart from reading words from the database.
- B. Edit directly on the live website (pencils on every word). Most natural, but touches every public
  component, fights the sliders and scroll animations, works badly on phones, and risks breaking the layout.
- C. Today's forms regrouped by page. Quickest, but still forms without pictures — the confusion stays.

## How it works

### 1. Fixed words move into the database ("page words")

- New table `page_text`: `key` (VARCHAR 120, primary key), `value` (TEXT), `updated_at`.
- One registry file in the frontend, `src/lib/page-text.ts`, lists every word on the site:
  `key` (e.g. `home.vision.heading`), page, part, label staff see ("Heading"), the **original words**
  (today's text, copied exactly from the code), kind (`line` | `paragraph` | `button`), optional hint.
- The backend keeps the list of allowed keys (same "keep in step" pattern as `SITE_IMAGE_PLACES`) and rejects
  unknown keys.
- API: `GET /api/public/page-text` → all saved words `{ key: value }`. `PUT /api/admin/page-text` with
  `{ key: value, ... }` saves several at once; sending the original words or `null` for a key deletes its row
  (back to the original). Admin changes already trigger the site refresh (`refreshAfterChanges`).
- Public pages read words through one helper, e.g. `words("home.vision.heading")`: the saved word if there
  is one, else the original. Fetched with the other content (cached, tag `content`), so pages stay pre-built.
- Line breaks a heading uses today (e.g. "Our vision for / safe water") are kept by letting a line-kind word
  contain a new line, shown as a break.

### 2. Back to the original words

Every word field has a small "Use the original words" link that refills it with the original text. An
empty field always means "original words": staff cannot blank a heading (hiding parts is a non-goal).

Words that contain a number the site counts (e.g. "Projects completed so far, out of 12 we have published")
use placeholders such as `{total}`; the field's hint says what each placeholder becomes, and saving is
refused if a placeholder the original has is missing.

### 3. Dashboard layout

- **Sidebar**, grouped so staff know where to go:
  - *Website*: **Pages** (new, first item).
  - *Lists*: News, Projects, Team members, Partners, Services, Certificates, What people say.
  - *Inbox*: Messages, Comments.
  - *Settings*: Admin accounts, My password, Statistics.
  - "Home page card" leaves the menu (it becomes part 2 of Home). "Pictures & sliders" and
    "About & contact info" stay until every page they serve is covered, then leave the menu.
- **Pages** (`/dashboard/pages`): one tile per page: Home, About, Our team, Projects, News, Partners,
  Gallery, Certificates, Contact, plus **"On every page: top menu and footer"**. Each tile shows the page's
  own photo (its header slider's first picture; Home: the first slide) and its name. Pages not built yet show
  "Coming soon" and link to where those things are edited today.
- **A page** (`/dashboard/pages/home`): its parts in website order. Each part: number, name in plain words
  ("2. Blue card beside the introduction"), a small preview drawn from the real content (photos as thumbnails,
  headings and the start of the text), an **Edit** button and "See it on the website" (opens the site at that part).
- **A part's editor** (`/dashboard/pages/home/<part>`): fields top to bottom in the part's order — pictures
  (same `ImageField` / picture places), words (page words and existing site fields like Mission), and for
  lists a box saying what is shown and linking to the list editor. One **Save** for the whole part. A preview
  beside the form updates as staff type; where the website's own component can be reused (as `HomeCard` is),
  use it, otherwise a close drawing of the part. Back link to the page.

### 4. Home: the parts and what each editor holds

| # | Part (as staff see it) | Words to edit | Pictures | Lists / automatic |
|---|---|---|---|---|
| 1 | Big slider at the top | Tagline, introduction (site fields); slide labels "Featured project", "Latest news", "Our projects"; button "Read more" | — (slides use project / story photos) | Explains: slide 1 = first project, 2–3 = two latest stories, 4 = second project; links to Projects and News |
| 2 | Introduction and blue card | First paragraph of "About the program" (shown here; edits the About text); the card (photo, title, text, button, link) | Card photo | — |
| 3 | Our mission | Heading "Our mission", Mission (site field), button "Learn more" | — | — |
| 4 | Our services | Section heading and words | "Photo beside Our services" | Services list → Manage services |
| 5 | Our work | "Our work", its sentence, "All projects" | — | Projects → Manage projects |
| 6 | Our team | "View full profile" and other words | — | Team members → Manage team |
| 7 | What people say | "What people say", its sentence | — | Testimonials → What people say |
| 8 | Our vision | "Our vision for safe water", Vision (site field), "About our work"; counter words ("water projects completed", "Our progress"…) | — | Counter is automatic (projects completed / in progress); explained |
| 9 | Working together (partners) | Heading, two paragraphs, "Our partners", "See each partner", the "How to partner" notice, "Become a partner", "In partnership with", "See our partners" | "Photo in the partners section" | Partners → Manage partners |
| 10 | News from the field | Heading, "All news", "Read the story", "More from the program" | — | 4 latest stories → Manage news |
| 11 | Partner logos strip | "Together for safe water", "Our partners", its sentence, "Meet our partners" | — | Partner logos → Manage partners |
| 12 | Our stories and questions | "Our stories", "View all stories", "Follow us on Facebook", "Do you have more questions about our work?", "Send us a message" | "Background of Our stories" | Facebook link (site field) |

The builder finds the exact list by reading `src/app/(site)/page.tsx` and the components it uses
(HeroSlider, ServicesSection, ProjectsShowcase, TeamCarousel, TestimonialsCarousel, PartnerBadge,
PartnerMarquee); every visible word there goes in the registry. Words only screen readers hear
(aria-labels like "Previous team members") stay in code.

### 5. Order of work

1. Page words (table, API, registry, helper) + the Pages tile screen + the Home page with all 12 parts. Ship, let
   the user try it.
2. On every page: top menu and footer.
3. About, Our team, Projects, News, Partners, Gallery, Certificates, Contact (one at a time, same pattern),
   including the About texts now in `src/lib/profile.ts`.
4. Remove "Pictures & sliders" and "About & contact info" from the menu once nothing depends on them.

## Constraints

- Stack stays as is: Next.js 16 frontend, Express + Prisma + MySQL backend (port 3307), existing dashboard
  UI helpers (`components/dashboard/ui.tsx`, `ImageField`).
- Migrations are added as SQL files and applied with `prisma migrate deploy` (no resets).
- Backend tests (vitest, test database `_test`) cover the page-words API; frontend passes lint and build;
  each shipped page is checked in a real browser (dashboard edit → website shows it).
- Do only what this design covers; anything new beyond it is asked first.

## Calls made by Claude (the user can change them)

- Previews are drawn from the real content, not live screenshots of the site (12 live mini-websites on one
  screen would be slow).
- Empty word field = original words; headings and sentences can be changed but not removed.
- Part 2 edits only the first paragraph of "About the program" (the one Home shows); it is saved back into
  the About text, and the hint says it also appears on the About page.
- "See it on the website" needs each Home part to have an id on the site (`#services`, `#vision`…); adding
  missing ids is allowed (no visible change).
- Sidebar regrouped into Website / Lists / Inbox / Settings; "Home page card" folds into Home.
- Statistics moves under Settings.

## Left to the builder

- Exact look of tiles, part previews and the editors, within the existing dashboard style.
- Registry key names.
- How the preview is drawn for parts whose website component can't be reused.
