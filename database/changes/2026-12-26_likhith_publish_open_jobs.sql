-- Why: 30 waiting drafts are open right now and can go live. Every one was checked against its official
-- notice (scanned ones by looking at the page, not the scanned text), and what was wrong is fixed here:
-- organisation, title, type, last date, vacancies, fees and eligibility.
-- Same as pressing Publish in the admin panel: status + a saved version + a row in the activity log.
-- Only touches a draft that is still a draft and still has the same last date, so anything published,
-- rejected or corrected in the meantime is left alone. Safe to run more than once.
-- Left out on purpose: UKSSSC Advt 84 (uksssc-08096bd0ccc9c9eb, 1,694 posts). Only its forest posts were
-- given the later date of 30 December, and those go live here on their own (sarkariresult-7e961463e4004f17).

begin;

insert into organizations (slug, name, short_name, level, state_code, website) values
  ('indian-coast-guard', 'Indian Coast Guard', 'ICG', 'central', null, 'https://joinindiancoastguard.cdac.in'),
  ('nhpc', 'NHPC Limited', 'NHPC', 'central', null, 'https://www.nhpcindia.com'),
  ('biada', 'Bihar Industrial Area Development Authority', 'BIADA', 'state', 'BR', 'https://biada1.bihar.gov.in'),
  ('rrc-eastern-railway', 'Railway Recruitment Cell, Eastern Railway', 'RRC ER', 'central', null, 'https://www.rrcer.org'),
  ('bank-of-maharashtra', 'Bank of Maharashtra', 'BoM', 'central', null, 'https://bankofmaharashtra.bank.in'),
  ('mazagon-dock', 'Mazagon Dock Shipbuilders Limited', 'MDL', 'central', null, 'https://mazagondock.in'),
  ('doe-delhi', 'Directorate of Education, Delhi', 'DoE Delhi', 'state', 'DL', 'https://www.edudel.nic.in'),
  ('sainik-sahakari-bank-satara', 'Col RD Nikam Sainik Sahakari Bank Ltd., Satara', 'Sainik Bank', 'local', 'MH', 'https://www.sainik.bank.in'),
  ('up-police-board', 'Uttar Pradesh Police Recruitment and Promotion Board', 'UPPRPB', 'state', 'UP', 'https://uppbpb.gov.in'),
  ('up-bal-vikas', 'Bal Vikas Seva Evam Pushtahar Vibhag, Uttar Pradesh', 'UP ICDS', 'state', 'UP', 'https://upanganwadibharti.in')
on conflict (slug) do nothing;

