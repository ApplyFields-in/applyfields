# Career portal landing page — design

Date: 2026-12-16 · App: `apps/career` (Next.js 16, port 3005, `applyfields-career.vercel.app`)

## Intent

Today the career portal opens straight into the careers explorer (category tabs, career list, career detail).
A student arriving for the first time gets no orientation. Likhith wants a real home page, like education
platforms such as Shiksha have, but simple and honest: it leads with **"Where are you now?"** for students,
and uses only real data and real photos.

## Goals

- First screen asks one question, "Where are you now?", with three stage cards: **In school** (Class 9–12),
  **In college** (any degree), **Started working**. Each card opens its own page.
- Pictures that draw students in: real photos of Indian students and professionals beside the stage cards
  (rotating), and a "Career spotlight" carousel lower on the page.
- Every number on the page is a live count; every link goes to a real page.
- A footer with a "Start here" column for the three stages.

## Non-goals

- Rankings, ratings, reviews, placement figures, testimonials — we don't have that data.
- Class 10 vs Class 12 split — roadmaps are only tagged `school` / `college` (decided: three cards).
- Changing the navbar's look (capsule navbar stays; only the Explore link's target changes).
- Ads, lead forms, cookie banners.

## Anti-goals (would make this a failure even if it works)

- Invented numbers or content, or mock fallbacks on the new pages.
- Stock photos paired with names or quotes (reads as fake testimonials).
- The stage question pushed below the fold on a phone.

## Approaches considered

1. **Stage cards, each stage its own page (chosen).** Short home; a shareable link per stage
   (`/school`, `/college`, `/working`). Students forward links to friends.
2. Stage tabs switching the list in place. One page, faster to compare, but a long home and no
   link per stage.
3. Shiksha-style banner carousel at the top, stage cards below. Most familiar look, but on a phone
   the stage question drops below the fold.

Pictures: AI-made 3D characters were tried first and rejected by Likhith in favour of **real photos**.
Placement chosen: photos beside the stage cards, carousel lower down (over a top banner).

## Data (all live, from the API)

| Need | Source |
|---|---|
| Roadmaps per stage, title, career, field, duration | `GET /career/roadmaps` → `for_stage` is `school` (11) or `college` (24) |
| First step, first-job step | `GET /career/roadmaps/:slug` → `steps[]` with `stage` in `school`/`college`/`early_career`; all 35 roadmaps have an `early_career` step |
| Fields | `GET /career/categories` → name, `icon` (lucide name), `careers_count`; only fields with careers are shown |
| College count | `GET /career/colleges?limit=1` → `total` (13,009 today) |

## Pages

### `/` — Home (replaces the explorer here)

1. **Hero** (beige `#F4E8D1`): "Where are you now?", one line under it, three photo stage cards
   (photo, label, sub-line with live roadmap count). On `sm`+ a large photo beside the cards fades
   between five photos every 2 s; on phones it is hidden so the cards stay above the fold.
2. **Career spotlight** carousel (navy): MBBS → `/roadmaps/medical-doctor-mbbs`, IAS/IPS/IFS →
   `/civil-services-officer`, Civil Engineer → `/roadmaps/civil-engineer`, CA →
   `/roadmaps/chartered-accountant-ca`. Auto-advances every 5 s; pauses on hover/focus; prev/next
   buttons and dots; no auto-advance under `prefers-reduced-motion`.
3. **Browse by field**: chips with lucide icons for categories with careers → `/explore?category=<slug>`.
4. **Find a college**: GET form to `/colleges?q=`, placeholder with the live total.
5. **Ask AI** box with the mascot → `/guidance`.

### `/school`, `/college` — stage pages

Header with the stage title and live count, then roadmap cards grouped by field (`category_name`).
Each card: career title, duration text, first step of that stage, "Open roadmap" → `/roadmaps/<slug>`.
One "Find colleges" link on the page → `/colleges`.

### `/working` — first job in each career

All 35 roadmaps, each with its first `early_career` step ("CA → Start as a Qualified CA"), grouped
by field, linking to the roadmap.

### `/explore` — the existing explorer, moved

Same `CareerClient`. Reads `?category=` (new, for the field chips) and `?q=` (existing).
Links that meant "the explorer" move from `/` to `/explore`: navbar "Explore careers", footer,
`[slug]` breadcrumb "Careers", courses "Career Mode", profile "Explore careers" / "Browse all career
paths", skill guide `/?q=` → `/explore?q=`.

## Footer

Four columns: brand blurb · **Start here** (In school, In college, Started working, Ask AI) · Career
(Explore careers → `/explore`, Roadmaps, Courses, Colleges, Skills) · ApplyFields (unchanged).

## Photos

Real photos of Indian people, Unsplash License (free commercial use, no attribution required, no
model releases). Downloaded, resized and served from `apps/career/public/home/` — not hot-linked.
Used as pictures only, never with names or quotes. Source URLs kept in a comment next to the list.

## Calls I made (Likhith to check)

- "Find colleges" is one link per stage page, not one per card: there is no career→college mapping
  to make per-card links meaningful.
- On phones the rotating hero photo is hidden; stage cards carry their own small photos.
- Roadmap detail fetches (35) are cached for an hour (ISR) so stage pages stay fast.
- Field grouping uses the API's `category_name` as is (e.g. Civil Engineer currently sits under
  Software & Technology in the data).
- `.superpowers/` (mockup files) is added to `.gitignore`.

## Left to the builder

Exact spacing, copy polish and component split, within the existing career design language
(navy `#082046`, beige `#F4E8D1`, Plus Jakarta Sans, `rounded-md` cards).
