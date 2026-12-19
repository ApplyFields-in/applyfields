# Career Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Where are you now?" home page for the career portal, three stage pages, and the explorer moved to `/explore`.

**Architecture:** Server components fetch live data with `apiGetPublic` (ISR). Pure stage/grouping logic lives in `src/lib/stages.ts` with no runtime imports, so `node --test` can test it directly (Node 24 strips types). Two small client components (hero photo fader, spotlight carousel). Photos are self-hosted under `public/home/`.

**Tech Stack:** Next.js 16.3.8 app router, React 19, Tailwind 4, lucide-react, node:test.

**Spec:** `docs/superpowers/specs/2026-12-16-career-landing-design.md`

## Global Constraints

- Only real data; no mock fallbacks on new pages. Empty API → an honest empty state.
- Photos: Unsplash License, self-hosted, never paired with names/quotes.
- Colours/typography: navy `#082046`, beige `#F4E8D1`, card border `#dec9a5`, Plus Jakarta Sans.
- Navbar look unchanged; only "Explore careers" → `/explore`.
- Files in `scripts/shared-copies.test.mjs` SHARED list must not change.
- No Claude attribution in commits or PRs.

## Review Focus

- API down / cold Render: home and stage pages still render (cards without counts, empty-state text), no crash.
- A roadmap with no step for the stage: card shows without a "first step" line.
- `prefers-reduced-motion`: carousel does not auto-advance; hero fader does not cycle.
- Phone width (390px): stage cards visible without scrolling past a photo.
- Old explorer links (`/?q=…` from skill guides) land in the explorer at `/explore?q=…`.

---

### Task 1: Stage logic

**Files:** Create `src/lib/stages.ts`; Test `scripts/stages.test.mjs`; Modify `package.json` test script to run both test files.

**Produces:**
- `type StageKey = 'school' | 'college' | 'working'`
- `STAGES: Record<StageKey, { path: string; label: string; sub: string; title: string; intro: string; apiStage: 'school' | 'college' | 'early_career'; photo: string }>`
- `stageRoadmaps(list: RoadmapSummary[], stage: StageKey): RoadmapSummary[]` — school/college filter on `for_stage`; working returns all.
- `firstStepTitle(detail: Pick<RoadmapDetail,'steps'> | null, stage: StageKey): string | null` — first step (by `sort_order`) whose `stage` equals `apiStage`.
- `groupByField<T extends { category_name?: string | null }>(items: T[]): [string, T[]][]` — groups by `category_name` ("Other" when missing), groups sorted by size desc then name.

- [ ] Test: `stageRoadmaps` (school keeps only school; working keeps all), `firstStepTitle` (picks lowest sort_order of matching stage; null when none; null for null detail), `groupByField` (order by size; missing name → "Other").
- [ ] Run `node --test scripts/stages.test.mjs` → fails (module missing).
- [ ] Implement; run → passes. Commit.

### Task 2: Move the explorer to `/explore`

**Files:** Create `src/app/explore/page.tsx` (current `src/app/page.tsx` body + `searchParams.category`); Modify `src/app/career-client.tsx` (`initial.category?: string` picks the starting category); update links: `components/navbar.tsx` (Explore → `/explore`, not exact), `app/[slug]/page.tsx` "Careers" crumb, `app/courses/[slug]/page.tsx` "Career Mode", `app/profile/page.tsx` ×2, `app/skills/[slug]/skill-guide-client.tsx` `/?q=` → `/explore?q=`.

- [ ] Implement; `pnpm typecheck` passes; `/explore?category=medicine-healthcare` opens on Medicine. Commit.

### Task 3: Photos and client pieces

**Files:** `public/home/*.webp` (9 photos, ≤1200px wide, q≈72); Create `src/components/home/hero-photos.tsx` (`HeroPhotos()`, fades 5 photos every 2 s, static when reduced motion), `src/components/home/spotlight.tsx` (`Spotlight({ slides })`, 5 s auto-advance, pause on hover/focus, prev/next + dots, `aria-roledescription="carousel"`, no auto-advance when reduced motion); `public/home/mascot.png`.

- [ ] Implement; lint passes. Commit with Task 4.

### Task 4: Home page

**Files:** Replace `src/app/page.tsx`. Fetches roadmaps, categories, colleges total in parallel. Sections per spec: hero (stage cards with live counts + `HeroPhotos` on `sm+`), spotlight (4 slides from spec), fields (categories with `careers_count > 0`, lucide icon by name), college search form, Ask AI box.

- [ ] Implement; dev server renders `/` with real counts. Commit.

### Task 5: Stage pages

**Files:** Create `src/components/stage-page.tsx` (`StagePage({ stage }: { stage: StageKey })`, server component: list + details (revalidate 3600), `groupByField`, cards with duration + `firstStepTitle`, "Find colleges" link, empty state); `src/app/school/page.tsx`, `src/app/college/page.tsx`, `src/app/working/page.tsx` (metadata + `<StagePage stage=… />`).

- [ ] Implement; `/school` shows 11, `/college` 24, `/working` 35 with first-job steps. Commit.

### Task 6: Footer, sitemap, gitignore, verification

**Files:** `src/components/footer.tsx` (4 columns, Start here), `src/app/sitemap.ts` (+ `/explore`, `/school`, `/college`, `/working`), root `.gitignore` (+ `.superpowers/`).

- [ ] `pnpm --filter @applyfields/career test`, `typecheck`, `lint` pass.
- [ ] Headless Edge screenshots at 1280 and 390 of `/`, `/school`, `/working`; click-through test of navbar links shows no error page.
- [ ] Commit, push, open PR (no Claude attribution).
