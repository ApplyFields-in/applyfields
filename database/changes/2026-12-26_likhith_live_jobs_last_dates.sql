-- Why: none of the 60 live jobs had a last date, so 31 that have already ended still showed as open.
-- Dates come from each job's official PDF (list approved by Likhith 2026-12-26:
-- claude-sessions/data-fix-2026-12-26/jobs_without_last_date.md).
-- What it does: sets 32 last dates (31 past, 1 upcoming walk-in) and archives 3 entries that are not jobs.
-- The API's hourly job then closes the 31 by itself, and archives them 14 days after their last date.
-- All or nothing: stops without changing anything if a job is no longer published, or already has a date.
-- Running it a second time stops at that same check. Undo is at the bottom.

begin;

create temp table fix_dates (slug text primary key, last_date date not null) on commit drop;
insert into fix_dates values
  ('lic-13d14e8caab3ef11', '2025-09-08'),  -- AAO (Generalists, Specialists, Assistant Engineers) 2025
  ('lic-35d03db16154ee49', '2025-09-08'),  -- AAO (Generalists, Specialists, Assistant Engineers) 2025
  ('npcil-e1dc03f5304ff660', '2026-04-06'),  -- Apprenticeship Engagement, Kakrapar Gujarat Site
  ('cdsco-7b51f69597dc8d09', '2026-06-23'),  -- Junior Scientific Assistant, Central Drugs Testing Laboratory, Chennai
  ('tspsc-4d2ff2c526ff316b', '2026-07-13'),  -- Assistant Executive Engineer (Civil), Transport Roads and Buildings Department
  ('tspsc-416ac4fbbb32f8ee', '2026-07-15'),  -- Assistant Executive Engineer (Electrical), Transport Roads and Buildings Departm
  ('tspsc-d5fa508621992d10', '2026-07-17'),  -- Assistant Environmental Engineer, Telangana Pollution Control Board
  ('tspsc-cfddad5f35700427', '2026-07-19'),  -- Deputy Educational Officers / Gazetted Head Master Grade-I, School Education Dep
  ('isro-b12de918204e6fdc', '2026-07-20'),  -- Technical Assistant, Scientific Assistant, Library Assistant, Technician (B), Dr
  ('ibps-4c149406142ded01', '2026-07-21'),  -- Specialist Officers Recruitment, Participating Banks (Vacancies 2027-28)
  ('tspsc-649f25e700ae20ca', '2026-07-29'),  -- Senior Lecturers (DIET) and Lecturers (DIET), School Education Department
  ('tspsc-d2e8b66f98df44cb', '2026-08-12'),  -- Seed Certification Officer, Telangana Seed & Organic Certification Authority
  ('npcil-9164ca48f692595c', '2026-08-25'),  -- NAPS / HRM / FTA / 01 / 2026 - Walk-In-Interview Fixed for Term Medical Officer/
  ('isro-3e02aaef3f7f00f2', '2026-09-04'),  -- Technical Assistant, Technician B, Draughtsman B and Fireman A, Liquid Propulsio
  ('ssc-bdbdf176d5c59df0', '2026-09-22'),  -- Junior Engineer Examination, 2026
  ('ssc-61dd6c1a946ae8b0', '2026-09-30'),  -- Sub-Inspector Examination, Delhi Police and Central Armed Police Forces, 2026
  ('ssc-8fca7d9b924d70a7', '2026-10-07'),  -- Combined Higher Secondary (10+2) Level Examination, 2026
  ('appsc-1253e98cca1dbe86', '2026-11-05'),  -- District Probation Officer (Grade-II/Intake), A.P. Juvenile Welfare and Correcti
  ('appsc-330234953d621edb', '2026-11-05'),  -- Executive Officer Grade-III, A.P. Endowments Subordinate Service
  ('appsc-7064772126f9b569', '2026-11-05'),  -- Forest Beat Officer, A.P. Forest Subordinate Service
  ('appsc-9ce8b3d81c71bcc8', '2026-11-05'),  -- Forest Section Officer, A.P. Forest Subordinate Service
  ('appsc-c22b0f0aa0b30a41', '2026-11-05'),  -- Industrial Promotion Officer, A.P. Industries Subordinate Service
  ('drdo-468e4ca824d06fc2', '2026-11-13'),  -- Paid Internship for Engineering/Science Students, Terminal Ballistics Research L
  ('drdo-fa03175eee6ea903', '2026-11-22'),  -- Consultant (Retired Government Employees), Defence Metallurgical Research Labora
  ('drdo-b0ca9fff0cf17170', '2026-11-25'),  -- Paid Internship for Engineering/Science Students, Terminal Ballistics Research L
  ('appsc-3340aea239838f15', '2026-11-26'),  -- Technical Assistant, A.P. Mines and Geology Sub Service
  ('appsc-463a6b1190e66919', '2026-11-26'),  -- Assistant Director (Mines), A.P. Mines and Geology Service
  ('appsc-d6d4d3662db22d2d', '2026-11-26'),  -- Assistant Chemical Examiner, A.P. Prohibition and Excise Subordinate Service
  ('drdo-8e4b579bac35535e', '2026-12-06'),  -- Paid Internship for Engineering/Science Students, Defence Geoinformatics Researc
  ('drdo-b24de6fdb33098eb', '2026-12-11'),  -- Paid Internship for Engineering/Science UG/PG Students, ACEM Nasik
  ('drdo-7eff0daabb62bc0b', '2026-12-16'),  -- Research Associate (RA) and Junior Research Fellow (JRF), Proof & Experimental E
  ('drdo-922df21b51eb5f55', '2027-01-06')  -- Walk-in Interview: Junior Research Fellow, Defence Research and Development Esta
