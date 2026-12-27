-- Why: every scholarship we list closes on 31 December 2026, so the scholarships page would be empty on 1 January 2027.
-- Adds 16 state scholarships that stay open to 10, 15 or 31 January or 15 February 2027, and 2 admissions
-- (Telangana gurukul test to 21 January, IGNOU to 15 February). They go straight to the live site.
-- Dates: scholarships.gov.in > All Scholarships > Centrally Sponsored Schemes, tgcet.cgg.gov.in, ignouadmission.samarth.edu.in (read 27 Dec 2026).
-- Rules and amounts: the newest national guideline the portal links for each scheme. The portal gives no guideline for Delhi, Maharashtra,
-- Punjab and Haryana SC, so those use the same national one. No newer rules were out on 27 Dec 2026 (a ₹4.5 lakh income limit is only a proposal).
-- Safe to run more than once: an entry that is already there is left alone, and one past its last date is not added.
-- Left out on purpose: CMAT 2027 (late-fee form ends 28 Dec), Narotam Sekhsaria PG (a private loan to be paid back), and exams with no official
-- dates yet (NEST, IISER, ISI, CMI, Maharashtra CETs). CUET PG and CM SHRI are already live.

begin;

insert into organizations (slug, name, short_name, level, state_code, website) values
  ('social-justice', 'Department of Social Justice and Empowerment', null, 'central', null, 'https://socialjustice.gov.in'),
  ('tribal-affairs', 'Ministry of Tribal Affairs', null, 'central', null, 'https://tribal.nic.in'),
  ('ignou', 'Indira Gandhi National Open University', 'IGNOU', 'central', null, 'https://www.ignou.ac.in'),
  ('tgswreis', 'Telangana Social Welfare Residential Educational Institutions Society', 'TGSWREIS', 'state', 'TS', 'https://www.tgswreis.telangana.gov.in')
on conflict (slug) do nothing;