-- old_end = last date in the draft now; new_end = last date in the notice (null = no last date, open till filled).
-- org, type, category, states, vacancies, apply_url: null = the draft is already right.
create temp table job on commit drop as
select o.id, l.* from opportunities o join (values
  ('iith-876bf204eab47fc4', '2026-12-27'::date, '2026-12-27'::date, null, 'Project Research Scientist-II (Non-Medical), Department of Biotechnology, IIT Hyderabad', null, null, null::text[], null::int, 'https://forms.gle/Cb7x5KXwcgQb7DRF9'),
  ('iith-0fd6d5b983cc1691', '2026-12-31', '2026-12-31', null, 'Junior Research Fellow (JRF), Department of Civil Engineering, IIT Hyderabad', null, null, '{TS}', null, null),
  ('iith-f5e2f6ddf5314e4e', '2026-12-31', '2026-12-31', null, 'Project Research Scientist-I (Non-Medical), IIT Hyderabad', null, null, '{TS}', null, 'https://forms.gle/2By5VacAsH6DQwoh6'),
  ('iith-6015c78d8286d7b4', null, '2026-12-30', null, 'Project Associate-I (walk-in), Department of Mechanical and Aerospace Engineering, IIT Hyderabad', null, null, '{TS}', null, null),
  ('iith-5dafa9ac9b9baf43', null, null, null, 'Junior Research Fellow (Subsurface Flow), Department of Civil Engineering, IIT Hyderabad', null, null, '{TS}', null, null),
  ('bel-e011a079746a4bca', '2026-12-29', '2026-12-29', null, 'Senior Assistant Engineer for Ex-Servicemen, BEL Military Communication SBU', null, null, '{ALL}', 7, null),
  ('bel-d5708a8ab8229e25', '2026-12-29', '2026-12-29', null, 'Senior Assistant Engineer (Fixed Tenure), BEL Military Communication SBU', null, null, null, 33, null),
  ('bel-c0e3bde9cc6b28d6', '2026-12-30', '2026-12-30', null, 'Deputy Engineer and Manager (Supply Chain), BEL-Thales Systems Limited', null, null, null, 10, null),
  ('bel-ccf0fe0936dfcf02', '2027-01-05', '2027-01-05', null, 'Project Engineer-I (walk-in at Ahmedabad), BEL, Rajasthan and Gujarat sites', null, null, null, 8, null),
  ('bel-8e0a898f54d536da', '2027-01-06', '2027-01-06', null, 'Trainee Engineer-I, BEL Homeland Security and Smart City Business SBU', null, null, null, 25, null),
  ('bel-cb19ae37fcbcd197', '2027-01-11', '2027-01-11', null, 'Director, DPSU Coordination Cell, IIT Delhi (retired BEL officers)', null, null, null, null, null),
  ('bel-2328ca53be1966b3', null, '2027-01-12', null, 'Graduate, Diploma and B.Com/BBA/BBM Apprentices (walk-in), BEL Chennai', null, null, null, null, null),
  ('bel-1e7d0ba5552d3df7', null, '2027-01-12', null, 'ITI Apprentices (walk-in), BEL Chennai', null, null, '{TN,PY}', 15, null),
  ('sarkariresult-f8222d3d1afcf1f7', '2026-12-27', '2026-12-27', 'indian-coast-guard', 'Assistant Commandant (General Duty and Technical), 2028 batch, Indian Coast Guard', null, 'defence', null, null, 'https://joinindiancoastguard.cdac.in'),
  ('sarkariresult-ab3b4750accc6805', '2027-01-05', '2027-01-05', 'nhpc', 'Apprentices (Graduate, Diploma and ITI), NHPC Corporate Office, Faridabad', null, 'psu', null, null, null),
  ('sarkariresult-0a2a9714dc0a4185', '2026-12-31', '2026-12-31', 'biada', 'Manager, Area Officer and other contract posts, BIADA Bihar', null, 'state_govt', null, null, null),
  ('sarkariresult-cd57e612263791fa', '2027-01-21', '2027-01-21', 'rrc-eastern-railway', 'Act Apprentices 2026-27, Eastern Railway', null, 'railways', null, 3304, 'https://www.rrcer.org'),
  ('sarkariresult-6e69f14f751c4975', null, '2026-12-31', 'bank-of-maharashtra', 'Generalist Officer (Scale II), Bank of Maharashtra', null, 'banking', null, null, 'https://bankofmaharashtra.bank.in/current-openings'),
  ('sarkariresult-703139b5445fcdc3', null, '2027-01-06', 'mazagon-dock', 'Diploma and Graduate Apprentices 2026-27, Mazagon Dock Shipbuilders', null, 'psu', null, null, null),
  ('sarkariresult-9fbd225ce325258c', '2027-01-15', '2027-01-15', 'nta', 'CUET (PG) 2027', 'exam', 'entrance', null, null, null),
  ('sarkariresult-c799d562923be3aa', '2027-01-10', '2027-01-10', 'doe-delhi', 'CM SHRI Schools Admission Test 2027 (Classes VI, IX and XI), Delhi', 'admission', 'entrance', null, null, null),
  ('sarkariresult-6ec571b045e3fa0d', null, '2026-12-31', 'sainik-sahakari-bank-satara', 'Junior Officer (Clerical Grade), Col RD Nikam Sainik Sahakari Bank, Satara', null, 'banking', '{MH}', 43, 'https://www.sainik.bank.in/careers'),
  ('sarkariresult-b36f7ec00b74b9dd', '2027-01-17', '2027-01-17', 'up-police-board', 'Sub-Inspector (Confidential) and Assistant Sub-Inspector (Clerk, Accounts) 2026, UP Police', null, 'police', null, null, 'https://uppbpb.gov.in'),
  ('sarkariresult-5dc9bfa5cb4cda8c', '2026-12-30', '2026-12-30', 'up-bal-vikas', 'Anganwadi Helper (Sahayika), Muzaffarnagar district, Uttar Pradesh', null, 'state_govt', null, null, 'https://upanganwadibharti.in'),
  ('sarkariresult-7e961463e4004f17', '2026-12-30', '2026-12-30', 'uksssc', 'Forest Guard and Special Tiger Guard, Uttarakhand (Advt 84/2026)', null, 'state_govt', null, null, 'https://sssc.uk.gov.in'),
  ('tspsc-00d315fc19cb2371', '2027-01-20', '2027-01-20', null, 'Technical Assistant, Draughtsman, Surveyor and other technical posts, Telangana', null, null, null, null, null),
  ('isro-3a29eeb8b306623b', null, '2027-01-08', null, 'Project Scientist, Research Scientist, JRF and Project Associate (walk-in), NESAC Meghalaya', null, null, null, null, null),
  ('bpsc-834d2597afec1f78', '2027-01-22', '2027-01-22', null, 'Associate Professor (Physics, Chemistry, Mathematics), Government Engineering Colleges, Bihar', null, null, null, null, null),
  ('bpsc-e1d5b8496b588c17', '2027-01-14', '2027-01-14', null, 'Assistant Government Examiner of Questioned Documents, Bihar', null, null, null, 6, 'https://bpsconline.bihar.gov.in'),
  ('uksssc-a0476f35a4a127d3', '2027-01-07', '2027-01-07', null, 'Draftsman, Surveyor, Cartographer and other posts, Uttarakhand (Advt 86/2026)', null, null, null, null, 'https://sssc.uk.gov.in')
) as l (slug, old_end, new_end, org, title, type, category, states, vacancies, apply_url)
  on o.slug = l.slug and o.status = 'draft' and o.application_end is not distinct from l.old_end;

update opportunities o set
  title = j.title,
  organization_id = coalesce((select g.id from organizations g where g.slug = j.org), o.organization_id),
  type = coalesce(j.type::opportunity_type, o.type),
  category = coalesce(j.category::opportunity_category, o.category),
  state_codes = coalesce(j.states, o.state_codes),
  application_end = j.new_end,
  vacancies_total = coalesce(j.vacancies, o.vacancies_total),
  apply_url = coalesce(j.apply_url, o.apply_url),
  field_status = o.field_status
    || jsonb_build_object('dates', case when j.new_end is null then 'not_in_source' else 'available' end)
    || case when j.vacancies is null then '{}' else '{"vacancies_total":"available"}'::jsonb end
    || case when j.apply_url is null then '{}' else '{"apply_url":"available"}'::jsonb end
