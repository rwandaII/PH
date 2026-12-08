# Page-based dashboard: Home — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Staff edit every word and picture of the Home page from a dashboard that shows Home's 12 parts in website order, each with a preview and an editor.

**Architecture:** Fixed words move into a `page_text` table (key → saved words); a frontend registry holds every key with its original words, so the site shows the original until staff save something. The public Home page reads its words through the registry and passes them as props to its client components. The dashboard gets a Pages screen (tiles), a Home screen (parts list with previews) and one generic part editor driven by a part registry; the intro part reuses the Home page card editor.

**Tech Stack:** Next.js 16 (App Router) + React 19 + Tailwind, Express + Zod 4 + Prisma 6 + MySQL 8.4, vitest + supertest.

**Spec:** `docs/superpowers/specs/2026-11-22-page-based-dashboard-design.md`

## Global Constraints

- The public site must look exactly as today until staff save a word: original words are copied character for character from the current code.
- An empty word field means "original words"; a word can never be saved blank (the API deletes the row instead).
- Words that contain placeholders (`{total}`) must keep every placeholder the original has; the API refuses otherwise.
- Page words are fetched with `getPublicOr` (cached, tag `content`), so pages stay pre-built; no new per-request fetches.
- Migrations: SQL file in `backend/prisma/migrations/`, applied with `npx prisma migrate deploy` (never `migrate dev` / reset). Stop the API process before `npx prisma generate` (Windows file lock).
- Words only screen readers hear (aria-labels) stay in code.
- Commit only when the user asks.
- Read `frontend/node_modules/next/dist/docs/` before using a Next.js API you are not sure of (frontend/AGENTS.md).

## Review Focus

- A word saved with a line break in a heading ("Our vision for⏎safe water") must show as a line break, not run together → Task 2 renders words with `whitespace-pre-line` or `<br/>`; check in the browser step.
- API down or `page_text` empty → Home shows every original word (fallback `{}`) → Task 2 verification compares Home text before/after.
- A saved key that is no longer in the registry must be ignored, not crash → `wordsFrom` test in Task 2 step.
- Very long input → API caps by kind (line 300, button 60, paragraph 3000) and the inputs carry `maxLength` → Task 1 test `rejects words that are too long`.
- Staff paste HTML or a script → stored and shown as plain text (React escapes) → Task 1 test stores `<b>x</b>` unchanged.

---

### Task 1: Page words in the backend

**Files:**
- Create: `backend/prisma/migrations/20261122120000_page_text/migration.sql`
- Modify: `backend/prisma/schema.prisma` (new model `PageText`)
- Create: `backend/src/lib/page-text.ts`
- Modify: `backend/src/routes/public.ts`, `backend/src/routes/admin.ts`
- Modify: `backend/test/helpers.ts` (`resetDb` also empties `pageText`)
- Create: `backend/test/page-text.test.ts`

**Interfaces:**
- Produces: `GET /api/public/page-text` and `GET /api/admin/page-text` → `Record<string, string>` (saved words only). `PUT /api/admin/page-text` body `Record<string, string | null>` → 200 with the full saved map; `null` or `""` deletes that key's row. 400 with `fields: [{ path: key, message }]` for an unknown key, a missing placeholder or text over the limit.
- Produces: `PAGE_TEXT_KEYS: Record<string, { kind: 'line' | 'button' | 'paragraph'; placeholders?: string[] }>` in `backend/src/lib/page-text.ts` — the Home keys listed in Task 2 (keep in step with the frontend registry, same comment style as `SITE_IMAGE_PLACES`).

- [ ] **Step 1: Write the failing tests** in `backend/test/page-text.test.ts` (pattern of `test/site-images.test.ts`):
  - `saves words and shows them publicly`: PUT `{ 'home.mission.heading': 'Our goal' }` → 200; public GET has `'home.mission.heading': 'Our goal'`.
  - `null or empty brings back the original`: after saving, PUT `{ 'home.mission.heading': null }` and `{ ... : '' }` → public map has no such key.
  - `refuses unknown keys`: PUT `{ 'home.nope': 'x' }` → 400, `fields[0].path === 'home.nope'`.
  - `keeps placeholders`: PUT `{ 'home.vision.doneText': 'All done' }` → 400; with `'Done: {total}'` → 200.
  - `rejects words that are too long`: 301 chars on a line key → 400; 61 on a button key → 400.
  - `stores html as plain text`: `'<b>x</b>'` comes back unchanged.
  - `is staff-only`: PUT without login → 401.
