-- Why: 37 drafts could not be judged from their text, so each notice was opened and read.
--   25 are over or are not new openings. Plus UKSSSC Advt 84, whose last date passed on 25 December.
-- The other 12 stay in the queue: 10 are open and 2 are POWERGRID Engineer Trainee 2027 (opens March/April 2027).
-- Same as pressing Reject in the review queue: status archived + a row in the activity log.
-- Only touches a draft that is still a draft and still has the same last date, so anything published,
-- rejected or corrected in the meantime is left alone. Safe to run more than once.

begin;

with list (slug, last_date, reason) as (values
  ('bpsc-22abbc9c3e35069c', null::text, 'The last date has already passed (6 Mar 2026)'),
  ('bpsc-611a805ac0bb2726', null, 'The last date has already passed (26 Feb 2026)'),
  ('bpsc-621dd348dc4624cd', null, 'The last date has already passed (18 Feb 2026)'),
  ('bpsc-be38e6782b954d3c', null, 'Not a new opening: Main exam form for those who passed the prelim (closed 16 Nov 2026)'),
  ('bpsc-e6b9d8db44853645', null, 'Not a new opening: Main exam form for the 33 who passed the prelim'),
  ('bpsc-d5a69a04aa7e8ce8', null, 'The last date has already passed (30 Sep 2026)'),
  ('bpsc-55fd42e5faf5d436', null, 'The last date has already passed (26 Oct 2026)'),
  ('bpsc-97ea828ed5a42608', null, 'The last date has already passed (31 May 2026)'),
  ('coal-india-5e10750879ad19e3', null, 'The last date has already passed (20 Jan 2026)'),
  ('coal-india-0dfc8f89b7cab20f', null, 'The last date has already passed (21 Sep 2026)'),
  ('coal-india-6eaed111df010c1c', null, 'The last date has already passed (16 Nov 2026)'),
  ('coal-india-4e0b9ddfedd32820', null, 'The last date has already passed (23 Dec 2026)'),
  ('idbi-300573c8ee55cb31', null, 'The last date has already passed (19 Mar 2026)'),
  ('nfc-054170cd7a45da57', null, 'The last date has already passed (20 Jun 2025)'),
  ('nfc-280f26c682e25713', null, 'Walk-in was on 5 and 6 Aug 2025'),
  ('nfc-ac47b6e2a1d289a9', null, 'The tests were on 23 to 25 Mar 2026'),
  ('powergrid-7f20c3c6430ac2d4', null, 'Already ended: the 2025 intake (GATE 2025, last date March 2025)'),
  ('powergrid-757abe639cdf03e7', null, 'Already ended: the 2026 intake (GATE 2026, last date March 2026)'),
  ('powergrid-0f02dfd75792b613', null, 'The last date has already passed (5 Nov 2025)'),
  ('powergrid-b55a2997f47e710d', null, 'The last date has already passed (5 Dec 2025)'),
  ('powergrid-c9ef05e4ecac5592', null, 'The last date has already passed (19 May 2026)'),
  ('sarkariresult-bc9e5670d08ee00b', null, 'The last date has already passed (21 Dec 2026)'),
  ('uksssc-6814252ec489409a', null, 'Not a new opening: typing test list for Advt 70 (test on 22 Nov 2026)'),
  ('uksssc-b3c1eed8f8ef60e3', null, 'Not a new opening: a correction to Advt 81 of September 2026'),
  ('uksssc-bbf1a566e4d02419', null, 'Not a new opening: exam date notice for Advt 79 of July 2026'),
  ('uksssc-08096bd0ccc9c9eb', '2026-12-25', 'The last date has already passed (25 Dec 2026). The forest posts, open to 30 Dec, are live as a separate job')
), rejected as (
  update opportunities o set status = 'archived', closed_at = null
  from list l
  where o.slug = l.slug and o.status = 'draft' and o.application_end is not distinct from l.last_date::date
  returning o.id, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.reject', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 reject 3', 'from', 'draft', 'reason', reason)
from rejected;

commit;

-- Check: expect rejected = 26 (fewer if some were already rejected by hand).
select count(*) as rejected from audit_logs where details->>'source' = 'sql 2026-12-26 reject 3';

-- Undo (puts them back in the review queue):
--   update opportunities o set status = 'draft' from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 reject 3' and o.status = 'archived';