-- One row for each scheme. {state} is filled in from the list below.
create temp table sch on commit drop as
select * from jsonb_to_recordset($json$[
{"key":"post-matric-sc","org":"social-justice","pdf":"Goa/PMS_for_SCs_Scheme_Guidelines.pdf",
 "title":"Post Matric Scholarship for SC Students, {state} 2026-27",
 "summary":"For SC students of {state} studying after Class 10, from Class 11 and ITI up to PhD, with family income up to ₹2.5 lakh a year. Pays the compulsory course fees and a yearly allowance of ₹2,500 to ₹13,500.",
 "amount":"Compulsory course fees, plus ₹2,500 to ₹13,500 a year depending on the course and hostel stay",
 "docs":["Caste certificate","Income certificate","Marksheets of exams passed","Passport size photo"],
 "level":"10th","cats":["SC"],"income":250000,
 "cond":["Studying a recognised course after Class 10","Not a second course at the same level in another subject (like BCom after BA)","No other scholarship or stipend at the same time","Not admitted through management quota, NRI quota or spot admission"],
 "txt":"Scholarships will be paid to the students whose parents'/guardians' income from all sources does not exceed Rs. 2,50,000/- (Rupees Two lakh Fifty thousand only) during the last Financial Year."},
{"key":"pre-matric-sc","org":"social-justice","pdf":"3067_G.pdf",
 "title":"Pre Matric Scholarship for SC Students (Class 9 and 10), {state} 2026-27",
 "summary":"For SC students of {state} studying full time in Class 9 or 10, with family income up to ₹2.5 lakh a year. Pays ₹3,500 a year to day scholars and ₹7,000 a year to hostel students.",
 "amount":"₹3,500 a year (day scholar), ₹7,000 a year (hostel). Students with disabilities get 10% more",
 "docs":["Caste certificate","Income certificate"],
 "cats":["SC"],"income":250000,
 "cond":["Studying full time in Class 9 or 10","No other scholarship for Class 9 or 10","Not for repeating the same class"],
 "txt":"The students should be studying in class IX and X on a full time basis. They should belong to a Scheduled Caste. Their Parent/Guardian's income should not exceed Rs. 2.50 lakh per annum."},
{"key":"pre-matric-cleaning","org":"social-justice","pdf":"3067_G.pdf",
 "title":"Pre Matric Scholarship for Children of Cleaning and Hazardous Workers (Class 1 to 10), {state} 2026-27",
 "summary":"For Class 1 to 10 students of {state} whose parents are manual scavengers, tanners, flayers, waste pickers or do hazardous cleaning. Any caste or religion can apply and there is no income limit. Pays ₹3,500 a year to day scholars and ₹8,000 a year to hostel students (Class 3 to 10).",
 "amount":"₹3,500 a year (day scholar), ₹8,000 a year (hostel, Class 3 to 10). Students with disabilities get 10% more",
 "docs":["Certificate of the parent's work from the District Social Welfare Officer or local body"],
 "cond":["Studying full time in Class 1 to 10","Parent or guardian is a manual scavenger, tanner, flayer, waste picker or hazardous cleaning worker","No other scholarship for Class 1 to 10"],
 "txt":"Scholarship will be admissible to the children/wards of parents/guardians who, irrespective of their caste/religion belong to one of the following categories; Persons who are Manual Scavengers; Tanners & Flayers; Waste pickers and Persons engaged in hazardous cleaning. There is no family income ceiling under this component of the Scheme."},
{"key":"post-matric-obc","org":"social-justice","pdf":"Guidlines_3099.pdf",
 "title":"PM YASASVI Post Matric Scholarship for OBC, EBC and DNT Students, {state} 2026-27",
 "summary":"For OBC, EBC and DNT students of {state} studying after Class 10, from Class 11 and ITI up to PhD, with family income up to ₹2.5 lakh a year. Pays ₹5,000 to ₹20,000 a year depending on the course.",
 "amount":"₹5,000 to ₹20,000 a year, depending on the course",
 "docs":["OBC, EBC or DNT certificate","Income certificate","Marksheets of exams passed","Passport size photo"],
 "level":"10th","cats":["OBC","EWS","GEN"],"income":250000,
 "cond":["Has an OBC, EBC or DNT certificate","Studying a recognised course after Class 10","Not a second course at the same level in another subject (like BCom after BA)","No other scholarship or stipend at the same time","At most two boys from one family (no limit for girls)"],
 "txt":"The scholarships will be open to Indian nationals belonging to OBCs, EBCs and DNTs, as notified by the Central Govt./State Govt./ UT Admin."},
{"key":"pre-matric-obc","org":"social-justice","pdf":"chandigarh/Pre_matric_OBC_ebc_dnt_202324.pdf",
 "title":"PM YASASVI Pre Matric Scholarship for OBC, EBC and DNT Students (Class 9 and 10), {state} 2026-27",
 "summary":"For OBC, EBC and DNT students of {state} studying full time in Class 9 or 10 in a government school, with family income up to ₹2.5 lakh a year. Pays ₹4,000 a year.",
 "amount":"₹4,000 a year",
 "docs":["OBC, EBC or DNT certificate","Income certificate"],
 "cats":["OBC","EWS","GEN"],"income":250000,
 "cond":["Studying full time in Class 9 or 10 in a government school","Has an OBC, EBC or DNT certificate","No other scholarship for Class 9 or 10"],
 "txt":"The students should be studying in class IX and X on a full-time basis in Government Schools only. They should belong to either of OBC, EBC and DNT (who are not covered under SC, ST or OBC) categories through valid certificate."},
{"key":"post-matric-st","org":"tribal-affairs","pdf":"PMS Scheme Guide Lines - Tribal Affairs.pdf",
 "title":"Post Matric Scholarship for ST Students, {state} 2026-27",
 "summary":"For ST students of {state} studying after Class 10, from Class 11 and ITI up to PhD, with family income up to ₹2.5 lakh a year. Pays the compulsory course fees and ₹2,300 to ₹12,000 a year as stipend.",
 "amount":"Compulsory course fees, plus ₹2,300 to ₹12,000 a year depending on the course and hostel stay",
 "docs":["Caste certificate","Income certificate","Marksheets of exams passed"],
 "level":"10th","cats":["ST"],"income":250000,
 "cond":["Studying a recognised course after Class 10","Not a second course at the same level in another subject (like BCom after BA)","No other scholarship or stipend at the same time","Not in one of the ministry's Top Class institutes (those students get a separate scholarship)"],
 "txt":"The family income of student from all sources should not exceed Rs.2.50 lakh per annum."},
{"key":"pre-matric-st","org":"tribal-affairs","pdf":"Goa/guidelines-Pre-matric-17-Oct-2022.pdf",
 "title":"Pre Matric Scholarship for ST Students (Class 9 and 10), {state} 2026-27",
 "summary":"For ST students of {state} studying in Class 9 or 10 in a government or recognised school, with family income up to ₹2.5 lakh a year. Pays ₹3,000 a year to day scholars and ₹6,250 a year to hostel students, book money included.",
 "amount":"₹3,000 a year (day scholar), ₹6,250 a year (hostel), book money included",
 "docs":["Caste certificate","Income certificate"],
 "cats":["ST"],"income":250000,
 "cond":["Studying in Class 9 or 10 in a government or recognised school","Not for repeating the same class"],
 "txt":"The family income of student from all sources should not exceed Rs. 2.5 lakh per annum."},
{"key":"post-matric-ebc","org":"social-justice","pdf":"Tripura/tripure_EBC_Guideline.PDF",
 "title":"Dr. Ambedkar Post Matric Scholarship for Economically Backward Classes (EBC), {state} 2026-27",
 "summary":"For general category students of {state} (not SC, ST or OBC) studying after Class 10 in a government institution, with family income up to ₹2.5 lakh a year. Pays back the compulsory course fees and gives ₹160 to ₹750 a month.",
 "amount":"Compulsory course fees, plus ₹160 to ₹750 a month depending on the course and hostel stay",
 "docs":["Income certificate"],
 "level":"10th","cats":["GEN","EWS"],"income":250000,
 "cond":["Not SC, ST or OBC","Studying a recognised course after Class 10 in a government institution","Not a second course at the same level in another subject (like BCom after BA)"],
 "txt":"The scholarships will be open to Indian nationals belonging to General Category (Other than Schedule Caste, Schedule Tribe and Other Backward Classes) and the total income from all sources of the employed candidate or his/her parents/guardians in case of unemployed candidate shall not exceed Rs. 2.5 lakh per annum"}
]$json$::jsonb) as x(key text, org text, pdf text, title text, summary text, amount text, docs jsonb, level text, cats jsonb, income int, cond jsonb, txt text);

