# "How to prepare" card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Matching jobs and exams show how to prepare: part free, the full list for Plus members.

**Architecture:** A checked list per exam lives in the API. One endpoint matches the opportunity to a guide and leaves locked items out for non-Plus users. Web and mobile each render one card from that response.

**Tech Stack:** NestJS (ESM, `.js` imports), Vitest, Next.js 16, Expo, `@applyfields/types`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-29-how-to-prepare-design.md`

## Global Constraints
- Branch `feat/how-to-prepare`. **No commits or pushes until Likhith asks**, so the tasks have no commit step.
- `apps/api/.env` is production: run no SQL. The benefits change is a file only.
- Only confirmed books and channels. No prices, affiliate links, pirated PDFs or promise of selection.
- Free: topics, first book, first channel. Plus: the rest and the weekly plan.
- Mobile: no price, no buy button, no app build.
- The web card must work at 390 px and use the same styling as its neighbours.

## Review Focus
1. NTPC Limited, SBI Clerk and other near-names: no wrong guide (Task 1).
2. Signed-out or free user: no locked title anywhere in the response (Task 2).
3. A Plus member's response must never be publicly cached (Task 2).
4. A guide with only one book or channel: no "0 more books" in the lock row (Task 3).
5. Unknown slug or failed call: the job page still renders, without the card (Tasks 2 and 3).

---

### Task 1: Guides and matching
**Files:** Create `apps/api/src/modules/opportunities/prep-guides.ts`, `prep-guides.spec.ts`; modify `packages/types/src/api.ts`

**Produces (types):**
- `PrepBook { title: string; author: string; publisher: string; use_for: string }`
- `PrepChannel { name: string; url: string; language: string; use_for: string }`
- `PrepWeek { weeks: string; focus: string }`
- `PrepareGuide { exam; topics: string[]; book: PrepBook | null; channel: PrepChannel | null; checked_on: string; plus: boolean; locked: { books: number; channels: number; plan_weeks: number }; more: { books: PrepBook[]; channels: PrepChannel[]; plan: PrepWeek[] } | null }`
- `PrepareResponse { guide: PrepareGuide | null }` (wrapped, because Nest sends an empty body for a bare `null`)

**Produces (functions):** `prepGuideFor(o: { type: string; title: string; organization: string }): PrepGuide | null`, `toPrepareGuide(g: PrepGuide, plus: boolean): PrepareGuide`

- [ ] Research the 15 exams. Confirm each book in a book catalogue or publisher page and each channel by opening its URL.
- [ ] Write failing tests: a real title for each exam matches its guide; `NTPC Limited` engineer, `SBI Clerk`, `SSC MTS`, a scholarship and a university assistant professor match nothing; `CGL` is not `CHSL`; `SBI PO` is not `IBPS PO`.
- [ ] Data test: every guide has topics, https YouTube URLs, no duplicate titles, and a valid `checked_on`.
- [ ] Implement, then run `pnpm vitest run src/modules/opportunities/prep-guides.spec.ts` in `apps/api`. Expected: PASS.

### Task 2: Endpoint
**Files:** Modify `opportunities.controller.ts`, `opportunities.module.ts` (import `NotificationsModule`), `apps/api/src/common/http-cache.interceptor.ts` and its spec

**Produces:** `GET /api/v1/opportunities/:slug/prepare` → `PrepareResponse`, using `OptionalAuthGuard`; 404 for an unknown slug

- [ ] Failing tests: `toPrepareGuide(g, false)` has `more: null` and its JSON contains no locked title or channel; `toPrepareGuide(g, true)` has them all; the interceptor marks `/api/v1/opportunities/x/prepare` as `private, no-cache, no-store, must-revalidate`.
- [ ] Implement with `findBySlug` through the existing cache key and `isUserSubscribed` for signed-in users only.
- [ ] Run the specs and `pnpm typecheck`. Expected: PASS.

### Task 3: Web card
**Files:** Create `apps/web/src/components/opportunity/prepare-card.tsx`; modify `opportunity-detail-view.tsx`, `plus-card.tsx`

- [ ] `PrepareCard({ guide }: { guide: PrepareGuide })`, placed right after "Syllabus & Previous Papers". Fetch with `apiGetAsUser<PrepareResponse>` and render only when `guide` is set.
- [ ] The lock row lists non-zero counts only, and links to `/account` with "Unlock with Plus · ₹50/month".
- [ ] Plus card copy: "Jobs, alerts and applying stay free. Plus adds a few extras for people applying to many exams."
- [ ] Typecheck and lint web; view it at 390 px and desktop as free and Plus.

### Task 4: Mobile card
**Files:** Modify `apps/mobile/src/app/opportunity/[slug].tsx`

- [ ] The same card after "Syllabus and papers", via `useApi<PrepareResponse>`. The lock row says "Part of ApplyFields Plus".
- [ ] Typecheck mobile. Expected: PASS.

### Task 5: Notification wording and Plus benefit
**Files:** Modify `notifications.service.ts`; create `database/changes/2026-12-29_likhith_plus_benefit_preparation.sql`

- [ ] When a guide matches, the instant alert says "Tap to check eligibility and how to prepare." and the single-job 9 am message adds "Tap to check eligibility and how to prepare." after the title. Links do not change. Test the single-job message.
- [ ] Write the re-runnable SQL that appends "Full preparation lists" to the `user_plus_monthly` benefits. Do not run it.
- [ ] Run the full API tests, typecheck and lint, then `graphify update .`.