from job j where o.id = j.id;

-- Fees that were missing or read wrongly.
update opportunities o set fee_text = f.txt, fees = (
    select jsonb_agg(jsonb_build_object('category', c, 'gender', 'any', 'amount', a) order by n)
    from unnest(f.cats, f.amounts) with ordinality u(c, a, n)),
  field_status = o.field_status || '{"fees":"available"}'
from job j join (values
  ('bel-8e0a898f54d536da', 'Rs 150 + 18% GST. No fee for SC, ST and PwBD.', '{GEN,OBC,EWS,SC,ST,PWBD}'::text[], '{150,150,150,0,0,0}'::int[]),
  ('sarkariresult-f8222d3d1afcf1f7', 'Rs 550. No fee for SC and ST.', '{GEN,OBC,EWS,SC,ST}', '{550,550,550,0,0}'),
  ('sarkariresult-cd57e612263791fa', 'Rs 100. No fee for SC, ST, PwBD and women.', '{GEN,OBC,EWS,SC,ST,PWBD}', '{100,100,100,0,0,0}'),
  ('sarkariresult-6e69f14f751c4975', 'UR, EWS and OBC: Rs 1,180. SC, ST and PwBD: Rs 118 (GST included).', '{GEN,EWS,OBC,SC,ST,PWBD}', '{1180,1180,1180,118,118,118}'),
  ('sarkariresult-6ec571b045e3fa0d', 'Rs 1,000 + GST for all candidates.', '{ALL}', '{1000}'),
  ('sarkariresult-b36f7ec00b74b9dd', 'General, EWS and OBC: Rs 500. SC and ST: Rs 400.', '{GEN,EWS,OBC,SC,ST}', '{500,500,500,400,400}'),
  ('tspsc-00d315fc19cb2371', 'Application processing fee: Rs 1,000 for OC and BC, Rs 500 for SC, ST and PwD. Examination fee: Rs 80 more (unemployed applicants do not pay it).', '{GEN,OBC,EWS,SC,ST,PWBD}', '{1000,1000,1000,500,500,500}')
) f (slug, txt, cats, amounts) on f.slug = j.slug
where o.id = j.id;

-- Other single fields.
update opportunities o set notification_number = v.num from job j join (values
  ('bel-1e7d0ba5552d3df7', '4788/002/REC/STA/HR&A/CHN/2026'),
  ('sarkariresult-6e69f14f751c4975', 'AX1/HRM/Generalist Officer/Phase II/2026-27'),
  ('sarkariresult-b36f7ec00b74b9dd', 'PRPB-01/2026 (17 December 2026)'),
  ('sarkariresult-7e961463e4004f17', '84/2026 (UKSSSC)'),
  ('uksssc-a0476f35a4a127d3', '86/2026 (UKSSSC)'),
  ('bpsc-834d2597afec1f78', '23/2026, 24/2026, 25/2026'),
  ('sarkariresult-c799d562923be3aa', null)
) v (slug, num) on v.slug = j.slug where o.id = j.id;

update opportunities o set summary = v.txt, field_status = o.field_status || '{"summary":"available"}' from job j join (values
  ('bel-e011a079746a4bca', 'Bharat Electronics Limited is recruiting 7 ex-servicemen (5 SC, 2 ST) as Senior Assistant Engineers for its Military Communication SBU, with postings at coastal stations across India. Apply by post.'),
  ('bel-1e7d0ba5552d3df7', 'Bharat Electronics Limited, Chennai is holding a walk-in selection on 12 January 2027 for one-year ITI apprenticeship training, for candidates from Tamil Nadu and Puducherry.'),
  ('sarkariresult-6ec571b045e3fa0d', 'Col RD Nikam Sainik Sahakari Bank, a cooperative bank in Satara, Maharashtra, is recruiting 43 Junior Officers in the clerical grade through an online test.'),
  ('sarkariresult-7e961463e4004f17', 'Uttarakhand Subordinate Service Selection Commission is recruiting 171 Forest Guards and 75 Special Tiger Guards. For these posts the upper age limit was raised to 28 and the last date moved to 30 December 2026.'),
  ('uksssc-a0476f35a4a127d3', 'Uttarakhand Subordinate Service Selection Commission is recruiting for 186 posts of Draftsman, Surveyor, Cartographer and Technical Manager in state departments and corporations.'),
  ('sarkariresult-9fbd225ce325258c', 'National Testing Agency conducts CUET (PG) for admission to postgraduate courses in 2027. Apply by 11 January 2027 without a late fee, or until 15 January with a late fee of Rs 500.'),
  ('sarkariresult-cd57e612263791fa', 'Eastern Railway is taking 3,304 Act Apprentices for training in its divisions and workshops, in various trades.'),
  ('bpsc-e1d5b8496b588c17', 'Bihar Public Service Commission is recruiting 6 Assistant Government Examiners of Questioned Documents for the Home (Police) Department, on academic marks and an interview.')
) v (slug, txt) on v.slug = j.slug where o.id = j.id;