-- Everything that gets published: 16 scholarships, then 2 admissions.
create temp table item on commit drop as
select 'nsp-2026-' || lower(l.st) || '-' || s.key as slug, 'scholarship' as type, 'central' as category, s.org,
  replace(s.title, '{state}', l.state) as title, replace(s.summary, '{state}', l.state) as summary, array[l.st] as states,
  'No application fee' as fee, '{}'::text[] as pay,
  array['Register once on the National Scholarship Portal (One Time Registration)',
        'Fill in the application on the portal by ' || to_char(l.ends, 'FMDD FMMonth YYYY'),
        'Your school or college checks it by ' || to_char(l.school, 'FMDD FMMonth YYYY'),
        'The state checks it by ' || to_char(l.state_check, 'FMDD FMMonth YYYY')] as steps,
  s.docs || '["Aadhaar number and a bank account linked to it"]' as docs, s.amount,
  'https://scholarships.gov.in/public/schemeGuidelines/' || replace(s.pdf, ' ', '%20') as pdf,
  'https://scholarships.gov.in/All-Scholarships' as page, 'https://scholarships.gov.in/ApplicationForm/' as apply, 'https://scholarships.gov.in' as site,
  l.opens, l.ends, s.level, s.cats, s.income, null::int as age_min, null::int as age_max, null::date as age_on, s.cond, s.txt,
  jsonb_build_array(jsonb_build_object('kind', 'other', 'date', l.school, 'note', 'Last date for your school or college to check the application')) as more_dates
