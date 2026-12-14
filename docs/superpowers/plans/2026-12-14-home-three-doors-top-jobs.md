# Home three doors + top jobs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Signed-out home = one line + Apply/Career/Services doors + "Top government jobs" (reputed orgs first), real data only.

**Architecture:** API `/home` gains `top_jobs`, chosen by a pure function `pickTopJobs` (filter, org rank, sort, 2-per-org cap). Web home page drops the mock fallback and the old sections and renders two new blocks.

**Tech Stack:** NestJS + Prisma + vitest (API), Next.js 16 client components (web), `@applyfields/types`.

**Spec:** `docs/superpowers/specs/2026-12-14-home-three-doors-top-jobs-design.md`

## Global Constraints
- Do not touch `apps/web/src/components/layout/floating-capsule-navbar.tsx`.
- No DB change. No mock data on `/` (other list pages keep theirs).
- Hide any number that is 0. Works at 390 px. Strings in en/te/hi.

## Review Focus
- Org with `short_name` null (India Post): matched by name → rank 1. Test in Task 1.
- Many jobs from one org (CDSCO 11, DRDO 10): cap 2 per org. Test in Task 1.
- All jobs lack a last date: order falls to posts, then newest (input order). Test in Task 1.
- API down (`home` null): doors still render, top jobs replaced by `ApiOffline`. Checked in Task 2 by build + render.
- Older API without `top_jobs` (web deployed before API): treat missing as `[]`. Task 2 uses `home?.top_jobs ?? []`.

---

### Task 1: API `pickTopJobs` + `/home.top_jobs`

**Files:**
- Create: `apps/api/src/modules/home/top-jobs.ts`, Test: `apps/api/src/modules/home/top-jobs.spec.ts`
- Modify: `apps/api/src/modules/home/home.controller.ts` (shared()), `packages/types/src/api.ts` (HomeSummary)

**Interfaces:**
- Produces: `export interface TopJobInput { card: OpportunityCard; org: { slug: string; name: string; short_name: string | null } }`
- Produces: `export function pickTopJobs(rows: TopJobInput[], limit = 6): OpportunityCard[]` (rows arrive newest first)
- Produces: `HomeSummary.top_jobs: OpportunityCard[]`

- [ ] Step 1: tests in `top-jobs.spec.ts`: `drops walk-in, JRF, apprentice, contract titles`; `ranks national before state before others` (SSC > APPSC > CDSCO); `matches India Post by name when short_name is null`; `sorts by last date soonest, no date last, then more posts`; `keeps input order when nothing else differs`; `caps 2 per organisation`; `returns at most limit`.
- [ ] Step 2: `pnpm vitest run src/modules/home/top-jobs.spec.ts`, expect FAIL (module missing).
- [ ] Step 3: implement. Rank keys (lowercase, matched against slug / short_name / name):
  rank 1 `upsc ssc isro drdo rbi sbi ibps rrb lic npcil barc india post|indiapost|india-post ongc ntpc iocl bhel bel coal-india|coal india powergrid hpcl`;
  rank 2 `appsc tspsc tgpsc ap-police ts-police ap-dsc aphc tshc` + any slug ending `psc` or containing `sssb`/`sssc`;
  rank 3 rest. Exclude regex `/walk[- ]?in|\b(jrf|srf)\b|research fellow|apprentice|contract|intern(ship)?\b|consultant|young professional/i`. Stable sort (rank, last_date asc nulls last, vacancies desc nulls last).
- [ ] Step 4: controller: one more query `findMany({ where: { ...open, type: 'govt_job' }, select: { ...CARD_SELECT, organizations: { select: { name, short_name, slug } } }, orderBy: { published_at: 'desc' }, take: 300 })` → `pickTopJobs(rows.map(r => ({ card: toCard(r, today), org: r.organizations })))`. Add `top_jobs` to `HomeSummary`.
- [ ] Step 5: `pnpm vitest run src/modules/home` + `npx tsc --noEmit` PASS; commit `feat(api): top government jobs on /home ranked by organisation`.

### Task 2: Web home page

**Files:**
- Modify: `apps/web/src/app/(main)/(home)/page.tsx`, `apps/web/src/components/home/home-blocks.tsx`, `apps/web/src/lib/i18n/translations.ts`

**Interfaces:**
- Consumes: `HomeSummary.top_jobs`, `stats` key `open_jobs`.
- Produces: `HomeDoors({ openJobs }: { openJobs: number })`, `TopJobs({ items }: { items: OpportunityCard[] })` in home-blocks.

- [ ] Step 1: page uses `home` directly (no `MOCK_HOME_SUMMARY`); public view = intro line + `HomeDoors` + (`home ? TopJobs : ApiOffline`). Remove the now-unused blocks (Hero, ExploreAmbitionSection, StatsRow, ClosingSoon, CareerPromo, LatestUpdates, TrustNote) and the ServicesQuickBridge import.
- [ ] Step 2: doors → `/apply`, `/career`, `SERVICE_PORTAL_URL` (via existing `goToServicePortal` behaviour if it carries SSO). Apply shows "N open jobs" only when N > 0. TopJobs: up to 6 rows (org short label, title, posts, days left), hidden when empty, "View all" → `/jobs`.
- [ ] Step 3: new keys `home_intro`, `door_apply`, `door_apply_desc`, `door_open_jobs`, `door_career`, `door_career_desc`, `door_services`, `door_services_desc`, `top_jobs_title`, `top_jobs_all`, `top_jobs_posts`, `top_jobs_days_left` in en/te/hi.
- [ ] Step 4: `npx tsc --noEmit` + `npx next build` PASS; screenshot at 1366 and 390 against a local build; commit `feat(web): home page with three doors and top government jobs`.
