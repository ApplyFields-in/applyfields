-- Seed 9 Medical & Healthcare careers, 9 roadmaps, 76 roadmap steps, and 22 referenced healthcare skills.
-- Attaches cleanly to the existing medicine-healthcare category (Medicine & Healthcare).
-- Safe to re-run (idempotent upsert/update without deleting user progress).

begin;

-- 1. Ensure Medical & Healthcare roadmap skills exist in public.skills
insert into skills (slug, name, kind, description) values
  ('anatomy-physiology', 'Anatomy Physiology', 'domain'::skill_kind, 'Understand body structures, normal function, and the clinical relevance of foundational sciences.'),
  ('clinical-examination', 'Clinical Examination', 'domain'::skill_kind, 'Practice supervised history-taking, examination, communication, and clinical documentation.'),
  ('dental-anatomy-materials', 'Dental Anatomy Materials', 'domain'::skill_kind, 'Study tooth morphology, oral structures, and properties and safe handling of dental materials.'),
  ('preventive-restorative-dentistry', 'Preventive Restorative Dentistry', 'domain'::skill_kind, 'Practice oral examination, prevention, basic restorative techniques, and patient counselling under supervision.'),
  ('pharmacology-pharmaceutics', 'Pharmacology Pharmaceutics', 'domain'::skill_kind, 'Understand drug actions, dosage forms, routes, and safe medicine handling.'),
  ('pharmacy-calculations-dispensing', 'Pharmacy Calculations Dispensing', 'domain'::skill_kind, 'Learn dose calculations, prescription checks, labels, and patient counselling fundamentals.'),
  ('pharma-quality-regulations', 'Pharma Quality Regulations', 'domain'::skill_kind, 'Study GMP, quality control, documentation, and Indian drug regulatory basics.'),
  ('nursing-fundamentals-assessment', 'Nursing Fundamentals Assessment', 'domain'::skill_kind, 'Practice vital signs, patient observation, care planning, and safe documentation.'),
  ('infection-control-medication-safety', 'Infection Control Medication Safety', 'domain'::skill_kind, 'Apply hand hygiene, standard precautions, medication checks, and patient-safety principles.'),
  ('anatomy-biomechanics-kinesiology', 'Anatomy Biomechanics Kinesiology', 'domain'::skill_kind, 'Understand movement, joints, muscles, posture, and functional mechanics.'),
  ('physiotherapy-assessment-exercise-therapy', 'Physiotherapy Assessment Exercise Therapy', 'domain'::skill_kind, 'Develop supervised assessment, goal-setting, therapeutic exercise, and rehabilitation skills.'),
  ('veterinary-anatomy-physiology', 'Veterinary Anatomy Physiology', 'domain'::skill_kind, 'Build foundational knowledge of animal systems, species differences, and normal function.'),
  ('veterinary-clinical-skills', 'Veterinary Clinical Skills', 'domain'::skill_kind, 'Practice safe restraint, clinical examination, diagnosis, preventive care, and treatment planning under supervision.'),
  ('clinical-biochemistry-hematology', 'Clinical Biochemistry Hematology', 'domain'::skill_kind, 'Understand common tests, sample types, reference concepts, and laboratory methods.'),
  ('medical-microbiology-biosafety', 'Medical Microbiology Biosafety', 'domain'::skill_kind, 'Learn aseptic technique, specimen processing, infection prevention, and safe waste handling.'),
  ('laboratory-instrumentation-quality-control', 'Laboratory Instrumentation Quality Control', 'technical'::skill_kind, 'Operate laboratory equipment under supervision and perform calibration and internal quality checks.'),
  ('epidemiology-biostatistics', 'Epidemiology Biostatistics', 'domain'::skill_kind, 'Understand incidence, prevalence, study designs, sampling, and basic statistical interpretation.'),
  ('public-health-data-analysis', 'Public Health Data Analysis', 'technical'::skill_kind, 'Use spreadsheets and a statistical tool such as R, Python, or SPSS to clean and analyze public-health data.'),
  ('public-health-programme-monitoring', 'Public Health Programme Monitoring', 'domain'::skill_kind, 'Build logic models, indicators, survey tools, and monitoring and evaluation plans.'),
  ('medical-electronics-instrumentation', 'Medical Electronics Instrumentation', 'technical'::skill_kind, 'Understand sensors, circuits, measurement systems, and medical equipment principles.'),
  ('biomedical-signal-imaging', 'Biomedical Signal Imaging', 'technical'::skill_kind, 'Study ECG/EEG signal concepts, filtering, image fundamentals, and physiological measurements.'),
  ('medical-device-testing-quality', 'Medical Device Testing Quality', 'technical'::skill_kind, 'Learn verification, validation, risk management, and introductory medical-device standards and documentation.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 2. Ensure canonical Medicine & Healthcare category exists
insert into career_categories (slug, name, description, icon, sort_order) values
  ('medicine-healthcare', 'Medicine & Healthcare', 'MBBS, Dentistry, Pharmacy, Nursing, Physiotherapy, Veterinary Science, Medical Lab Technology, Public Health, and Biomedical Engineering careers in India.', 'Stethoscope', 4)
on conflict (slug) do nothing;

-- Career & Roadmap: Medical Doctor (MBBS) (medical-doctor-mbbs)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'medical-doctor-mbbs',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Medical Doctor (MBBS)',
  'An MBBS doctor diagnoses, treats, and helps prevent illness through clinical assessment, investigations, and medical management. In India, doctors work in government and private hospitals, clinics, medical colleges, community health services, and pursue postgraduate specialization.',
  'Doctors take patient histories, examine patients, order and interpret investigations, prescribe treatment, document care, and coordinate with other health professionals. Internship and early-career duties involve supervised clinical rotations and emergency or ward work; government service may include postings in district hospitals, PHCs, CHCs, and public health programmes.',
  'Class 12 with Physics, Chemistry, Biology/Biotechnology and English, qualifying NEET-UG, and completing an NMC-recognized MBBS programme including compulsory rotating internship and applicable registration requirements.',
  'Internship stipend varies by state/institution · Entry Medical Officer: roughly ₹6–12 LPA in many salaried settings · Experienced / specialist doctors: ₹12–30+ LPA; private practice and specialty earnings vary widely.',
  'Demand across public and private healthcare in all states; opportunities in hospitals, primary care, emergency medicine, medical education, and postgraduate specialties. Government pay depends on state/central recruitment rules and allowances.',
  ARRAY['Human Anatomy', 'Physiology', 'Biochemistry', 'Pathology', 'Pharmacology', 'Clinical Medicine', 'Surgery', 'Community Medicine']::text[],
  ARRAY['Clinical History & Examination', 'Medical Ethics', 'Patient Communication', 'Clinical Reasoning', 'Emergency Basics']::text[],
  ARRAY['Meaningful patient-care work', 'Broad specialization options', 'Opportunities in public service and research']::text[],
  ARRAY['Long and demanding training', 'High responsibility and emotional load', 'Shift duties and competitive postgraduate entrance']::text[],
  '[{"step":1,"title":"Complete Class 11–12 PCB","description":"Study Physics, Chemistry, Biology and English; build a strong foundation for medical entrance preparation.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NEET / NTA information","provider_or_author":"National Testing Agency","url":"https://neet.nta.nic.in","description":"Official NEET-UG notices and candidate information.","is_free":true},{"type":"platform","title":"National Medical Commission","provider_or_author":"NMC","url":"https://www.nmc.org.in","description":"Medical education and regulatory information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"NEET-UG","url":"https://neet.nta.nic.in"},{"type":"exam","title":"NEET-PG / current postgraduate admission route","url":"https://www.nmc.org.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'medical-doctor-mbbs',
  (select id from careers where slug = 'medical-doctor-mbbs' limit 1),
  'Medical Doctor (MBBS) Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  '5.5 Years minimum including internship, before postgraduate specialization',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 11–12 PCB',
  description = 'Study Physics, Chemistry, Biology and English; build a strong foundation for medical entrance preparation.',
  skill_id = null,
  resources = '[{"title":"NEET / NTA information","url":"https://neet.nta.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12 PCB', 'Study Physics, Chemistry, Biology and English; build a strong foundation for medical entrance preparation.', null, '[{"title":"NEET / NTA information","url":"https://neet.nta.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Qualify NEET-UG',
  description = 'Meet the current NEET-UG eligibility and qualifying requirements and participate in counselling.',
  skill_id = null,
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1 Year preparation (typical)',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Qualify NEET-UG', 'Meet the current NEET-UG eligibility and qualifying requirements and participate in counselling.', null, '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, '1 Year preparation (typical)', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Join an NMC-recognized MBBS programme',
  description = 'Secure a seat through applicable counselling and complete the prescribed academic curriculum.',
  skill_id = null,
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '4.5 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Join an NMC-recognized MBBS programme', 'Secure a seat through applicable counselling and complete the prescribed academic curriculum.', null, '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, '4.5 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Anatomy and Physiology',
  description = 'Understand body structures, normal function, and the clinical relevance of foundational sciences.',
  skill_id = (select id from skills where slug = 'anatomy-physiology' limit 1),
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Anatomy and Physiology', 'Understand body structures, normal function, and the clinical relevance of foundational sciences.', (select id from skills where slug = 'anatomy-physiology' limit 1), '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Clinical Examination Skills',
  description = 'Practice supervised history-taking, examination, communication, and clinical documentation.',
  skill_id = (select id from skills where slug = 'clinical-examination' limit 1),
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Clinical years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Develop Clinical Examination Skills', 'Practice supervised history-taking, examination, communication, and clinical documentation.', (select id from skills where slug = 'clinical-examination' limit 1), '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, 'Clinical years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Compulsory Rotating Internship',
  description = 'Complete required rotations under supervision and follow current university and NMC rules.',
  skill_id = null,
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1 Year',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Compulsory Rotating Internship', 'Complete required rotations under supervision and follow current university and NMC rules.', null, '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, '1 Year', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Obtain applicable medical registration',
  description = 'Apply for registration with the relevant State Medical Council / National Medical Commission system as applicable.',
  skill_id = null,
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After internship',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Obtain applicable medical registration', 'Apply for registration with the relevant State Medical Council / National Medical Commission system as applicable.', null, '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, 'After internship', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Start as Medical Officer or pursue PG training',
  description = 'Apply to eligible hospitals or government recruitment, or prepare for NEET-PG / applicable postgraduate admission routes.',
  skill_id = null,
  resources = '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Start as Medical Officer or pursue PG training', 'Apply to eligible hospitals or government recruitment, or prepare for NEET-PG / applicable postgraduate admission routes.', null, '[{"title":"National Medical Commission","url":"https://www.nmc.org.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-doctor-mbbs' limit 1) and sort_order = 8);