from (values
  ('CH', 'Chandigarh',  'pre-matric-sc',       date '2026-06-01', date '2027-01-15', date '2027-01-22', date '2027-01-31'),
  ('DL', 'Delhi',       'pre-matric-sc',       '2026-08-21', '2027-02-15', '2027-03-15', '2027-03-31'),
  ('DL', 'Delhi',       'post-matric-sc',      '2026-08-21', '2027-02-15', '2027-03-15', '2027-03-31'),
  ('DL', 'Delhi',       'pre-matric-obc',      '2026-08-21', '2027-02-15', '2027-03-15', '2027-03-31'),
  ('DL', 'Delhi',       'post-matric-obc',     '2026-08-21', '2027-02-15', '2027-03-15', '2027-03-31'),
  ('HR', 'Haryana',     'post-matric-sc',      '2026-09-09', '2027-01-31', '2027-02-10', '2027-02-20'),
  ('HR', 'Haryana',     'post-matric-obc',     '2026-09-09', '2027-01-31', '2027-02-10', '2027-02-20'),
  ('MH', 'Maharashtra', 'pre-matric-obc',      '2026-07-17', '2027-01-31', '2027-02-15', '2027-02-28'),
  ('MH', 'Maharashtra', 'post-matric-obc',     '2026-07-17', '2027-01-31', '2027-02-15', '2027-02-28'),
  ('MN', 'Manipur',     'pre-matric-st',       '2026-08-01', '2027-01-15', '2027-01-25', '2027-02-05'),
  ('MN', 'Manipur',     'post-matric-st',      '2026-08-01', '2027-01-15', '2027-01-25', '2027-02-05'),
  ('PB', 'Punjab',      'post-matric-sc',      '2026-07-01', '2027-01-31', '2027-02-22', '2027-03-10'),
  ('TR', 'Tripura',     'pre-matric-sc',       '2026-06-02', '2027-01-10', '2027-01-15', '2027-01-25'),
  ('TR', 'Tripura',     'pre-matric-cleaning', '2026-06-02', '2027-01-10', '2027-01-15', '2027-01-25'),
  ('TR', 'Tripura',     'post-matric-sc',      '2026-06-02', '2027-01-10', '2027-01-15', '2027-01-25'),
  ('TR', 'Tripura',     'post-matric-ebc',     '2026-12-01', '2027-01-31', '2027-02-20', '2027-03-10')
) l (st, state, key, opens, ends, school, state_check)
join sch s using (key)
union all
select 'tgcet-2027', 'admission', 'entrance', 'tgswreis', 'TGCET 2027: Telangana Gurukul Admission Test (Class 5, and Class 6 to 9 vacancies)',
  'For Telangana students now in Class 4 to 8 who want a free seat, with hostel and food, in a government gurukul school from 2027-28. One test covers the SC, ST, BC and general gurukul societies: Class 5 admission, Class 6 to 9 vacancies, and Class 6 in the sainik and fine arts schools.',
  array['TS'], '₹100', array['UPI', 'Net banking', 'Debit or credit card'],
  array['Pay the ₹100 fee online and note the acknowledgement number', 'Fill in the application online by 21 January 2027',
        'Download the hall ticket 10 days before the test', 'Entrance test on 21 February 2027, 11 am to 1 pm',
        'Results expected in March or April 2027', 'Seats are given by test marks, school choice and reservation'],
  '["Photo of the student","Aadhaar of the student","Parents'' income certificate","Caste certificate","Disability certificate (if it applies)"]',
  'Free education, hostel and food, with books and uniforms',
  null, 'https://tgcet.cgg.gov.in/TGCETWEB/#/home', 'https://tgcet.cgg.gov.in/TGCETWEB/#/home', 'https://tgcet.cgg.gov.in',
  '2026-12-09', '2027-01-21', null, null, 200000, 9, 17, '2027-08-31',
  '["Studying in Class 4 to 8 for the full year 2026-27, and applying for the next class","Applying in the old (erstwhile) district where the student studies now","Parents'' income below ₹1.5 lakh a year in villages or ₹2 lakh in towns","Age limits change by class and category: for Class 5, up to 13 years for SC and ST and up to 11 years for others on 31 August 2027"]',
  'A candidate appearing for the Entrance test must be studying in Class-IV / Class V to VIII respectively for the full academic year 2026-27. Annual Income of the parents should be below Rs.1,50,000/- in rural areas and Rs.2,00,000/- in urban areas.',
  '[{"kind":"exam_date","date":"2027-02-21","note":"11 am to 1 pm"}]'