;

create temp table fix_archive (slug text primary key, reason text not null) on commit drop;
insert into fix_archive values
  ('ssc-c1d677c5f67eaa5c', 'Not a new opening: a result (candidates shortlisted for the physical test)'),
  ('drdo-a56c3971784f2bf1', 'Its PDF is only a blank application form'),
  ('ap-police-93a0edc37841bc8c', '2025 press note; its official PDF link is dead');

do $$
declare ok_dates int; ok_archive int;
begin
  select count(*) into ok_dates from fix_dates f join opportunities o using (slug)
    where o.status = 'published' and o.application_end is null;
  select count(*) into ok_archive from fix_archive f join opportunities o using (slug)
    where o.status = 'published';
  if ok_dates <> 32 or ok_archive <> 3 then
    raise exception 'Nothing changed: expected 32 + 3 jobs, found % + %', ok_dates, ok_archive;
  end if;
end $$;

update opportunities o
set application_end = f.last_date,
    field_status = o.field_status || '{"dates": "available"}'::jsonb
from fix_dates f where o.slug = f.slug;

insert into opportunity_dates (opportunity_id, kind, date, note)
select o.id, 'application_end', f.last_date,
       case when f.slug like 'drdo-922d%' then 'Walk-in interviews on 5 and 6 January 2027' end
from fix_dates f join opportunities o using (slug)
where not exists (select 1 from opportunity_dates d where d.opportunity_id = o.id and d.kind = 'application_end');

update opportunities o set status = 'archived', closed_at = null
from fix_archive f where o.slug = f.slug;

insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.update', 'opportunity', o.id,
       jsonb_build_object('source', 'sql 2026-12-26', 'application_end', f.last_date)
from fix_dates f join opportunities o using (slug)
union all
select 'opportunity.archive', 'opportunity', o.id,
       jsonb_build_object('source', 'sql 2026-12-26', 'from', 'published', 'reason', f.reason)
from fix_archive f join opportunities o using (slug);

commit;

-- Check: expect past = 31, upcoming = 1, archived = 3.
select count(*) filter (where o.application_end < (now() at time zone 'Asia/Kolkata')::date) as past,
       count(*) filter (where o.application_end >= (now() at time zone 'Asia/Kolkata')::date) as upcoming,
       count(*) filter (where o.status = 'archived' and a.action = 'opportunity.archive') as archived
from audit_logs a join opportunities o on o.id = a.target_id
where a.details->>'source' = 'sql 2026-12-26';

-- Undo (the changed jobs are the audit_logs rows with details->>'source' = 'sql 2026-12-26').
-- Puts all 35 back to published, without a last date:
--   begin;
--   delete from opportunity_dates d using audit_logs a
--     where a.target_id = d.opportunity_id and d.kind = 'application_end'
--       and a.action = 'opportunity.update' and a.details->>'source' = 'sql 2026-12-26';
--   update opportunities o set status = 'published', closed_at = null, application_end = null,
--       field_status = o.field_status - 'dates'
--     from audit_logs a where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26';
--   commit;