-- Career & Roadmap: Dentist (BDS) (dentist-bds)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'dentist-bds',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Dentist (BDS)',
  'Dentists prevent, diagnose, and treat conditions affecting teeth, gums, jaws, and oral health. In India, BDS graduates work in dental hospitals, clinics, public health services, teaching, and may pursue MDS specialization.',
  'Dentists examine oral health, perform preventive and restorative procedures, manage dental pain and infections, interpret dental imaging, educate patients, and maintain clinical records. Work may include scaling, fillings, extractions, prosthodontic procedures, community oral-health programmes, or running a clinic after meeting registration and practice requirements.',
  'Class 12 with PCB and English, NEET-UG qualification and counselling, an approved BDS programme, compulsory internship, and registration with the appropriate State Dental Council under applicable rules.',
  'Internship stipend varies · Entry dentist: approximately ₹3–7 LPA in salaried roles · Experienced dentist / specialist: ₹7–20+ LPA; clinic ownership and patient volume strongly affect income.',
  'Dental clinics and hospitals across Indian cities and towns; opportunities in public dental services, private practice, oral-health programmes, and MDS specialties.',
  ARRAY['Dental Anatomy', 'Oral Histology', 'Dental Materials', 'Oral Pathology', 'Periodontics', 'Conservative Dentistry', 'Oral Surgery', 'Prosthodontics']::text[],
  ARRAY['Oral Examination', 'Dental Procedures', 'Infection Control', 'Patient Education', 'Dental Imaging Basics']::text[],
  ARRAY['Clinical career with private-practice potential', 'Specialization through MDS', 'Visible impact on oral health and quality of life']::text[],
  ARRAY['Clinical procedures require precision', 'Establishing a private practice can require investment', 'Income varies by location and patient base']::text[],
  '[{"step":1,"title":"Complete Class 11–12 PCB","description":"Study Physics, Chemistry, Biology and English and meet current eligibility criteria.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NEET-UG Official","provider_or_author":"NTA","url":"https://neet.nta.nic.in","description":"Official entrance examination information.","is_free":true},{"type":"platform","title":"Dental Council of India","provider_or_author":"DCI","url":"https://dciindia.gov.in","description":"Dental education and regulatory information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"NEET-UG","url":"https://neet.nta.nic.in"},{"type":"exam","title":"NEET-MDS","url":"https://dciindia.gov.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'dentist-bds',
  (select id from careers where slug = 'dentist-bds' limit 1),
  'Dentist (BDS) Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  '5 Years including internship, before MDS',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 11–12 PCB',
  description = 'Study Physics, Chemistry, Biology and English and meet current eligibility criteria.',
  skill_id = null,
  resources = '[{"title":"NEET-UG Official","url":"https://neet.nta.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12 PCB', 'Study Physics, Chemistry, Biology and English and meet current eligibility criteria.', null, '[{"title":"NEET-UG Official","url":"https://neet.nta.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Qualify NEET-UG',
  description = 'Take NEET-UG and participate in BDS counselling according to applicable rules.',
  skill_id = null,
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1 Year preparation (typical)',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Qualify NEET-UG', 'Take NEET-UG and participate in BDS counselling according to applicable rules.', null, '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, '1 Year preparation (typical)', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Enroll in a recognized BDS course',
  description = 'Complete the approved dental curriculum and clinical learning requirements.',
  skill_id = null,
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Enroll in a recognized BDS course', 'Complete the approved dental curriculum and clinical learning requirements.', null, '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, '4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Dental Anatomy and Materials',
  description = 'Study tooth morphology, oral structures, and properties and safe handling of dental materials.',
  skill_id = (select id from skills where slug = 'dental-anatomy-materials' limit 1),
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Dental Anatomy and Materials', 'Study tooth morphology, oral structures, and properties and safe handling of dental materials.', (select id from skills where slug = 'dental-anatomy-materials' limit 1), '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Build Preventive and Restorative Dental Skills',
  description = 'Practice oral examination, prevention, basic restorative techniques, and patient counselling under supervision.',
  skill_id = (select id from skills where slug = 'preventive-restorative-dentistry' limit 1),
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Clinical years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Build Preventive and Restorative Dental Skills', 'Practice oral examination, prevention, basic restorative techniques, and patient counselling under supervision.', (select id from skills where slug = 'preventive-restorative-dentistry' limit 1), '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, 'Clinical years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Required Dental Internship',
  description = 'Complete the compulsory rotating internship prescribed for the BDS programme.',
  skill_id = null,
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1 Year',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Required Dental Internship', 'Complete the compulsory rotating internship prescribed for the BDS programme.', null, '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, '1 Year', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Complete Dental Registration',
  description = 'Register with the appropriate State Dental Council and comply with applicable professional rules.',
  skill_id = null,
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After internship',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Complete Dental Registration', 'Register with the appropriate State Dental Council and comply with applicable professional rules.', null, '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, 'After internship', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Begin Practice or Pursue MDS',
  description = 'Apply for dentist roles, public recruitment, or prepare for NEET-MDS / current postgraduate admission.',
  skill_id = null,
  resources = '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'dentist-bds' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Begin Practice or Pursue MDS', 'Apply for dentist roles, public recruitment, or prepare for NEET-MDS / current postgraduate admission.', null, '[{"title":"Dental Council of India","url":"https://dciindia.gov.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'dentist-bds' limit 1) and sort_order = 8);