update opportunities o set selection_process = v.steps, field_status = o.field_status || '{"selection_process":"available"}' from job j join (values
  ('bel-1e7d0ba5552d3df7', '{"Walk-in at BEL, Nandambakkam, Chennai","Shortlisting on marks in the ITI course"}'::text[]),
  ('sarkariresult-6ec571b045e3fa0d', '{"Online test"}'),
  ('sarkariresult-5dc9bfa5cb4cda8c', '{"Merit list on education marks, with the order of preference given in the notice"}'),
  ('bpsc-834d2597afec1f78', '{"Academic background (20 marks)","Research, domain knowledge and teaching skill (60 marks)","Interview (20 marks)"}'),
  ('bpsc-e1d5b8496b588c17', '{"Academic marks (80)","Interview (20)"}')
) v (slug, steps) on v.slug = j.slug where o.id = j.id;

update opportunities o set official_website = 'https://uppbpb.gov.in' from job j
  where o.id = j.id and j.slug = 'sarkariresult-b36f7ec00b74b9dd';
update opportunities o set application_start = '2026-12-10', official_website = 'https://upanganwadibharti.in',
    districts = '{Muzaffarnagar}', required_documents = '["Intermediate mark sheet and certificate", "High school certificate (date of birth)", "Residence certificate", "Caste certificate (if applicable)", "Income certificate (if applicable)"]'
  from job j where o.id = j.id and j.slug = 'sarkariresult-5dc9bfa5cb4cda8c';
update opportunities o set application_start = '2026-12-12' from job j
  where o.id = j.id and j.slug = 'sarkariresult-6ec571b045e3fa0d';
-- The forest posts draft came from the correction notice; the official page is the full advert.
update opportunities o set official_website = 'https://sssc.uk.gov.in', field_status = o.field_status || '{"fees":"pending"}',
    official_page_url = 'https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/11/20261117947374675.pdf'
  from job j where o.id = j.id and j.slug = 'sarkariresult-7e961463e4004f17';

