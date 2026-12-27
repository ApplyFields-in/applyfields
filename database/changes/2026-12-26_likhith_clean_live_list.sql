-- Why: some live entries were second copies, not openings at all, or already over.
-- Checked against the official notices and the release dates on the official list pages. India Post: list page
-- only, because their site does not allow our program to open the PDFs.
-- Part 1 takes 13 off the site (archived + a row in the activity log, nothing is deleted).
-- Part 2 puts the missing last date on 5 jobs that have ended; they then close by themselves.
-- Only touches an entry that is still live with the same last date. Safe to run more than once.

begin;

-- Part 1: take off the site
with list (slug, last_date, reason) as (values
  -- second copies
  ('indiapost-ab00967b9d535c4d', null::text, 'Hindi copy of indiapost-90b11661c17f9f68'),
  ('indiapost-e05f93430476e2fe', null, 'Hindi copy of indiapost-c30495bc37a780a1'),
  ('cdsco-eedf55baf13f3b0e', null, 'Covering letter of the same 14 posts as cdsco-5765a0ea3612c1e6'),
  ('cdsco-ba7cdab68d948e55', null, 'July notice (17.07.2026), issued again on 05.11.2026 as cdsco-1d61c5a90cf8e8d2'),
  -- not an opening
  ('indiapost-c6bbb17da786caa1', null, 'Not a job: a list of candidates from a 2015 exam'),
  -- already over: days allowed are long past, counted from the release date on the CDSCO list
  ('cdsco-00960517f381ba72', null, 'Released 21.05.2026, 60 days to apply'),
  ('cdsco-fcf5b0a1929087e7', null, 'Released 15.06.2026, 15 days to apply'),
  ('cdsco-04e347f14b2d6480', null, 'Released 29.06.2026, 60 days to apply'),
  ('cdsco-5a88dda07e32849c', null, 'Released 16.07.2026, 60 days to apply'),
  ('cdsco-cab82e34cfc79aa5', null, 'Released 01.08.2026, almost 5 months ago; the notice gives no last date'),
  ('cdsco-93dd069f1db8cad9', null, 'Released 25.08.2026, 60 days to apply'),
  -- exam and admission entries that do not match the official site
  ('neet-ug-2027', '2027-01-15', 'NTA has not opened NEET (UG) 2027; the apply link does not exist'),
  ('jee-advanced-2026', '2027-02-28', 'The 2026 round is over; the official site is on JEE (Advanced) 2027, exam 23.05.2027')
), taken_down as (
  update opportunities o set status = 'archived', closed_at = null
  from list l
  where o.slug = l.slug and o.status = 'published' and o.application_end is not distinct from l.last_date::date
  returning o.id, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.archive', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 clean live list', 'from', 'published', 'reason', reason)
from taken_down;

-- Part 2: add the last date
with list (slug, last_date, reason) as (values
  ('isro-65b9161cfd3ae9b8', '2026-11-09', 'Closing date printed in the notice'),
  ('isro-f992f4d963c08481', '2026-12-15', 'Extended to 15.12.2026 by the ISRO memo of 30.11.2026'),
  ('drdo-55ee0b61f31a467f', '2026-12-02', 'Worked out: 21 days from 11.11.2026, when DRDO put up the file'),
  ('drdo-a3e7bb34c3a55693', '2026-12-04', 'Worked out: 21 days from 13.11.2026, when DRDO put up the file'),
  ('ssc-a110f47bd963a549', '2026-12-04', 'Worked out: 1 month from 04.11.2026, when SSC put up the file')
), dated as (
  update opportunities o set application_end = l.last_date::date
  from list l
  where o.slug = l.slug and o.status = 'published' and o.application_end is null
  returning o.id, l.last_date, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.update', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 clean live list', 'application_end', last_date, 'reason', reason)
from dated;

commit;

-- Check: expect archive = 13 and update = 5 (fewer if some were already handled by hand).
select action, count(*) from audit_logs where details->>'source' = 'sql 2026-12-26 clean live list' group by action order by action;

-- Undo part 1:
--   update opportunities o set status = 'published' from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 clean live list'
--     and a.action = 'opportunity.archive' and o.status = 'archived';
-- Undo part 2:
--   update opportunities o set application_end = null, status = 'published', closed_at = null from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 clean live list'
--     and a.action = 'opportunity.update';