-- Career & Roadmap: Pharmacist (B.Pharm / D.Pharm) (pharmacist-bpharm-dpharm)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'pharmacist-bpharm-dpharm',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Pharmacist (B.Pharm / D.Pharm)',
  'Pharmacists support safe and effective medicine use by dispensing medicines, checking prescriptions, and advising patients on medication handling. In India, they work in community pharmacies, hospitals, pharmaceutical companies, manufacturing, quality, regulatory affairs, and clinical research.',
  'Depending on qualification and role, pharmacists verify prescriptions, dispense medicines, counsel patients, maintain inventory and cold-chain records, support hospital medication systems, or work in drug manufacturing and quality assurance. Registration requirements and permitted practice depend on the Pharmacy Act and applicable State Pharmacy Council rules.',
  'D.Pharm or B.Pharm from a PCI-approved institution, with the required practical training and registration with the State Pharmacy Council for pharmacist practice; confirm current PCI and state requirements.',
  'Entry pharmacy roles: approximately ₹2.5–5 LPA · Mid (3–6 yrs): ₹5–10 LPA · Specialized industry / regulatory roles: ₹10–20+ LPA; role and employer vary.',
  'Opportunities in retail and hospital pharmacies, pharma manufacturing, clinical research, distribution, and regulatory operations across major pharma clusters and healthcare centers.',
  ARRAY['Pharmaceutics', 'Pharmaceutical Chemistry', 'Pharmacology', 'Pharmacognosy', 'Pharmacy Practice', 'Quality Assurance', 'Drug Regulations']::text[],
  ARRAY['Prescription Interpretation', 'Medication Safety', 'Pharmaceutical Calculations', 'Inventory Management', 'GMP / Quality Basics']::text[],
  ARRAY['Multiple healthcare and industry career routes', 'Accessible diploma and degree pathways', 'Opportunities in pharma manufacturing and research']::text[],
  ARRAY['Retail roles may involve long standing hours', 'Regulatory compliance is strict', 'Entry salaries vary considerably by sector']::text[],
  '[{"step":1,"title":"Complete Class 12 with Science","description":"Choose Physics, Chemistry and Biology or Mathematics as permitted by the course and current admission rules.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"Pharmacy Council of India","provider_or_author":"PCI","url":"https://pci.nic.in","description":"Approval, education, and pharmacy regulatory information.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Government of India","url":"https://www.ncs.gov.in","description":"Career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"certification","title":"State Pharmacy Council registration information","url":"https://pci.nic.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'pharmacist-bpharm-dpharm',
  (select id from careers where slug = 'pharmacist-bpharm-dpharm' limit 1),
  'Pharmacist (B.Pharm / D.Pharm) Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  '2–4 Years depending on D.Pharm or B.Pharm route',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 12 with Science',
  description = 'Choose Physics, Chemistry and Biology or Mathematics as permitted by the course and current admission rules.',
  skill_id = null,
  resources = '[{"title":"Pharmacy Council of India","url":"https://pci.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 12 with Science', 'Choose Physics, Chemistry and Biology or Mathematics as permitted by the course and current admission rules.', null, '[{"title":"Pharmacy Council of India","url":"https://pci.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Choose PCI-approved D.Pharm or B.Pharm',
  description = 'Verify institution approval and current admission eligibility before enrolling.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Choose PCI-approved D.Pharm or B.Pharm', 'Verify institution approval and current admission eligibility before enrolling.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Pharmacology and Pharmaceutics',
  description = 'Understand drug actions, dosage forms, routes, and safe medicine handling.',
  skill_id = (select id from skills where slug = 'pharmacology-pharmaceutics' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Learn Pharmacology and Pharmaceutics', 'Understand drug actions, dosage forms, routes, and safe medicine handling.', (select id from skills where slug = 'pharmacology-pharmaceutics' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Pharmacy Calculations and Dispensing',
  description = 'Learn dose calculations, prescription checks, labels, and patient counselling fundamentals.',
  skill_id = (select id from skills where slug = 'pharmacy-calculations-dispensing' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Practice Pharmacy Calculations and Dispensing', 'Learn dose calculations, prescription checks, labels, and patient counselling fundamentals.', (select id from skills where slug = 'pharmacy-calculations-dispensing' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Understand Quality and Drug Regulations',
  description = 'Study GMP, quality control, documentation, and Indian drug regulatory basics.',
  skill_id = (select id from skills where slug = 'pharma-quality-regulations' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Understand Quality and Drug Regulations', 'Study GMP, quality control, documentation, and Indian drug regulatory basics.', (select id from skills where slug = 'pharma-quality-regulations' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '3–6 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Prescribed Practical Training',
  description = 'Complete course-specific practical training or internship requirements.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Prescribed Practical Training', 'Complete course-specific practical training or internship requirements.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Apply for State Pharmacy Registration',
  description = 'Meet the applicable State Pharmacy Council registration requirements before practicing as a registered pharmacist.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After qualification',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Apply for State Pharmacy Registration', 'Meet the applicable State Pharmacy Council registration requirements before practicing as a registered pharmacist.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, 'After qualification', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Enter Pharmacy or Pharmaceutical Industry',
  description = 'Apply to community/hospital pharmacy, production, QA/QC, regulatory, or clinical research roles.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Enter Pharmacy or Pharmaceutical Industry', 'Apply to community/hospital pharmacy, production, QA/QC, regulatory, or clinical research roles.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'pharmacist-bpharm-dpharm' limit 1) and sort_order = 8);

-- Career & Roadmap: Nursing Officer (nursing-officer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'nursing-officer',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Nursing Officer',
  'Nursing Officers provide continuous patient care, monitor clinical conditions, administer prescribed treatments, and coordinate with medical teams. In India, they work in government and private hospitals, community health settings, specialty units, and public recruitment services.',
  'Nursing duties include assessing patients, recording vital signs, administering medicines as authorized, assisting procedures, maintaining infection-control standards, educating families, and documenting care. Government posts may be recruited by central institutions such as AIIMS or by state health departments, with eligibility and pay determined by each notification.',
  'B.Sc Nursing, Post Basic B.Sc Nursing, or GNM from a recognized institution as applicable; complete required clinical training and register with the State Nursing Council / Indian Nursing Council framework. Recruitment exams and eligibility vary by vacancy.',
  'Private entry roles: approximately ₹2.5–5 LPA · Government Nursing Officer pay often follows the recruitment notice, commonly Level 7 of 7th CPC (₹44,900 basic starting pay) for certain central posts plus allowances; state scales differ.',
  'Consistent healthcare staffing needs across government hospitals, medical colleges, private hospitals, specialty care, and community health services throughout India.',
  ARRAY['Anatomy & Physiology', 'Fundamentals of Nursing', 'Medical-Surgical Nursing', 'Community Health Nursing', 'Maternal & Child Health', 'Mental Health Nursing']::text[],
  ARRAY['Patient Assessment', 'Medication Administration Safety', 'Infection Prevention', 'Clinical Documentation', 'Communication & Compassionate Care']::text[],
  ARRAY['Strong demand in healthcare delivery', 'Multiple specialty and international pathways', 'Direct contribution to patient recovery']::text[],
  ARRAY['Shift work and physical demands', 'Emotionally challenging patient situations', 'High responsibility and strict protocols']::text[],
  '[{"step":1,"title":"Complete Class 12 with required subjects","description":"Meet the chosen nursing course''s current eligibility, including PCB and English where required.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"Indian Nursing Council","provider_or_author":"INC","url":"https://indiannursingcouncil.org","description":"Nursing education and regulatory information.","is_free":true},{"type":"platform","title":"AIIMS Exams","provider_or_author":"AIIMS","url":"https://www.aiimsexams.ac.in","description":"Official recruitment and examination notices when published.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"AIIMS / ESIC / State Nursing Officer recruitment (notification-specific)","url":"https://www.aiimsexams.ac.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'nursing-officer',
  (select id from careers where slug = 'nursing-officer' limit 1),
  'Nursing Officer Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  '3–4 Years degree route plus registration and recruitment preparation',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 12 with required subjects',
  description = 'Meet the chosen nursing course''s current eligibility, including PCB and English where required.',
  skill_id = null,
  resources = '[{"title":"Indian Nursing Council","url":"https://indiannursingcouncil.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 12 with required subjects', 'Meet the chosen nursing course''s current eligibility, including PCB and English where required.', null, '[{"title":"Indian Nursing Council","url":"https://indiannursingcouncil.org","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Check Nursing Admission and Entrance Rules',
  description = 'Review state, university, or institution-level admission processes and any required entrance examination.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Admission cycle',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Check Nursing Admission and Entrance Rules', 'Review state, university, or institution-level admission processes and any required entrance examination.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, 'Admission cycle', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Enroll in Recognized Nursing Programme',
  description = 'Complete B.Sc Nursing or another eligible nursing qualification at a recognized institution.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Enroll in Recognized Nursing Programme', 'Complete B.Sc Nursing or another eligible nursing qualification at a recognized institution.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Nursing Fundamentals and Patient Assessment',
  description = 'Practice vital signs, patient observation, care planning, and safe documentation.',
  skill_id = (select id from skills where slug = 'nursing-fundamentals-assessment' limit 1),
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1 Year',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Nursing Fundamentals and Patient Assessment', 'Practice vital signs, patient observation, care planning, and safe documentation.', (select id from skills where slug = 'nursing-fundamentals-assessment' limit 1), '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, '1 Year', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Infection Control and Medication Safety',
  description = 'Apply hand hygiene, standard precautions, medication checks, and patient-safety principles.',
  skill_id = (select id from skills where slug = 'infection-control-medication-safety' limit 1),
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Throughout course',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Develop Infection Control and Medication Safety', 'Apply hand hygiene, standard precautions, medication checks, and patient-safety principles.', (select id from skills where slug = 'infection-control-medication-safety' limit 1), '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, 'Throughout course', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Clinical Rotations',
  description = 'Complete required supervised clinical postings and practical training.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Clinical Rotations', 'Complete required supervised clinical postings and practical training.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Obtain Nursing Council Registration',
  description = 'Complete registration with the relevant State Nursing Council under applicable rules.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After qualification',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Obtain Nursing Council Registration', 'Complete registration with the relevant State Nursing Council under applicable rules.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, 'After qualification', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'exam'::roadmap_step_kind,
  title = 'Apply for Nursing Officer Recruitment',
  description = 'Prepare nursing subject knowledge and aptitude for AIIMS, ESIC, state, or hospital recruitment examinations as notified.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'early_career', 8, 'exam'::roadmap_step_kind, 'Apply for Nursing Officer Recruitment', 'Prepare nursing subject knowledge and aptitude for AIIMS, ESIC, state, or hospital recruitment examinations as notified.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Join a Hospital or Public Health Facility',
  description = 'Start in an eligible staff nurse / nursing officer position and pursue specialty experience.',
  skill_id = null,
  resources = '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Recruitment cycle',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'nursing-officer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Join a Hospital or Public Health Facility', 'Start in an eligible staff nurse / nursing officer position and pursue specialty experience.', null, '[{"title":"AIIMS Exams","url":"https://www.aiimsexams.ac.in","type":"platform"}]'::jsonb, 'Recruitment cycle', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'nursing-officer' limit 1) and sort_order = 9);

-- Career & Roadmap: Physiotherapist (physiotherapist)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'physiotherapist',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Physiotherapist',
  'Physiotherapists assess movement and function and help people recover mobility, strength, and independence after injury, illness, or surgery. In India, they work in hospitals, rehabilitation centers, sports settings, clinics, community care, and private practice.',
  'Physiotherapists evaluate posture, range of motion, strength, balance, and functional limitations; design exercise and rehabilitation plans; provide appropriate therapeutic interventions; and track progress. Specializations include musculoskeletal, neurological, cardiopulmonary, pediatric, geriatric, and sports rehabilitation.',
  'A recognized Bachelor of Physiotherapy (BPT) programme with prescribed clinical training; postgraduate study such as MPT is optional for specialization. Verify current university, state registration, and professional practice requirements.',
  'Entry: approximately ₹2.5–5 LPA · Mid (3–6 yrs): ₹5–10 LPA · Experienced specialist / clinic owner: ₹10–20+ LPA, depending on practice and patient base.',
  'Growing rehabilitation needs in hospitals, sports and fitness, elderly care, post-operative recovery, and disability services in cities and regional centers.',
  ARRAY['Human Anatomy', 'Physiology', 'Biomechanics', 'Exercise Therapy', 'Electrotherapy', 'Orthopedics', 'Neurology', 'Rehabilitation']::text[],
  ARRAY['Functional Assessment', 'Exercise Prescription', 'Rehabilitation Planning', 'Patient Motivation', 'Clinical Documentation']::text[],
  ARRAY['Patient-centered and movement-focused work', 'Specialization and independent practice options', 'Can work across sports, hospitals, and rehabilitation']::text[],
  ARRAY['Physical effort and close patient interaction', 'Income can be modest at entry', 'Building a private patient base takes time']::text[],
  '[{"step":1,"title":"Complete Class 11–12 with Science","description":"Study PCB and check BPT eligibility for institutions and states of interest.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"National Institute of Health and Family Welfare","provider_or_author":"NIHFW","url":"https://nihfw.org","description":"Public health and health-system learning resources.","is_free":true},{"type":"platform","title":"SWAYAM","provider_or_author":"Government of India","url":"https://swayam.gov.in","description":"Supplementary health and rehabilitation-related courses where available.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"MPT postgraduate specialization (institution-specific)","url":"https://www.ugc.gov.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'physiotherapist',
  (select id from careers where slug = 'physiotherapist' limit 1),
  'Physiotherapist Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  'Approximately 4–4.5 Years for BPT including clinical training',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 11–12 with Science',
  description = 'Study PCB and check BPT eligibility for institutions and states of interest.',
  skill_id = null,
  resources = '[{"title":"National Institute of Health and Family Welfare","url":"https://nihfw.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12 with Science', 'Study PCB and check BPT eligibility for institutions and states of interest.', null, '[{"title":"National Institute of Health and Family Welfare","url":"https://nihfw.org","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Meet BPT Admission Requirements',
  description = 'Take required entrance tests or follow merit-based admission as specified by the institution.',
  skill_id = null,
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Admission cycle',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Meet BPT Admission Requirements', 'Take required entrance tests or follow merit-based admission as specified by the institution.', null, '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Admission cycle', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Recognized BPT Programme',
  description = 'Study foundational and clinical subjects and complete required clinical internship.',
  skill_id = null,
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Typically 4–4.5 Years including internship',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Recognized BPT Programme', 'Study foundational and clinical subjects and complete required clinical internship.', null, '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Typically 4–4.5 Years including internship', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Anatomy, Biomechanics, and Kinesiology',
  description = 'Understand movement, joints, muscles, posture, and functional mechanics.',
  skill_id = (select id from skills where slug = 'anatomy-biomechanics-kinesiology' limit 1),
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Anatomy, Biomechanics, and Kinesiology', 'Understand movement, joints, muscles, posture, and functional mechanics.', (select id from skills where slug = 'anatomy-biomechanics-kinesiology' limit 1), '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Assessment and Exercise Therapy',
  description = 'Develop supervised assessment, goal-setting, therapeutic exercise, and rehabilitation skills.',
  skill_id = (select id from skills where slug = 'physiotherapy-assessment-exercise-therapy' limit 1),
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Clinical years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Assessment and Exercise Therapy', 'Develop supervised assessment, goal-setting, therapeutic exercise, and rehabilitation skills.', (select id from skills where slug = 'physiotherapy-assessment-exercise-therapy' limit 1), '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Clinical years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Clinical Internship',
  description = 'Rotate through relevant clinical settings and document supervised patient care.',
  skill_id = null,
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Clinical Internship', 'Rotate through relevant clinical settings and document supervised patient care.', null, '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Verify Registration and Practice Requirements',
  description = 'Check the applicable state and professional regulatory requirements before independent practice.',
  skill_id = null,
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After qualification',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Verify Registration and Practice Requirements', 'Check the applicable state and professional regulatory requirements before independent practice.', null, '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'After qualification', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Start in Rehabilitation or Clinical Practice',
  description = 'Apply to hospitals, clinics, sports facilities, or rehabilitation centers; consider MPT for specialization.',
  skill_id = null,
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'physiotherapist' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Start in Rehabilitation or Clinical Practice', 'Apply to hospitals, clinics, sports facilities, or rehabilitation centers; consider MPT for specialization.', null, '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'physiotherapist' limit 1) and sort_order = 8);