-- Posts written again in full where they were missing or wrong.
create temp table post on commit drop as select * from (values
  ('bel-1e7d0ba5552d3df7', 0, 'Electronics Mechanic Apprentice (ITI)', 6, null::jsonb, null, 11040, 11040, 'Stipend Rs 11,040 per month'),
  ('bel-1e7d0ba5552d3df7', 1, 'Fitter Apprentice (ITI)', 6, null, null, 11040, 11040, 'Stipend Rs 11,040 per month'),
  ('bel-1e7d0ba5552d3df7', 2, 'Electrician Apprentice (ITI)', 3, null, null, 11040, 11040, 'Stipend Rs 11,040 per month'),
  ('bel-e011a079746a4bca', 0, 'Senior Assistant Engineer (E-I)', 7, '{"SC":5,"ST":2}', null, 30000, 120000, 'Pay scale Rs 30,000 - 3% - 1,20,000, plus allowances'),
  ('bel-d5708a8ab8229e25', 0, 'Senior Assistant Engineer (Fixed Tenure)', 33, '{"GEN":16,"EWS":3,"OBC":8,"SC":4,"ST":2}', null, 30000, 120000, 'Pay scale Rs 30,000 - 3% - 1,20,000 (about Rs 10 lakh a year)'),
  ('bel-8e0a898f54d536da', 0, 'Trainee Engineer-I', 25, '{"GEN":10,"OBC":7,"EWS":3,"SC":4,"ST":1}', null, 40000, 50000, 'Rs 40,000 per month in the first year, Rs 5,000 more for each extra year'),
  ('bel-c0e3bde9cc6b28d6', 0, 'Deputy Engineer (Electronics)', 5, '{"GEN":4,"EWS":1}', null, null, null, null),
  ('bel-c0e3bde9cc6b28d6', 1, 'Deputy Engineer (Mechanical)', 4, '{"OBC":3,"SC":1}', null, null, null, null),
  ('bel-c0e3bde9cc6b28d6', 2, 'Manager (Supply Chain)', 1, '{"GEN":1}', null, null, null, null),
  ('bel-ccf0fe0936dfcf02', 0, 'Project Engineer-I', 8, '{"GEN":2,"EWS":2,"ST":4}', null, 50000, 65000, 'Rs 50,000 - 65,000 per month'),
  ('bel-2328ca53be1966b3', 0, 'Graduate Apprentice (Engineering)', 64, null, null, 17500, 17500, 'Stipend Rs 17,500 per month'),
  ('bel-2328ca53be1966b3', 1, 'Technician (Diploma) Apprentice', 10, null, null, 12500, 12500, 'Stipend Rs 12,500 per month'),
  ('bel-2328ca53be1966b3', 2, 'B.Com / BBA / BBM Apprentice', 10, null, null, 12500, 12500, 'Stipend Rs 12,500 per month'),
  ('sarkariresult-703139b5445fcdc3', 0, 'Engineering Diploma Apprentice', 30, null, null, 10900, 10900, 'Stipend Rs 10,900 per month'),
  ('sarkariresult-703139b5445fcdc3', 1, 'General Stream Graduate Apprentice', 60, null, null, 12300, 12300, 'Stipend Rs 12,300 per month'),
  ('sarkariresult-703139b5445fcdc3', 2, 'Engineering Graduate Apprentice', 110, null, null, 12300, 12300, 'Stipend Rs 12,300 per month'),
  ('sarkariresult-6ec571b045e3fa0d', 0, 'Junior Officer (Clerical Grade)', 43, '{"GEN":43}', null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 0, 'Howrah Division', 659, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 1, 'Liluah Workshop', 612, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 2, 'Sealdah Division', 440, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 3, 'Kanchrapara Workshop', 222, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 4, 'Malda Division', 131, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 5, 'Asansol Division', 412, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 6, 'Jamalpur Workshop', 667, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 7, 'IOH and CPOH, Kanchrapara (Civil Engineering)', 106, null, null, null, null, null),
  ('sarkariresult-cd57e612263791fa', 8, 'Signal Workshop, Howrah', 55, null, null, null, null, null),
  ('sarkariresult-b36f7ec00b74b9dd', 0, 'Sub-Inspector (Confidential)', 29, '{"GEN":14,"EWS":2,"OBC":7,"SC":6}', 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('sarkariresult-b36f7ec00b74b9dd', 1, 'Assistant Sub-Inspector (Clerk)', 104, '{"GEN":43,"EWS":10,"OBC":28,"SC":21,"ST":2}', 'Level 5', 29200, 92300, 'Level 5, Rs 29,200 - 92,300'),
  ('sarkariresult-b36f7ec00b74b9dd', 2, 'Assistant Sub-Inspector (Accounts)', 18, '{"GEN":10,"EWS":1,"OBC":4,"SC":3}', 'Level 5', 29200, 92300, 'Level 5, Rs 29,200 - 92,300'),
  ('sarkariresult-7e961463e4004f17', 0, 'Forest Guard', 171, '{"GEN":154,"EWS":17}', 'Level 3', 21700, 69100, 'Level 3, Rs 21,700 - 69,100'),
  ('sarkariresult-7e961463e4004f17', 1, 'Special Tiger Guard', 75, '{"GEN":40,"EWS":8,"OBC":10,"SC":14,"ST":3}', 'Level 3', 21700, 69100, 'Level 3, Rs 21,700 - 69,100'),
  ('bpsc-834d2597afec1f78', 0, 'Associate Professor (Physics)', 5, null, 'Level 13A1', 131400, null, 'Entry pay Rs 1,31,400'),
  ('bpsc-834d2597afec1f78', 1, 'Associate Professor (Chemistry)', 4, null, 'Level 13A1', 131400, null, 'Entry pay Rs 1,31,400'),
  ('bpsc-834d2597afec1f78', 2, 'Associate Professor (Mathematics)', 3, null, 'Level 13A1', 131400, null, 'Entry pay Rs 1,31,400'),
  ('bpsc-e1d5b8496b588c17', 0, 'Assistant Government Examiner of Questioned Documents (AGEQD)', 6, null, 'Level 8', null, null, null),
  ('uksssc-a0476f35a4a127d3', 0, 'Draftsman (Irrigation Department)', 48, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 1, 'Surveyor (Forest Department)', 31, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 2, 'Cartographer (Public Works Department)', 29, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 3, 'Cartographer (Rural Works Department)', 20, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 4, 'Cartographer (Forest Department)', 17, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 5, 'Cartographer, Subordinate Agriculture Service Class 2 (Agriculture Department)', 10, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 6, 'Draftsman (Minor Irrigation Department)', 5, null, 'Level 6', 35400, 112400, 'Level 6, Rs 35,400 - 1,12,400'),
  ('uksssc-a0476f35a4a127d3', 7, 'Technical Manager (Uttarakhand Forest Development Corporation)', 4, null, 'Level 5', 29200, 92300, 'Level 5, Rs 29,200 - 92,300'),
  ('uksssc-a0476f35a4a127d3', 8, 'Draftsman (Uttarakhand Power Corporation Ltd.)', 19, null, 'Level 4', 27200, 86100, 'Level 4, Rs 27,200 - 86,100'),
  ('uksssc-a0476f35a4a127d3', 9, 'Draftsman (BRIDCUL)', 3, null, 'Level 4', 25500, 81100, 'Level 4, Rs 25,500 - 81,100')
) p (slug, sort_order, name, vacancies, by_category, pay_level, salary_min, salary_max, salary_text);

delete from opportunity_posts p using job j where p.opportunity_id = j.id and j.slug in (select slug from post);
insert into opportunity_posts (opportunity_id, name, vacancies_total, vacancies_by_category, pay_level, salary_min, salary_max, salary_text, sort_order)
select j.id, p.name, p.vacancies, p.by_category, p.pay_level, p.salary_min, p.salary_max, p.salary_text, p.sort_order from post p join job j using (slug);
update opportunities o set field_status = o.field_status || '{"posts":"available"}' from job j where o.id = j.id and j.slug in (select slug from post);
-- BIADA's split only had some of the categories (EBC and BC were lost), so show totals only.
update opportunity_posts p set vacancies_by_category = null from job j where p.opportunity_id = j.id and j.slug = 'sarkariresult-0a2a9714dc0a4185';

-- Eligibility. First the drafts that said "only for people of this state" when the notice doesn't.
update opportunity_eligibility e set domicile_states = '{}' from job j where e.opportunity_id = j.id and j.slug in
  ('sarkariresult-ab3b4750accc6805', 'sarkariresult-b36f7ec00b74b9dd', 'tspsc-00d315fc19cb2371', 'bpsc-834d2597afec1f78', 'bpsc-e1d5b8496b588c17', 'bel-ccf0fe0936dfcf02');
-- ... and the ones whose list of allowed categories left some out.
update opportunity_eligibility e set categories_allowed = '{}' from job j where e.opportunity_id = j.id and j.slug in
  ('sarkariresult-0a2a9714dc0a4185', 'bpsc-834d2597afec1f78', 'bpsc-e1d5b8496b588c17', 'sarkariresult-b36f7ec00b74b9dd', 'sarkariresult-5dc9bfa5cb4cda8c', 'sarkariresult-c799d562923be3aa', 'iith-0fd6d5b983cc1691', 'bel-c0e3bde9cc6b28d6');

update opportunity_eligibility e set age_max = 64 from job j where e.opportunity_id = j.id and j.slug = 'bel-cb19ae37fcbcd197'; -- "below 65"
update opportunity_eligibility e set min_percentage = null from job j where e.opportunity_id = j.id and j.slug = 'bel-d5708a8ab8229e25'; -- 55% is not asked of SC/ST/PwBD
update opportunity_eligibility e set qualification_level = 'diploma', min_percentage = null from job j where e.opportunity_id = j.id and j.slug = 'bel-2328ca53be1966b3'; -- diploma holders can apply too; the marks needed differ by course
update opportunity_eligibility e set age_min = 18 from job j where e.opportunity_id = j.id and j.slug = 'tspsc-00d315fc19cb2371';
update opportunity_eligibility e set age_min = 18, age_max = 27, age_as_on_date = '2027-03-01' from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-703139b5445fcdc3';
update opportunity_eligibility e set qualification_level = 'iti', min_percentage = null, age_as_on_date = '2027-01-21' from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-cd57e612263791fa'; -- the 50% is for class 10
update opportunity_eligibility e set qualification_level = null, min_percentage = null from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-c799d562923be3aa'; -- classes 5, 8 and 10; 25% is the test cut-off
update opportunity_eligibility e set other_conditions = e.other_conditions || '{"All 7 posts are reserved: 5 for SC and 2 for ST"}'::text[] from job j where e.opportunity_id = j.id and j.slug = 'bel-e011a079746a4bca';

update opportunity_eligibility e set other_conditions = '{"Must be a permanent resident of the ward or gram sabha that has the vacancy"}',
    official_text = '1. विज्ञापित पदों हेतु केवल महिला अभ्यर्थी ही पात्र होगी। 2. आंगनबाड़ी सहायिका के पद हेतु न्यूनतम शैक्षिक योग्यता इण्टरमीडिएट या समकक्ष। 3. आवेदिका को रिक्त पद के वार्ड/ग्रामसभा का स्थायी निवासी होना अनिवार्य है (उक्त श्रेणी में पात्र अभ्यर्थी उपलब्ध न होने पर संबंधित न्याय पंचायत)। 4. आवेदिका की आयु 01.07.2026 को न्यूनतम 18 वर्ष एवं अधिकतम 35 वर्ष।'
  from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-5dc9bfa5cb4cda8c';

update opportunity_eligibility e set qualification_level = 'graduate', age_min = 21, age_max = 28, age_as_on_date = '2026-07-01', final_year_allowed = false,
    age_relaxations = '[{"category":"OBC","years":5,"gender":null,"condition":"UP residents"},{"category":"SC","years":5,"gender":null,"condition":"UP residents"},{"category":"ST","years":5,"gender":null,"condition":"UP residents"}]',
    other_conditions = '{"NIELIT/DOEACC O level in computers, or an equivalent","Hindi and English typing (Accounts: Hindi typing only); Hindi shorthand for Confidential","One Time Registration before applying"}',
    official_text = 'Sub-Inspector (Confidential) and ASI (Clerk): a degree from a recognised university. ASI (Accounts): a degree in Commerce or a postgraduate diploma in Accountancy. All posts: NIELIT/DOEACC O level in computers or an equivalent. Typing: Hindi 25 and English 30 words a minute (Accounts: Hindi 15). Confidential also needs Hindi shorthand at 80 words a minute. Age 21 to 28 on 1 July 2026. Men and women can apply. Candidates still to appear in the qualifying exam cannot apply. (Translated from the Hindi notice.)'
  from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-b36f7ec00b74b9dd';

update opportunity_eligibility e set qualification_level = 'post_graduate', qualification_streams = '{Chemistry,Physics,Mathematics,"Forensic Science"}',
    age_min = 21, age_max = 37, age_as_on_date = '2026-08-01',
    age_relaxations = '[{"category":"OBC","years":3,"gender":null,"condition":"BC and EBC of Bihar"},{"category":"GEN","years":3,"gender":"female","condition":null},{"category":"SC","years":5,"gender":null,"condition":"Bihar residents"},{"category":"ST","years":5,"gender":null,"condition":"Bihar residents"},{"category":"PWBD","years":10,"gender":null,"condition":null}]',
    official_text = 'किसी मान्यता प्राप्त विश्वविद्यालय से प्राप्त रसायन विज्ञान या भौतिकी विज्ञान या गणित या फोरेंसिक विज्ञान में स्नातकोत्तर डिग्री या समकक्ष। दिनांक 01.08.2026 को न्यूनतम 21 वर्ष तथा अधिकतम अनारक्षित (पुरुष)-37 वर्ष, पिछड़ा वर्ग/अत्यन्त पिछड़ा वर्ग एवं अनारक्षित महिला-40 वर्ष, अनुसूचित जाति/अनुसूचित जनजाति-42 वर्ष।'
  from job j where e.opportunity_id = j.id and j.slug = 'bpsc-e1d5b8496b588c17';

update opportunity_eligibility e set qualification_level = '12th',
    official_text = 'Intermediate (class 12) or equivalent. Age 18 to 28 on 1 July 2026: born between 2 July 1998 and 1 July 2008. Physical standards and physical efficiency test as given in the advert. Applicants need Uttarakhand domicile, employment exchange registration in Uttarakhand, or schooling in Uttarakhand. (Translated from the Hindi notice.)'
  from job j where e.opportunity_id = j.id and j.slug = 'sarkariresult-7e961463e4004f17';

update opportunity_eligibility e set qualification_level = 'iti', qualification_streams = '{Draftsman,Surveying,Cartography,"Civil Engineering"}', age_min = 18, age_max = 42, age_as_on_date = '2026-07-01',
    age_relaxations = '[{"category":"SC","years":5,"gender":null,"condition":"Uttarakhand residents"},{"category":"ST","years":5,"gender":null,"condition":"Uttarakhand residents"},{"category":"OBC","years":5,"gender":null,"condition":"Uttarakhand residents"},{"category":"PWBD","years":10,"gender":null,"condition":"Uttarakhand residents"}]',
    official_text = 'A certificate or diploma in draftsmanship or cartography, or a diploma in Civil Engineering; the exact list differs by post. Surveyor: a diploma of at least 2 years in Surveying or a diploma in Civil Engineering. BRIDCUL Draftsman also needs 2 years of experience. Age 18 to 42 on 1 July 2026; minimum 21 for Draftsman (Irrigation), Technical Manager and Draftsman (BRIDCUL). Applicants need Uttarakhand domicile, employment exchange registration in Uttarakhand, or schooling in Uttarakhand. (Translated from the Hindi notice.)'
  from job j where e.opportunity_id = j.id and j.slug = 'uksssc-a0476f35a4a127d3';

delete from opportunity_eligibility e using job j where e.opportunity_id = j.id and j.slug in ('bel-1e7d0ba5552d3df7', 'sarkariresult-6ec571b045e3fa0d');
insert into opportunity_eligibility (opportunity_id, age_min, age_max, age_as_on_date, age_relaxations, qualification_level, domicile_states, min_percentage, other_conditions, official_text)
select j.id, v.age_min, v.age_max, v.as_on, v.relax, v.level, v.states, v.pct, v.conditions, v.txt from job j join (values
  ('bel-1e7d0ba5552d3df7', null::smallint, 21::smallint, '2027-01-01'::date,
   '[{"category":"SC","years":5,"gender":null,"condition":null},{"category":"ST","years":5,"gender":null,"condition":null},{"category":"OBC","years":3,"gender":null,"condition":null},{"category":"PWBD","years":10,"gender":null,"condition":null}]'::jsonb,
   'iti', '{TN,PY}'::text[], null::numeric, '{"Register on apprenticeshipindia.gov.in and bring the NAPS enrolment number","No earlier NATS or NAPS apprenticeship"}'::text[],
   'Candidate must be from Tamil Nadu and Pondicherry. Candidates passed ITI are eligible to appear for walk-in selection. Upper age limit is 21 years as on 01.01.2027.'),
  ('sarkariresult-6ec571b045e3fa0d', 22::smallint, 35::smallint, '2026-11-30',
   '[{"category":"EXS","years":10,"gender":null,"condition":"Retired within the last 3 years"}]',
   'graduate', '{}', 55, '{"MSCIT or an equivalent computer certificate (not needed with a computer degree)","Typing: Marathi 30 and English 40 words a minute","Able to ride a two-wheeler, with a licence before joining","Knows Marathi, Hindi and English"}',
   'Degree from any recognized university (minimum 55% marks required). Minimum age 22 years and maximum age 35 years (calculated as on 30.11.2026). For Ex-Servicemen / On-duty Soldiers: degree with minimum 50% marks or the armed forces certificate, maximum age 45 years. All the vacancies are for General Category.')
) v (slug, age_min, age_max, as_on, relax, level, states, pct, conditions, txt) on v.slug = j.slug;
update opportunities o set field_status = o.field_status || '{"eligibility":"available"}' from job j where o.id = j.id and j.slug in ('bel-1e7d0ba5552d3df7', 'sarkariresult-6ec571b045e3fa0d');

-- Coast Guard: the two branches need different degrees, so one rule each. Disabled candidates can't apply.
update opportunity_eligibility e set post_id = p.id, qualification_level = 'graduate', qualification_streams = '{}', categories_allowed = '{GEN,EWS,OBC,SC,ST}',
    other_conditions = '{"Mathematics and Physics up to class 12"}'
  from job j join opportunity_posts p on p.opportunity_id = j.id and p.sort_order = 0
  where e.opportunity_id = j.id and j.slug = 'sarkariresult-f8222d3d1afcf1f7' and e.post_id is null;
insert into opportunity_eligibility (opportunity_id, post_id, age_min, age_max, age_as_on_date, age_relaxations, qualification_level, qualification_streams, gender, categories_allowed, official_text)
select j.id, p.id, e.age_min, e.age_max, e.age_as_on_date, e.age_relaxations, 'graduate',
  '{"Naval Architecture",Mechanical,Marine,Automotive,Mechatronics,"Industrial and Production",Metallurgy,Design,Aeronautical,Aerospace,Electrical,Electronics,Telecommunication,"Instrumentation and Control","Power Engineering","Power Electronics"}',
  e.gender, e.categories_allowed, e.official_text
from job j join opportunity_eligibility e on e.opportunity_id = j.id
join opportunity_posts p on p.opportunity_id = j.id and p.sort_order = 1
where j.slug = 'sarkariresult-f8222d3d1afcf1f7';

-- Dates.
delete from opportunity_dates d using job j where d.opportunity_id = j.id and (
  (j.slug = 'bel-ccf0fe0936dfcf02' and d.kind = 'admit_card')
  or (j.slug = 'sarkariresult-b36f7ec00b74b9dd' and d.kind = 'fee_last_date'));
insert into opportunity_dates (opportunity_id, kind, date, end_date, note)
select j.id, v.kind::date_kind, v.d, v.e, v.note from job j join (values
  ('iith-6015c78d8286d7b4', 'application_end', '2026-12-30'::date, null::date, 'Walk-in day: written test at 10:30, then interview'),
  ('bel-2328ca53be1966b3', 'application_end', '2027-01-12', null, 'Last walk-in day'),
  ('bel-1e7d0ba5552d3df7', 'notification_date', '2026-12-22', null, null),
  ('bel-1e7d0ba5552d3df7', 'application_end', '2027-01-12', null, 'Walk-in at 09:30 AM, BEL, Nandambakkam, Chennai'),
  ('isro-3a29eeb8b306623b', 'interview', '2027-01-06', '2027-01-08', 'Walk-in interviews, reporting time 08:30. The day depends on the post'),
  ('isro-3a29eeb8b306623b', 'application_end', '2027-01-08', null, 'Last walk-in day'),
  ('sarkariresult-6e69f14f751c4975', 'application_end', '2026-12-31', null, null),
  ('sarkariresult-703139b5445fcdc3', 'application_end', '2027-01-06', null, null),
  ('sarkariresult-6ec571b045e3fa0d', 'application_start', '2026-12-12', null, null),
  ('sarkariresult-6ec571b045e3fa0d', 'application_end', '2026-12-31', null, 'Also the last date to pay the fee'),
  ('sarkariresult-5dc9bfa5cb4cda8c', 'application_start', '2026-12-10', null, null),
  ('sarkariresult-b36f7ec00b74b9dd', 'fee_last_date', '2027-01-17', null, null),
  ('sarkariresult-b36f7ec00b74b9dd', 'other', '2027-01-20', null, 'Last date to adjust a fee already paid')
) v (slug, kind, d, e, note) on v.slug = j.slug;
-- These were marked "CHECK" by the scraper and are now checked. Dates the notice itself calls tentative stay tentative.
update opportunity_dates d set
  is_tentative = d.kind = 'exam_date' or j.slug = 'sarkariresult-9fbd225ce325258c',
  note = case when j.slug = 'tspsc-00d315fc19cb2371' then 'April 2027, exact day to be announced' end
from job j where d.opportunity_id = j.id and d.note like 'CHECK:%' and j.slug in
  ('tspsc-00d315fc19cb2371', 'uksssc-a0476f35a4a127d3', 'sarkariresult-9fbd225ce325258c', 'sarkariresult-c799d562923be3aa');

-- Stop here, changing nothing, if any of these still can't go live.
do $$
begin
  if exists (select 1 from job j join opportunities o on o.id = j.id join organizations g on g.id = o.organization_id
             where g.slug = 'set-in-review' or o.source_url is null
                or (o.notification_pdf_url is null and o.official_page_url is null)
                or (o.application_end is null and o.field_status->>'dates' <> 'not_in_source')
                or o.application_end < (now() at time zone 'Asia/Kolkata')::date)
     or exists (select 1 from job j join opportunity_dates d on d.opportunity_id = j.id where d.note like 'CHECK:%')
  then raise exception 'A job on the list is not ready to publish';
  end if;
end $$;

-- Publish, the same way the admin panel does.
update opportunities o set status = 'published', published_at = now(), last_verified_at = now(), closed_at = null
from job j where o.id = j.id;

insert into opportunity_versions (opportunity_id, version_no, status, snapshot, change_note, reviewed_at)
select o.id, greatest(o.version, coalesce((select max(v.version_no) from opportunity_versions v where v.opportunity_id = o.id), 0)) + 1, 'approved',
  to_jsonb(o) || jsonb_build_object(
    'opportunity_posts', coalesce((select jsonb_agg(to_jsonb(p) order by p.sort_order) from opportunity_posts p where p.opportunity_id = o.id), '[]'),
    'opportunity_eligibility', coalesce((select jsonb_agg(to_jsonb(e)) from opportunity_eligibility e where e.opportunity_id = o.id), '[]'),
    'opportunity_dates', coalesce((select jsonb_agg(to_jsonb(d) order by d.date) from opportunity_dates d where d.opportunity_id = o.id), '[]')),
  'Published', now()
from opportunities o join job j on j.id = o.id;

update opportunities o set version = (select max(v.version_no) from opportunity_versions v where v.opportunity_id = o.id)
from job j where o.id = j.id;

insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.publish', 'opportunity', o.id, jsonb_build_object('source', 'sql 2026-12-26 publish', 'from', 'draft', 'version', o.version)
from opportunities o join job j on j.id = o.id;

commit;

-- Check: expect published = 30, still_unset = 0.
select count(*) filter (where o.status = 'published') as published,
       count(*) filter (where g.slug = 'set-in-review') as still_unset
from audit_logs a join opportunities o on o.id = a.target_id join organizations g on g.id = o.organization_id
where a.details->>'source' = 'sql 2026-12-26 publish';

-- Undo (puts them back in the review queue; the corrected details stay):
--   update opportunities o set status = 'draft', published_at = null from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 publish' and o.status = 'published';