- [ ] **Step 2: Run** `cd backend && npx vitest run test/page-text.test.ts` — Expected: FAIL (404 / table missing).
- [ ] **Step 3: Implement.** Model `PageText { key String @id @db.VarChar(120); value String @db.Text; updatedAt DateTime @updatedAt @map("updated_at"); @@map("page_text") }`; migration creates the table; stop API, `npx prisma migrate deploy`, `npx prisma generate`. Routes: validate each key against `PAGE_TEXT_KEYS`, limits by kind, placeholders present; apply all in one `prisma.$transaction` (upsert or deleteMany). Reply map = all rows as `{key: value}`.
- [ ] **Step 4: Run** `npx vitest run` and `npm run typecheck` — Expected: all tests pass (54 + 7), no type errors.

### Task 2: Home reads its words from the registry

**Files:**
- Create: `frontend/src/lib/page-text.ts` (registry + helpers, no `server-only`, used by site and dashboard)
- Modify: `frontend/src/lib/server-api.ts` (add `getWords`)
- Modify: `frontend/src/app/(site)/page.tsx`, `frontend/src/components/site/{HeroSlider,ServicesSection,ProjectsShowcase,TeamCarousel,TestimonialsCarousel,PartnerBadge}.tsx`

**Interfaces:**
- Consumes: Task 1 `GET /api/public/page-text`.
- Produces (in `lib/page-text.ts`):
  - `type WordKind = "line" | "button" | "paragraph"`
  - `interface WordDef { key: string; part: HomePartId; label: string; original: string; kind: WordKind; hint?: string }`
  - `type HomePartId = "slider" | "intro" | "mission" | "services" | "work" | "team" | "testimonials" | "vision" | "partners" | "news" | "strip" | "stories"`
  - `const WORDS: WordDef[]`
  - `type Words = Record<string, string>`; `function wordsFrom(saved: Record<string, string>): Words` (every registry key → saved or original; unknown saved keys dropped)
  - `function fill(text: string, values: Record<string, string | number>): string` (replaces `{name}`)
  - `function placeholdersOf(text: string): string[]`
  - `const WORD_LIMITS: Record<WordKind, number> = { line: 300, button: 60, paragraph: 3000 }`
- Produces (in `server-api.ts`): `getWords(): Promise<Words>` = `wordsFrom(await getPublicOr("/page-text", {}))`.
- Client components take the words they show as string props (e.g. `TestimonialsCarousel({ items, words: { heading, text, share, empty, first } })`); defaults are not repeated in the components.

Keys (original = the exact current text at that place; `\n` where the code has `<br />`):

| Part | Keys |
|---|---|
| slider | `home.slider.featured`, `home.slider.news`, `home.slider.projects`, `home.slider.button` |
| mission | `home.mission.heading`, `home.mission.button` |
| services | `home.services.heading` ("Our\nservices"), `home.services.button` ("Learn more") |
| work | `home.work.heading`, `home.work.text`, `home.work.link`, `home.work.where`, `home.work.status`, `home.work.button` (ProjectsShowcase "Read more") |
| team | `home.team.profile` |
| testimonials | `home.testimonials.heading`, `.text`, `.share`, `.empty`, `.first` |
| vision | `home.vision.heading` ("Our vision for\nsafe water"), `.link`, `.doneTitle`, `.doneText` ("Projects completed so far, out of {total} we have published."), `.doneLabel`, `.ongoingTitle`, `.ongoingText`, `.ongoingLabel` |
| partners | `home.partners.heading`, `.text1`, `.text2`, `.listTitle`, `.one` ("organisation"), `.many` ("organisations"), `.seeEach`, `.noticeLabel` ("How to partner:"), `.notice`, `.button`, `.badge`, `.badgeLink` |
| news | `home.news.heading`, `.all`, `.read`, `.more` |
| strip | `home.strip.eyebrow`, `.heading`, `.text`, `.button` |
| stories | `home.stories.heading`, `.all`, `.facebook`, `.question`, `.button` |

Backend `PAGE_TEXT_KEYS` gets the same keys and kinds; `home.vision.doneText` has `placeholders: ['total']`.