-- Career & Roadmap: Veterinary Doctor (veterinary-doctor)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'veterinary-doctor',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Veterinary Doctor',
  'Veterinary doctors diagnose, treat, and prevent diseases in animals and support animal welfare, livestock productivity, and public health. In India, they work in veterinary hospitals, state animal-husbandry departments, farms, laboratories, wildlife services, and private clinics.',
  'Veterinarians examine animals, perform clinical procedures, prescribe treatment, advise on vaccination and nutrition, investigate outbreaks, and support breeding or herd-health programmes. Government veterinary officers may serve in field clinics and livestock departments; other roles include companion-animal practice, food safety, research, and animal-health industry work.',
  'Class 12 with Physics, Chemistry, Biology and English, admission through the applicable veterinary counselling/entrance route, and a recognized B.V.Sc. & A.H. degree with required internship and registration under the Veterinary Council of India / State Veterinary Council framework.',
  'Entry private / clinic roles: approximately ₹3–7 LPA · Government Veterinary Officer pay depends on state/notification and may use 7th CPC or state pay scales · Experienced specialist / practice owner: ₹8–20+ LPA.',
  'Opportunities in animal husbandry, livestock health, companion-animal clinics, dairy and poultry, public health, and veterinary research across India.',
  ARRAY['Veterinary Anatomy', 'Animal Physiology', 'Veterinary Pathology', 'Pharmacology', 'Animal Nutrition', 'Surgery', 'Medicine', 'Public Health']::text[],
  ARRAY['Animal Clinical Examination', 'Diagnosis & Treatment Planning', 'Animal Handling', 'Vaccination & Herd Health', 'Client Communication']::text[],
  ARRAY['Work with animal health and welfare', 'Government and private career options', 'Specialization in clinical or livestock fields']::text[],
  ARRAY['Field work and unpredictable emergencies', 'Animal handling can involve safety risks', 'Rural postings may be required in public service']::text[],
  '[{"step":1,"title":"Complete Class 11–12 PCB","description":"Study Physics, Chemistry, Biology and English and verify current veterinary admission eligibility.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"Veterinary Council of India","provider_or_author":"VCI","url":"https://vci.dahd.gov.in","description":"Veterinary education and regulatory information.","is_free":true},{"type":"platform","title":"Department of Animal Husbandry and Dairying","provider_or_author":"Government of India","url":"https://dahd.gov.in","description":"Animal health, livestock, and government programme information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"State Veterinary Officer recruitment (notification-specific)","url":"https://dahd.gov.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'veterinary-doctor',
  (select id from careers where slug = 'veterinary-doctor' limit 1),
  'Veterinary Doctor Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  'Degree and internship duration as prescribed by VCI; commonly about 5.5 Years',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 11–12 PCB',
  description = 'Study Physics, Chemistry, Biology and English and verify current veterinary admission eligibility.',
  skill_id = null,
  resources = '[{"title":"Veterinary Council of India","url":"https://vci.dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12 PCB', 'Study Physics, Chemistry, Biology and English and verify current veterinary admission eligibility.', null, '[{"title":"Veterinary Council of India","url":"https://vci.dahd.gov.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Meet Veterinary Admission Requirements',
  description = 'Check current VCI and state counselling rules, entrance tests, and seat-allocation procedures.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Admission cycle',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Meet Veterinary Admission Requirements', 'Check current VCI and state counselling rules, entrance tests, and seat-allocation procedures.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'Admission cycle', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Enroll in B.V.Sc. & A.H.',
  description = 'Complete the recognized veterinary curriculum and clinical learning requirements.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed by VCI',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Enroll in B.V.Sc. & A.H.', 'Complete the recognized veterinary curriculum and clinical learning requirements.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'As prescribed by VCI', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Veterinary Anatomy and Physiology',
  description = 'Build foundational knowledge of animal systems, species differences, and normal function.',
  skill_id = (select id from skills where slug = 'veterinary-anatomy-physiology' limit 1),
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Veterinary Anatomy and Physiology', 'Build foundational knowledge of animal systems, species differences, and normal function.', (select id from skills where slug = 'veterinary-anatomy-physiology' limit 1), '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Clinical and Animal Handling Skills',
  description = 'Practice safe restraint, clinical examination, diagnosis, preventive care, and treatment planning under supervision.',
  skill_id = (select id from skills where slug = 'veterinary-clinical-skills' limit 1),
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Clinical years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Develop Clinical and Animal Handling Skills', 'Practice safe restraint, clinical examination, diagnosis, preventive care, and treatment planning under supervision.', (select id from skills where slug = 'veterinary-clinical-skills' limit 1), '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'Clinical years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Required Veterinary Internship',
  description = 'Complete the prescribed rotating internship and practical exposure.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Required Veterinary Internship', 'Complete the prescribed rotating internship and practical exposure.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Complete Veterinary Registration',
  description = 'Register with the relevant State Veterinary Council and comply with current professional rules.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'After qualification',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Complete Veterinary Registration', 'Register with the relevant State Veterinary Council and comply with current professional rules.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'After qualification', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'exam'::roadmap_step_kind,
  title = 'Prepare for Veterinary Officer Recruitment',
  description = 'Track state animal-husbandry department and other public-sector notifications; prepare veterinary and general subjects as required.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'early_career', 8, 'exam'::roadmap_step_kind, 'Prepare for Veterinary Officer Recruitment', 'Track state animal-husbandry department and other public-sector notifications; prepare veterinary and general subjects as required.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Start Clinical or Veterinary Public Service',
  description = 'Join a clinic, livestock service, research organization, or eligible government veterinary post.',
  skill_id = null,
  resources = '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Recruitment cycle',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'veterinary-doctor' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Start Clinical or Veterinary Public Service', 'Join a clinic, livestock service, research organization, or eligible government veterinary post.', null, '[{"title":"Department of Animal Husbandry and Dairying","url":"https://dahd.gov.in","type":"platform"}]'::jsonb, 'Recruitment cycle', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'veterinary-doctor' limit 1) and sort_order = 9);

