# Citizen home: three doors + top government jobs

Approved by Likhith, 2026-12-14. Small change.

## Why
The signed-out home at `/` looks template-made (brand-name headline, "Your next chapter starts here",
caps eyebrows on every section, icon-card grid, trust strip, mascot) and shows **sample data**:
`/home` returns 0 `closing_soon` (no job closes within 30 days), so `page.tsx` swaps in
`MOCK_HOME_SUMMARY` ("2,450 live", past November dates). Visitors notice fake numbers first.

## Goals
- Option C: one plain line, three doors (Apply, Career, Services), then a short "Top government jobs" list.
- Real data only on the home page. Numbers that are 0 are hidden.
- Top jobs = reputed organisations first.

## Non-goals / anti-goals
- **Do not change the floating capsule navbar** (Likhith's design).
- Signed-in dashboard (`LoggedInDashboard`) unchanged.
- Jobs/exams/other list pages keep their mock fallback (memory: keep-listing-mock-data).
- No database change (prod is the only database).

## Approaches considered
- A (search only), B (three-column notice board), C (three doors). Picked **C**; B felt like too much text.
  The tabbed list (C+B hybrid) was offered and not taken.
- Org rank as a DB column (admin-editable, needs a prod migration) vs **a constant in the API** (picked: no migration, rank changes are a code edit).

## Design
**API `GET /home`** adds `top_jobs: OpportunityCard[]` (up to 6), built by a pure function in
`apps/api/src/modules/home/top-jobs.ts` from open `govt_job` rows (newest first):
1. Drop non-headline posts by title: walk-in, JRF/SRF/research fellow, apprentice, contract, intern, consultant, young professional.
2. Rank by organisation (matched on slug, short name or name, case-insensitive):
   - 1 national: UPSC, SSC, ISRO, DRDO, RBI, SBI, IBPS, RRB, LIC, NPCIL, BARC, India Post, ONGC, NTPC, IOCL, BHEL, BEL, Coal India, POWERGRID, HPCL
   - 2 state: APPSC, TSPSC/TGPSC, AP Police, TS Police, AP DSC, other state PSCs/SSBs, AP/TS High Court
   - 3 everyone else
3. Within a rank: last date soonest (no date last), then more posts, then newest.
4. At most 2 per organisation.

**Web `/` signed out** (`(home)/page.tsx`): uses the real `/home` (no mock). Sections:
- One line: "Jobs, careers and govt services, from official sources."
- Three doors linking `/apply`, `/career` (the proxy sends them to `apply.`/`career.` once the root domain is set) and the services portal (`SERVICE_PORTAL_URL`). Apply shows "N open jobs" when N > 0.
- "Top government jobs": 6 rows (org short name, title, posts, days left), "View all" → `/jobs`. Hidden if empty; API down → existing `ApiOffline`.
- Removed from home: Hero, ServicesQuickBridge, ExploreAmbition/StatsRow, ClosingSoon, CareerPromo, LatestUpdates, TrustNote.
- New strings in en/te/hi (`translations.ts`). Must work at 390 px.

## Left to the builder
Exact spacing/colours within the existing palette; door icons; which old home strings become unused.
