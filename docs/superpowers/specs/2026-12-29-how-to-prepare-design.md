# "How to prepare" card on jobs and exams

Draft, waiting for Likhith's approval, 2026-12-29. Small change.

## Why
Someone who opens a job from a notification sees what it is and how to apply, but not how to prepare.
Official notices never list books or channels. Likhith wants both: **help people prepare**, and **give a real reason to buy Plus**.

## Goals
- A matching job or exam shows topics, one starter book and one YouTube channel, free for everyone.
- Plus members see the full list and a week-by-week plan.
- Every book, channel and link is checked by a person. Nothing invented.

## Non-goals / anti-goals
- No admin editing, no database table, no AI-generated lists.
- The official syllabus and previous papers stay free, as today.
- No prices, no affiliate links, no links to pirated PDFs, no promise of selection.
- No Plus buy button in the mobile app.

## Approaches considered
- **A. Checked list in the API code (picked by Likhith):** quickest, no database change. Each edit needs a deploy.
- **B. Database table + admin page:** no deploy for edits, but a new production table and screen before we know people use it.
- **C. AI / YouTube search for each job:** covers every job, but can suggest fake books or poor channels to paying users.

## Decided by Likhith
- Approach A.
- Free: topics, one book, one YouTube channel. Plus: the remaining books and channels, and the week-by-week plan.

## Design
**Content**: `apps/api/src/modules/opportunities/prep-guides.ts`, one entry per exam, for the 15 exams the career app covers:
UPSC Civil Services, Indian Forest Service, SSC CGL, SSC CHSL, RRB NTPC, RRB JE, IBPS PO, SBI PO, IBPS Clerk, RBI Grade B,
APPSC/TGPSC, NDA/CDS, Army Agniveer, Police SI, CTET/UGC NET.
- Entry: `topics[]`, `books[]` (title, author, publisher, what it is for), `channels[]` (name, URL, language, what it is for),
  `plan[]` (week, focus), `checked_on`. The first book and the first channel are the free ones.
- Books are confirmed on a publisher or bookseller page; channels by opening the channel. Unconfirmed items are left out, even if a list gets shorter.
- The plan is our own suggestion and is labelled that way.
- Likhith reviews the list before it goes live.

**Matching**: `prepGuideFor({ type, title, organization })`, a pure function. Only `govt_job` and `exam`.
Fixed patterns per exam, on title and organisation. No confident match means no card.
A test covers the mix-ups: NTPC Limited (power company) is not RRB NTPC, SBI PO is not IBPS PO, SBI Clerk is not IBPS Clerk, CGL is not CHSL.

**API**: `GET /opportunities/:slug/prepare`, sign-in optional.
- Returns the exam name, topics, free book, free channel, `plus`, and `locked: { books, channels, plan_weeks }` as real counts.
- `more` holds the locked items for Plus members and is `null` for everyone else, so locked content never reaches a free user's browser.
- No match returns `null`.
- Plus is checked with the existing `NotificationsService.isUserSubscribed`.
- Add this path to the private list in `HttpCacheInterceptor`: `/opportunities` responses are publicly cached, and one member's unlocked list must not be served to others.

**Web**: a card in `OpportunityDetailView`, right after "Syllabus & Previous Papers".
- Free: topics, book, channel, then one locked row with the real counts and "Unlock with Plus · ₹50/month" linking to `/account`.
- `/account` already shows "Plus opens soon" until the Razorpay keys are added.
- Plus: the full list and the plan, no lock.
- If the call fails, the card is hidden and the page still works.

**Mobile app**: the same card after "Syllabus and papers". The locked row says "Part of ApplyFields Plus", with no price or buy button. Code only, no build.

**Notifications**: when a guide matches, two existing messages also mention preparation:
- the instant alert for Plus members: "Tap to check eligibility and how to prepare."
- the 9 am "jobs you qualify for" message, when it is about a single job.
Links stay as they are and open the top of the job page, so nobody skips the last date and eligibility.

**Plus wording**: the Plus card says "Everything on ApplyFields stays free", which stops being true. Change it to
"Jobs, alerts and applying stay free. Plus adds a few extras for people applying to many exams."
The benefits list lives in the production database (`subscription_plans.benefits`). Adding "Full preparation lists" is a
one-line SQL file in `database/changes/`, run only after Likhith confirms.

## Checks
- Tests: matching, and that a free or signed-out response never contains locked items.
- Look at the web card at 390 px and desktop, as signed out, free and Plus.

## Left to the builder
Card styling (match the cards around it), exact patterns, and how many books and channels each exam ends up with.