-- Career & Roadmap: Medical Laboratory Technologist (medical-laboratory-technologist)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'medical-laboratory-technologist',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Medical Laboratory Technologist',
  'Medical Laboratory Technologists perform diagnostic tests on clinical samples to support disease detection, diagnosis, and treatment monitoring. In India, they work in hospital laboratories, diagnostic chains, blood banks, research laboratories, and public health facilities.',
  'Technologists collect or receive samples, prepare specimens, operate laboratory instruments, conduct hematology, biochemistry, microbiology, or pathology tests, maintain quality controls, and report results through authorized workflows. They follow biosafety, sample-identification, calibration, and documentation procedures; scope of practice depends on qualification and employer policy.',
  'A recognized B.Sc. Medical Laboratory Technology / Medical Laboratory Science or applicable diploma route, with clinical laboratory training; check current institution, state, and employer eligibility requirements.',
  'Entry: approximately ₹2.5–5 LPA · Mid (3–6 yrs): ₹5–9 LPA · Senior / specialized laboratory roles: ₹9–15+ LPA, varying by facility and specialization.',
  'Demand in diagnostic laboratories, hospitals, blood banks, clinical research, and public health testing centers across urban and regional India.',
  ARRAY['Clinical Biochemistry', 'Hematology', 'Microbiology', 'Histopathology', 'Immunology', 'Laboratory Quality', 'Biosafety']::text[],
  ARRAY['Specimen Handling', 'Laboratory Instrumentation', 'Quality Control', 'Biosafety', 'Result Documentation']::text[],
  ARRAY['Important role in accurate diagnosis', 'Multiple laboratory specializations', 'Healthcare and research employment options']::text[],
  ARRAY['Exposure to biological samples requires strict safety', 'Shift or high-volume sample workloads', 'Repetitive precision-focused work']::text[],
  '[{"step":1,"title":"Complete Class 12 Science","description":"Study PCB or other subjects accepted by the chosen recognized MLT programme.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"National Accreditation Board for Testing and Calibration Laboratories","provider_or_author":"NABL","url":"https://nabl-india.org","description":"Laboratory quality and accreditation information.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Government of India","url":"https://www.ncs.gov.in","description":"Employment and career information.","is_free":true}]'::jsonb,
  '[{"type":"certification","title":"Laboratory quality / biosafety training (provider-specific)","url":"https://nabl-india.org"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'medical-laboratory-technologist',
  (select id from careers where slug = 'medical-laboratory-technologist' limit 1),
  'Medical Laboratory Technologist Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  'Typically 3–4 Years for bachelor''s route; diploma varies',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 12 Science',
  description = 'Study PCB or other subjects accepted by the chosen recognized MLT programme.',
  skill_id = null,
  resources = '[{"title":"National Accreditation Board for Testing and Calibration Laboratories","url":"https://nabl-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 12 Science', 'Study PCB or other subjects accepted by the chosen recognized MLT programme.', null, '[{"title":"National Accreditation Board for Testing and Calibration Laboratories","url":"https://nabl-india.org","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Enroll in Recognized MLT Programme',
  description = 'Choose an approved B.Sc. MLT / MLS or eligible diploma and confirm clinical placement arrangements.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years or diploma duration',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Enroll in Recognized MLT Programme', 'Choose an approved B.Sc. MLT / MLS or eligible diploma and confirm clinical placement arrangements.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '3–4 Years or diploma duration', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Clinical Biochemistry and Hematology',
  description = 'Understand common tests, sample types, reference concepts, and laboratory methods.',
  skill_id = (select id from skills where slug = 'clinical-biochemistry-hematology' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Learn Clinical Biochemistry and Hematology', 'Understand common tests, sample types, reference concepts, and laboratory methods.', (select id from skills where slug = 'clinical-biochemistry-hematology' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Microbiology and Biosafety',
  description = 'Learn aseptic technique, specimen processing, infection prevention, and safe waste handling.',
  skill_id = (select id from skills where slug = 'medical-microbiology-biosafety' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Practice Microbiology and Biosafety', 'Learn aseptic technique, specimen processing, infection prevention, and safe waste handling.', (select id from skills where slug = 'medical-microbiology-biosafety' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Instrumentation and Quality Control',
  description = 'Operate laboratory equipment under supervision and perform calibration and internal quality checks.',
  skill_id = (select id from skills where slug = 'laboratory-instrumentation-quality-control' limit 1),
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Clinical years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Develop Instrumentation and Quality Control', 'Operate laboratory equipment under supervision and perform calibration and internal quality checks.', (select id from skills where slug = 'laboratory-instrumentation-quality-control' limit 1), '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, 'Clinical years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Clinical Laboratory Training',
  description = 'Gain supervised rotations in diagnostic laboratories and maintain training records.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'college', 6, 'internship'::roadmap_step_kind, 'Complete Clinical Laboratory Training', 'Gain supervised rotations in diagnostic laboratories and maintain training records.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'early_career',
  kind = 'certification'::roadmap_step_kind,
  title = 'Verify Professional and Employer Requirements',
  description = 'Check applicable registration, credential, and facility requirements for the intended laboratory role.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Before employment',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'early_career', 7, 'certification'::roadmap_step_kind, 'Verify Professional and Employer Requirements', 'Check applicable registration, credential, and facility requirements for the intended laboratory role.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, 'Before employment', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Join a Diagnostic or Hospital Laboratory',
  description = 'Apply for laboratory technologist roles and build expertise in a testing discipline.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Join a Diagnostic or Hospital Laboratory', 'Apply for laboratory technologist roles and build expertise in a testing discipline.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'medical-laboratory-technologist' limit 1) and sort_order = 8);

-- Career & Roadmap: Public Health Professional (public-health-professional)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'public-health-professional',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Public Health Professional',
  'Public Health Professionals improve population health through prevention, health education, epidemiology, programme planning, and health-system analysis. In India, they work with government health departments, NGOs, research institutions, hospitals, and development organizations.',
  'Work can include analyzing health indicators, designing community interventions, monitoring health programmes, conducting surveys, supporting outbreak investigations, preparing reports, and coordinating with frontline workers. Roles range from field programme implementation to epidemiology, health policy, monitoring and evaluation, and public-health data analytics.',
  'Relevant bachelor''s degree such as public health, life sciences, nursing, medicine, statistics, social sciences, or allied health; an MPH or related postgraduate qualification is often preferred for specialist roles. Requirements vary by job and programme.',
  'Entry programme / research roles: approximately ₹3–7 LPA · Mid (3–6 yrs): ₹7–15 LPA · Specialist / leadership roles: ₹15–30+ LPA; government and project-funded pay scales vary.',
  'Opportunities in national and state health programmes, epidemiology, NGOs, health research, monitoring and evaluation, and health analytics across India.',
  ARRAY['Epidemiology', 'Biostatistics', 'Health Policy', 'Environmental Health', 'Community Health', 'Health Economics', 'Monitoring & Evaluation']::text[],
  ARRAY['Epidemiology Basics', 'Biostatistics', 'Survey Design', 'Health Data Analysis', 'Programme Monitoring']::text[],
  ARRAY['Population-level impact', 'Interdisciplinary career options', 'Opportunities in research and policy']::text[],
  ARRAY['Some roles depend on project funding', 'Field travel and data collection may be required', 'Policy and programme work can be bureaucratic']::text[],
  '[{"step":1,"title":"Build Biology, Statistics, and Social Science Foundations","description":"Study science or social science subjects and strengthen quantitative reasoning and communication.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"National Health Mission","provider_or_author":"Government of India","url":"https://nhm.gov.in","description":"Public health programmes, guidelines, and implementation information.","is_free":true},{"type":"platform","title":"NPTEL","provider_or_author":"IITs / SWAYAM","url":"https://nptel.ac.in","description":"University courses that may support statistics, health, and research foundations.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"MPH / Epidemiology postgraduate programmes (institution-specific)","url":"https://www.ugc.gov.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'public-health-professional',
  (select id from careers where slug = 'public-health-professional' limit 1),
  'Public Health Professional Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'college',
  '3–4 Years bachelor''s; commonly 1–2 additional years for MPH',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Build Biology, Statistics, and Social Science Foundations',
  description = 'Study science or social science subjects and strengthen quantitative reasoning and communication.',
  skill_id = null,
  resources = '[{"title":"National Health Mission","url":"https://nhm.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Biology, Statistics, and Social Science Foundations', 'Study science or social science subjects and strengthen quantitative reasoning and communication.', null, '[{"title":"National Health Mission","url":"https://nhm.gov.in","type":"platform"}]'::jsonb, '2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Bachelor''s Degree',
  description = 'Choose public health, life sciences, nursing, medicine, statistics, social sciences, or another relevant field.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Complete a Relevant Bachelor''s Degree', 'Choose public health, life sciences, nursing, medicine, statistics, social sciences, or another relevant field.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Epidemiology and Biostatistics',
  description = 'Understand incidence, prevalence, study designs, sampling, and basic statistical interpretation.',
  skill_id = (select id from skills where slug = 'epidemiology-biostatistics' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–5 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Learn Epidemiology and Biostatistics', 'Understand incidence, prevalence, study designs, sampling, and basic statistical interpretation.', (select id from skills where slug = 'epidemiology-biostatistics' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–5 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Health Data Analysis Skills',
  description = 'Use spreadsheets and a statistical tool such as R, Python, or SPSS to clean and analyze public-health data.',
  skill_id = (select id from skills where slug = 'public-health-data-analysis' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Develop Health Data Analysis Skills', 'Use spreadsheets and a statistical tool such as R, Python, or SPSS to clean and analyze public-health data.', (select id from skills where slug = 'public-health-data-analysis' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Programme Planning and Monitoring',
  description = 'Build logic models, indicators, survey tools, and monitoring and evaluation plans.',
  skill_id = (select id from skills where slug = 'public-health-programme-monitoring' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Learn Programme Planning and Monitoring', 'Build logic models, indicators, survey tools, and monitoring and evaluation plans.', (select id from skills where slug = 'public-health-programme-monitoring' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Community or Health Research Project',
  description = 'Analyze a health issue using ethical data collection, literature review, and a clear report.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 6, 'project'::roadmap_step_kind, 'Complete a Community or Health Research Project', 'Analyze a health issue using ethical data collection, literature review, and a clear report.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Pursue MPH or Relevant Specialization',
  description = 'Consider an MPH, epidemiology, health economics, or health informatics qualification for target roles.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'college', 7, 'education'::roadmap_step_kind, 'Pursue MPH or Relevant Specialization', 'Consider an MPH, epidemiology, health economics, or health informatics qualification for target roles.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '1–2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Field or Research Experience',
  description = 'Seek internships with public-health institutes, NGOs, hospitals, or government programme partners.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Field or Research Experience', 'Seek internships with public-health institutes, NGOs, hospitals, or government programme partners.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Apply for Public Health Roles',
  description = 'Target programme officer, research assistant, M&E, epidemiology, or health-data roles based on qualifications.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'public-health-professional' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Apply for Public Health Roles', 'Target programme officer, research assistant, M&E, epidemiology, or health-data roles based on qualifications.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'public-health-professional' limit 1) and sort_order = 9);

-- Career & Roadmap: Biomedical Engineer (biomedical-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'biomedical-engineer',
  (select id from career_categories where slug in ('medicine-healthcare', 'medical-healthcare') order by sort_order asc limit 1),
  'Biomedical Engineer',
  'Biomedical Engineers apply engineering principles to medical devices, healthcare technology, imaging, instrumentation, and clinical systems. In India, they work with medical-device manufacturers, hospitals, diagnostics companies, research labs, and health-tech startups.',
  'Daily work may involve designing or testing medical equipment, maintaining and validating devices, analyzing physiological signals, supporting regulatory documentation, collaborating with clinicians, and improving device safety and usability. Roles may focus on medical instrumentation, imaging, rehabilitation technology, quality assurance, or product development.',
  'B.Tech / B.E. Biomedical Engineering or a relevant engineering degree such as electronics, instrumentation, mechanical, or electrical engineering with healthcare-device specialization; postgraduate study is optional for research-focused roles.',
  'Entry: approximately ₹3.5–7 LPA · Mid (3–6 yrs): ₹8–18 LPA · Senior / specialized R&D: ₹18–30+ LPA, varying by product company and technical specialization.',
  'Opportunities in medical-device manufacturing, hospital technology management, diagnostics, health-tech, regulatory and quality teams, and research centers in major Indian hubs.',
  ARRAY['Human Biology', 'Electronics', 'Medical Instrumentation', 'Signal Processing', 'Medical Imaging', 'Biomaterials', 'Regulatory & Quality Systems']::text[],
  ARRAY['Medical Instrumentation', 'Electronics & Sensors', 'Biomedical Signal Processing', 'Device Testing', 'Quality & Regulatory Documentation']::text[],
  ARRAY['Combines engineering with healthcare impact', 'Growing medical-device and health-tech ecosystem', 'Research and product-development options']::text[],
  ARRAY['Specialized entry roles can be limited by region', 'Device validation and regulatory work is documentation-heavy', 'Some positions require advanced technical study']::text[],
  '[{"step":1,"title":"Complete Class 11–12 PCM","description":"Build Physics, Chemistry, Mathematics, and basic electronics foundations.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"Central Drugs Standard Control Organisation","provider_or_author":"CDSCO","url":"https://cdsco.gov.in","description":"Indian medical-device regulatory information.","is_free":true},{"type":"platform","title":"NPTEL","provider_or_author":"IITs / SWAYAM","url":"https://nptel.ac.in","description":"Engineering courses in instrumentation, signals, and biomedical topics.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"Medical-device regulatory and quality learning (provider-specific)","url":"https://cdsco.gov.in"}]'::jsonb,
  'published'::content_status
)
on conflict (slug) do update set
  category_id = excluded.category_id,
  title = excluded.title,
  summary = excluded.summary,
  what_it_involves = excluded.what_it_involves,
  education_required = excluded.education_required,
  salary_text = excluded.salary_text,
  outlook_text = excluded.outlook_text,
  learning_areas = excluded.learning_areas,
  skills = excluded.skills,
  pros = excluded.pros,
  cons = excluded.cons,
  pathway_steps = excluded.pathway_steps,
  learning_resources = excluded.learning_resources,
  linked_opportunities = excluded.linked_opportunities,
  status = excluded.status,
  updated_at = now();

insert into roadmaps (slug, career_id, title, description, for_stage, estimated_duration_text, status) values (
  'biomedical-engineer',
  (select id from careers where slug = 'biomedical-engineer' limit 1),
  'Biomedical Engineer Career Roadmap',
  'A practical India-focused pathway from school or relevant undergraduate foundations through qualification, supervised training, skills, and early employment.',
  'school',
  '4 Years bachelor''s; optional postgraduate specialization',
  'published'::content_status
)
on conflict (slug) do update set
  career_id = excluded.career_id,
  title = excluded.title,
  description = excluded.description,
  for_stage = excluded.for_stage,
  estimated_duration_text = excluded.estimated_duration_text,
  status = excluded.status,
  updated_at = now();

update roadmap_steps set
  stage = 'school',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete Class 11–12 PCM',
  description = 'Build Physics, Chemistry, Mathematics, and basic electronics foundations.',
  skill_id = null,
  resources = '[{"title":"Central Drugs Standard Control Organisation","url":"https://cdsco.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12 PCM', 'Build Physics, Chemistry, Mathematics, and basic electronics foundations.', null, '[{"title":"Central Drugs Standard Control Organisation","url":"https://cdsco.gov.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Qualify Engineering Entrance or Admission Route',
  description = 'Use JEE Main, state CET, or institution-specific admission routes where applicable.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Qualify Engineering Entrance or Admission Route', 'Use JEE Main, state CET, or institution-specific admission routes where applicable.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '6–12 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Earn a Relevant Engineering Degree',
  description = 'Choose Biomedical Engineering or a related engineering programme with medical-device electives/projects.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Earn a Relevant Engineering Degree', 'Choose Biomedical Engineering or a related engineering programme with medical-device electives/projects.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Electronics and Medical Instrumentation',
  description = 'Understand sensors, circuits, measurement systems, and medical equipment principles.',
  skill_id = (select id from skills where slug = 'medical-electronics-instrumentation' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–5 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Electronics and Medical Instrumentation', 'Understand sensors, circuits, measurement systems, and medical equipment principles.', (select id from skills where slug = 'medical-electronics-instrumentation' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–5 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Biomedical Signal and Imaging Basics',
  description = 'Study ECG/EEG signal concepts, filtering, image fundamentals, and physiological measurements.',
  skill_id = (select id from skills where slug = 'biomedical-signal-imaging' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–5 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Develop Biomedical Signal and Imaging Basics', 'Study ECG/EEG signal concepts, filtering, image fundamentals, and physiological measurements.', (select id from skills where slug = 'biomedical-signal-imaging' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3–5 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Understand Device Testing and Quality Systems',
  description = 'Learn verification, validation, risk management, and introductory medical-device standards and documentation.',
  skill_id = (select id from skills where slug = 'medical-device-testing-quality' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Understand Device Testing and Quality Systems', 'Learn verification, validation, risk management, and introductory medical-device standards and documentation.', (select id from skills where slug = 'medical-device-testing-quality' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Healthcare Engineering Project',
  description = 'Create a safe prototype or analysis project such as a sensor-based monitor, signal-processing tool, or device usability study.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Healthcare Engineering Project', 'Create a safe prototype or analysis project such as a sensor-based monitor, signal-processing tool, or device usability study.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Hospital or Medical-Device Internship',
  description = 'Seek exposure in biomedical engineering departments, device companies, diagnostics, or healthcare R&D.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Hospital or Medical-Device Internship', 'Seek exposure in biomedical engineering departments, device companies, diagnostics, or healthcare R&D.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Join Medical Devices or Health-Tech',
  description = 'Apply for biomedical engineer, application engineer, R&D, quality, or hospital equipment roles.',
  skill_id = null,
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'biomedical-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Join Medical Devices or Health-Tech', 'Apply for biomedical engineer, application engineer, R&D, quality, or hospital equipment roles.', null, '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'biomedical-engineer' limit 1) and sort_order = 9);

commit;