- [ ] **Step 1: Save today's Home text** — `curl -s http://localhost:3000/ > %TEMP%/home-before.html` and the visible text via Playwright `document.body.innerText` into `home-before.txt`.
- [ ] **Step 2: Implement** the registry, `getWords`, and replace every fixed word on Home (page + listed components) with `words[...]`; headings with `\n` render through a small `Lines` helper (`text.split("\n")` joined by `<br />`). Add section ids missing for "See it on the website": `hero`, `mission`, `work`, `testimonials`, `vision`, `partner-strip`, `stories` (existing: `about`, `services`, `team`, `partners`, `news`).
- [ ] **Step 3: Verify** `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; restart the site; Home's `innerText` equals `home-before.txt` exactly (empty `page_text`).
- [ ] **Step 4: Verify a saved word shows** — PUT `home.mission.heading = "Our goal"` through the API; Home shows "Our goal" on the next load; PUT `null`; Home shows "Our mission" again.

### Task 3: Pages screen, Home parts list and the new menu

**Files:**
- Create: `frontend/src/lib/dashboard/home-parts.ts`
- Create: `frontend/src/app/dashboard/(panel)/pages/page.tsx`, `.../pages/home/page.tsx`
- Create: `frontend/src/components/dashboard/PartPreview.tsx`
- Modify: `frontend/src/components/dashboard/Sidebar.tsx`

**Interfaces:**
- Consumes: Task 2 `WORDS`, `wordsFrom`, `HomePartId`; existing `api()`, `/admin/site`, `/admin/site-images`, `/admin/page-text`, `/admin/stats`, `/public/home`.
- Produces (`home-parts.ts`): `interface HomePart { id: HomePartId; number: number; name: string; about: string; anchor: string; siteFields: (keyof SiteInfo)[]; picture?: PlaceKey; lists: { label: string; href: string; about: string }[]; automatic?: string }` and `const HOME_PARTS: HomePart[]` in website order, with names from the spec table ("Big slider at the top", "Introduction and blue card", …). `siteFields`: slider `tagline, heroText`; mission `mission`; vision `vision`; stories `facebookUrl`. Pictures: services `home.services`, partners `home.partners`, stories `home.stories`.
- Produces: `PartPreview({ part, site, words, pictures }: {...}) → JSX` — photo thumbnail(s) + the part's words in order, clipped to a few lines, in site colours.

- [ ] **Step 1: Sidebar** — groups with small headings: *Website* (Pages `/dashboard/pages`), *Lists* (News, Projects, Team members, Partners, Services, Certificates, What people say), *Inbox* (Messages, Comments with their badges), *Settings* (Statistics, Admin accounts, My password, plus "Pictures & sliders" and "About & contact info" until all pages are done). Remove "Home page card". Overview stays at the top.
- [ ] **Step 2: Pages screen** — tiles for Home, About, Our team, Projects, News, Partners, Gallery, Certificates, Contact, "On every page: top menu and footer". Photo: Home = first project's cover from `/public/home`; others = first picture of their `*.header` place; logo placeholder otherwise. Only Home links to its page; the rest show "Coming soon" and a link to where it is edited today (e.g. About → About & contact info).
- [ ] **Step 3: Home screen** — `HOME_PARTS` in order: number, name, `about`, `PartPreview`, **Edit** (`/dashboard/pages/home/<id>`), "See it on the website" (`/#<anchor>`, new tab). Back link to Pages.
- [ ] **Step 4: Verify** lint + build; in the browser, log in, open Pages → Home, screenshot; every part shows its real words/photo and both links work.

### Task 4: Part editor

**Files:**
- Create: `frontend/src/app/dashboard/(panel)/pages/home/[part]/page.tsx`
- Create: `frontend/src/components/dashboard/WordField.tsx`
- Move: `frontend/src/app/dashboard/(panel)/home-card/page.tsx` → editor for part `intro` (`frontend/src/components/dashboard/IntroPartEditor.tsx`), plus a field for the first paragraph of `aboutText`; `/dashboard/home-card` redirects to `/dashboard/pages/home/intro`.

**Interfaces:**
- Consumes: Task 2 registry, Task 3 `HOME_PARTS`, `PartPreview`; existing `ImageField`, `/admin/site` (partial PUT), `/admin/site-images`, Task 1 `PUT /admin/page-text`.
- Produces: `WordField({ def, value, error, onChange })` — label, input (`line`/`button`) or textarea (`paragraph`, and `line` when the original has `\n`), `maxLength` from `WORD_LIMITS`, hint (+ placeholder explanation), "Use the original words" link (sets value to original). Empty value shows the original as the input's placeholder text.

- [ ] **Step 1: Editor layout** — back link "Home", title "<number>. <name>", `about` line, then fields top to bottom: picture (if any) → site fields (labels from the About page form) → words of this part in registry order → list boxes ("This part shows … → Manage …") → `automatic` note. Preview beside the form (`PartPreview` fed with the unsaved values) that updates while typing. One **Save**: picture (single place: POST new, then DELETE older rows, like the Pictures page), then `PUT /admin/site` with only this part's site fields, then `PUT /admin/page-text` with this part's words (`null` when empty or equal to the original). Show field errors from either response next to the right field. Unknown `part` → `notFound()`.
- [ ] **Step 2: Intro part** — the Home page card editor with "First paragraph of About the program" above the card fields; saving replaces only the first paragraph inside `aboutText` (split on blank lines, keep the rest), hint: "This is also the first paragraph of the About page."
- [ ] **Step 3: Verify** lint + build + backend tests; restart both servers. In the browser for one part of each kind — mission (site field + words), vision (placeholder: removing `{total}` shows the error), services (picture), intro (card + paragraph): change, save, the website shows it on the next load; "Use the original words" + save brings the original back. `/dashboard/home-card` lands on the intro editor.
- [ ] **Step 4: Update `docs/PROGRESS.md`** with what was built and how to use it; report to the user and ask before committing.
