-- Why: 18 waiting drafts had no last date filled in, but their PDFs show they are over (or cancelled).
-- Dates come from the text of each PDF.
-- Same as pressing Reject in the review queue: status archived + a row in the activity log.
-- Only touches a draft that is still a draft and still has the same last date, so anything published,
-- rejected or corrected in the meantime is left alone. Safe to run more than once.

begin;

with list (slug, last_date, reason) as (values
  ('bel-002d754d873d101b', null::text, 'Walk-in was on 21 Dec 2026'),
  ('bel-06998bde978d0372', null, 'The last date has already passed (10 Dec 2026)'),
  ('bel-65ec6e49f98ea8f7', null, 'Registration closed on 26 Nov 2026'),
  ('bel-9b96dfb499c31191', null, 'The test was on 18 Dec 2026'),
  ('coal-india-47db3acde87852ce', null, 'The last date has already passed (24 Dec 2026)'),
  ('coal-india-59ea57a6fa6c677e', null, 'Not a job: a cancellation notice'),
  ('dsssb-3ed8b2588d59eb37', null, 'The last date has already passed (25 Mar 2026)'),
  ('idbi-d88790c6eede797d', null, 'The last date has already passed (20 May 2025)'),
  ('idbi-6e82ffa96925e3eb', null, 'The last date has already passed (6 Jun 2026)'),
  ('iith-af2695096834919e', null, 'Walk-in was on 16 Dec 2026'),
  ('nfc-aef500bf9c0df8d1', null, 'The last date has already passed (21 Jan 2026)'),
  ('nfc-2eb57b4447ed803f', null, 'Walk-in was on 4 Jul 2025'),
  ('nfc-4daeaf2fb0b2d4ec', null, 'The test was on 27 Jul 2026'),
  ('powergrid-3b29bf2ba1827e38', null, 'The last date has already passed (16 Oct 2025)'),
  ('powergrid-4c924d2aeaacb343', null, 'The last date has already passed (18 Nov 2026)'),
  ('powergrid-e92e010b473b5c25', null, 'The last date has already passed (27 Nov 2026)'),
  ('sarkariresult-08467e4d95a32f5d', null, 'The last date has already passed (18 Dec 2026)'),
  ('sarkariresult-a10b2610fa3e3f6c', null, 'The last date has already passed (23 Dec 2026)')
), rejected as (
  update opportunities o set status = 'archived', closed_at = null
  from list l
  where o.slug = l.slug and o.status = 'draft' and o.application_end is not distinct from l.last_date::date
  returning o.id, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.reject', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 reject 2', 'from', 'draft', 'reason', reason)
from rejected;

commit;

-- Check: expect rejected = 18 (fewer if some were already rejected by hand).
select count(*) as rejected from audit_logs where details->>'source' = 'sql 2026-12-26 reject 2';

-- Undo (puts them back in the review queue):
--   update opportunities o set status = 'draft' from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 reject 2' and o.status = 'archived';