union all
select 'ignou-admission-january-2027', 'admission', 'university', 'ignou', 'IGNOU Admission, January 2027 Session (Distance Learning)',
  'Fresh admission to IGNOU certificate, diploma, degree and PG programmes by distance learning for the January 2027 session. You study from home with a study centre near you. Each programme has its own eligibility and fee.',
  array['ALL'], '₹300 registration fee and ₹400 development fee, plus the programme fee (different for each programme)', array['UPI', 'Net banking', 'Debit or credit card'],
  array['Read the programme details and eligibility on the admission portal', 'Register on the portal and fill in the form by 15 February 2027',
        'Upload your documents and pay the fee online', 'IGNOU checks the documents and confirms the admission'],
  '["Recent colour photo with a white background","Signature","Marksheets and certificates of your qualification","Category certificate (if it applies)","Experience certificate (if it applies)"]',
  null,
  'https://www.ignou.ac.in/viewFile/services/common_prospectus/Common-Prospectus-January-2027-V-L-1-1.pdf',
  'https://ignouadmission.samarth.edu.in/', 'https://ignouadmission.samarth.edu.in/', 'https://www.ignou.ac.in',
  null, '2027-02-15', null, null, null, null, null, null,
  '["Eligibility depends on the programme: check it in the IGNOU prospectus before you pay"]',
  'Last Date for Submission of Applications: 15th February 2027', '[]';

create temp table job (id uuid) on commit drop;

with added as (
  insert into opportunities (slug, type, category, title, organization_id, summary, state_codes, fee_text, payment_modes,
    selection_process, required_documents, benefits_text, notification_pdf_url, official_page_url, apply_url, official_website,
    application_start, application_end, status, source_key, source_url, confidence, published_at, last_verified_at, field_status)
  select i.slug, i.type::opportunity_type, i.category::opportunity_category, i.title, g.id, i.summary, i.states, i.fee, i.pay, i.steps,
    (select jsonb_agg(jsonb_build_object('name', d, 'mandatory', d not like '%if it applies%') order by n) from jsonb_array_elements_text(i.docs) with ordinality t(d, n)),
    i.amount, i.pdf, i.page, i.apply, i.site, i.opens, i.ends, 'published', 'manual', i.page, 1.0, now(), now(),
    '{"dates":"available","fees":"available","summary":"available","apply_url":"available","eligibility":"available","required_documents":"available","selection_process":"available","vacancies_total":"not_in_source"}'
  from item i join organizations g on g.slug = i.org
  where (now() at time zone 'Asia/Kolkata')::date <= i.ends
  on conflict (slug) do nothing
  returning id
)
insert into job select id from added;

insert into opportunity_eligibility (opportunity_id, qualification_level, age_min, age_max, age_as_on_date, domicile_states, categories_allowed, income_max, other_conditions, official_text)
select o.id, i.level, i.age_min, i.age_max, i.age_on, array_remove(i.states, 'ALL'),
  coalesce((select array_agg(e) from jsonb_array_elements_text(i.cats) e), '{}'),
  i.income, (select array_agg(e order by n) from jsonb_array_elements_text(i.cond) with ordinality t(e, n)), i.txt
from job j join opportunities o on o.id = j.id join item i on i.slug = o.slug;

insert into opportunity_dates (opportunity_id, kind, date, note)
select o.id, v.kind::date_kind, v.date, v.note
from job j join opportunities o on o.id = j.id join item i on i.slug = o.slug
cross join lateral (
  select 'application_start' as kind, i.opens as date, null as note
  union all select 'application_end', i.ends, null
  union all select d.kind, d.date, d.note from jsonb_to_recordset(i.more_dates) d(kind text, date date, note text)
) v where v.date is not null;

insert into opportunity_versions (opportunity_id, version_no, status, snapshot, change_note, reviewed_at)
select o.id, 1, 'approved',
  to_jsonb(o) || jsonb_build_object('opportunity_posts', '[]'::jsonb,
    'opportunity_eligibility', (select jsonb_agg(to_jsonb(e)) from opportunity_eligibility e where e.opportunity_id = o.id),
    'opportunity_dates', (select jsonb_agg(to_jsonb(d) order by d.date) from opportunity_dates d where d.opportunity_id = o.id)),
  'Published', now()
from job j join opportunities o on o.id = j.id;

insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.publish', 'opportunity', id, '{"source":"sql 2026-12-27 january scholarships","from":"new"}' from job;

commit;

-- Check: expect admission = 2 and scholarship = 16.
select o.type, count(*), min(o.application_end) as first_close, max(o.application_end) as last_close
from audit_logs a join opportunities o on o.id = a.target_id
where a.details->>'source' = 'sql 2026-12-27 january scholarships' group by o.type order by o.type;

-- Undo:
--   update opportunities o set status = 'archived'
--   from audit_logs a where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-27 january scholarships';
