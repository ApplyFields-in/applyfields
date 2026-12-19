-- Seed 15 Government/Competitive Exam guides into public.skills (kind = domain)
-- plus 10 Technology & Engineering careers, 10 roadmaps, 100 roadmap steps, and 28 tech roadmap skills.
-- Safe to re-run (idempotent upsert/update without deleting user progress).

begin;

-- 1. Upsert 15 Government & Competitive Exam prep guides into public.skills
insert into skills (slug, name, kind, description) values
  ('upsc-civil-services', 'UPSC Civil Services (IAS / IPS / IFS)', 'domain'::skill_kind, 'Prepares candidates for UPSC civil services and notified All India or central services.'),
  ('indian-forest-service', 'Indian Forest Service (IFoS)', 'domain'::skill_kind, 'Prepares candidates for UPSC Indian Forest Service recruitment and forest or environmental administration.'),
  ('ssc-cgl', 'SSC CGL Officer', 'domain'::skill_kind, 'Prepares graduates for SSC Combined Graduate Level examinations and notified central-government posts.'),
  ('ssc-chsl', 'SSC CHSL Employee', 'domain'::skill_kind, 'Prepares candidates for SSC CHSL clerical and data-entry roles as notified.'),
  ('rrb-ntpc', 'Railway Recruitment (RRB NTPC)', 'domain'::skill_kind, 'Prepares candidates for Railway Recruitment Board Non-Technical Popular Categories under the current notice.'),
  ('rrb-je', 'Railway Technical Jobs (RRB JE)', 'domain'::skill_kind, 'Prepares diploma and engineering candidates for RRB Junior Engineer and related technical posts.'),
  ('ibps-po', 'Banking Officer (IBPS PO)', 'domain'::skill_kind, 'Prepares candidates for IBPS Probationary Officer and Management Trainee recruitment in participating banks.'),
  ('sbi-po', 'SBI Probationary Officer', 'domain'::skill_kind, 'Prepares candidates for State Bank of India Probationary Officer recruitment and notified selection stages.'),
  ('ibps-clerk', 'IBPS Clerk', 'domain'::skill_kind, 'Prepares candidates for IBPS Customer Service Associate and clerical recruitment in participating banks.'),
  ('rbi-grade-b', 'RBI Grade B Officer', 'domain'::skill_kind, 'Prepares candidates for RBI Grade B General, DEPR, or DSIM cadre recruitment.'),
  ('state-psc-officer', 'State Public Service Commission Officer (APPSC / TSPSC)', 'domain'::skill_kind, 'Prepares candidates for Andhra Pradesh or Telangana state civil-service recruitment.'),
  ('defence-officer-nda-cds', 'Defence Officer (NDA / CDS)', 'domain'::skill_kind, 'Prepares candidates for UPSC NDA or CDS officer-entry examinations and later selection stages.'),
  ('army-agniveer', 'Indian Army Agniveer', 'domain'::skill_kind, 'Prepares candidates for Indian Army Agniveer recruitment under active category-specific notices.'),
  ('police-sub-inspector', 'Police Sub-Inspector', 'domain'::skill_kind, 'Prepares candidates for state or central Police Sub-Inspector recruitment.'),
  ('teaching-lecturer', 'Teaching & Lecturer (CTET / UGC NET)', 'domain'::skill_kind, 'Prepares candidates for CTET teacher eligibility and UGC-NET higher-education eligibility assessments.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 2. Ensure Technology & Engineering roadmap skills exist in public.skills
insert into skills (slug, name, kind, description) values
  ('software-engineer-programming', 'Software Engineer: Programming Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('software-engineer-data-structures-algorithms', 'Software Engineer: Data Structures & Algorithms Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('software-engineer-tools-workflow', 'Software Engineer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('full-stack-developer-html/css/javascript', 'Full-Stack Developer: HTML/CSS/JavaScript Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('full-stack-developer-javascript-typescript', 'Full-Stack Developer: JavaScript / TypeScript Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('full-stack-developer-tools-workflow', 'Full-Stack Developer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('frontend-developer-html-css', 'Frontend Developer: HTML & CSS Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('frontend-developer-html/css', 'Frontend Developer: HTML/CSS Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('frontend-developer-tools-workflow', 'Frontend Developer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('backend-developer-programming', 'Backend Developer: Programming Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('backend-developer-python-java-go-node.js', 'Backend Developer: Python / Java / Go / Node.js Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('backend-developer-tools-workflow', 'Backend Developer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('data-analyst-excel', 'Data Analyst: Excel Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('data-analyst-sql', 'Data Analyst: SQL Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('data-analyst-tools-workflow', 'Data Analyst: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('data-scientist-statistics-probability', 'Data Scientist: Statistics & Probability Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('data-scientist-python', 'Data Scientist: Python Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('data-scientist-tools-workflow', 'Data Scientist: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('ai-ml-engineer-python', 'AI / Machine Learning Engineer: Python Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('ai-ml-engineer-tools-workflow', 'AI / Machine Learning Engineer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('generative-ai-engineer-python-apis', 'Generative AI Engineer: Python & APIs Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('generative-ai-engineer-python', 'Generative AI Engineer: Python Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('generative-ai-engineer-tools-workflow', 'Generative AI Engineer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('cybersecurity-analyst-networking', 'Cybersecurity Analyst: Networking Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('cybersecurity-analyst-tcp/ip-dns', 'Cybersecurity Analyst: TCP/IP & DNS Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('cybersecurity-analyst-tools-workflow', 'Cybersecurity Analyst: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.'),
  ('cloud-engineer-networking', 'Cloud Engineer: Networking Foundations', 'technical'::skill_kind, 'Learn the core concepts and practice them through exercises and small assignments.'),
  ('cloud-engineer-aws-azure-gcp', 'Cloud Engineer: AWS / Azure / GCP Core Practice', 'technical'::skill_kind, 'Build practical ability in the first role-critical skill and document what you learn.'),
  ('cloud-engineer-tools-workflow', 'Cloud Engineer: Learn Tools and Applied Workflow', 'technical'::skill_kind, 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 3. Ensure canonical Software & Technology category exists
insert into career_categories (slug, name, description, icon, sort_order) values
  ('tech-software', 'Software & Technology', 'Software engineering, full-stack web, data analytics, AI/ML, Generative AI, cybersecurity, and cloud careers in India.', 'Code', 1)
on conflict (slug) do nothing;

-- 4. Archive starter software-engineer-roadmap in favor of the updated 10-step software-engineer roadmap
update roadmaps set status = 'archived'::content_status, updated_at = now() where slug = 'software-engineer-roadmap';

-- Career & Roadmap: Software Engineer (software-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'software-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Software Engineer',
  'Builds, tests, and maintains software products and services. In India, software engineers work in startups, MNCs, product companies, and public-sector technology organizations.',
  'Design features, write maintainable code, review pull requests, debug production issues, test services, and collaborate with product, design, QA, and infrastructure teams. Government and research technology bodies such as NIC and C-DAC may involve citizen services, research platforms, and mission-critical systems.',
  'B.Tech/B.E. in CS/IT or related field, MCA, or B.Sc. CS/IT; strong portfolio and coding skills can also support some entry routes.',
  'Entry: ₹5–10 LPA · Mid (3–6 yrs): ₹15–30 LPA · Senior: ₹35+ LPA; varies by company, location, and specialization.',
  'High demand across Bengaluru, Hyderabad, Pune, NCR, Chennai, and remote product teams.',
  ARRAY['Programming', 'DSA', 'SQL & Databases', 'Software Design', 'Git & Cloud']::text[],
  ARRAY['Data Structures & Algorithms', 'Python / Java / C++', 'SQL', 'Testing', 'System Design']::text[],
  ARRAY['Strong salary progression', 'Global and remote opportunities', 'Skills compound with experience']::text[],
  ARRAY['Fast-changing tools', 'Competitive interviews', 'Delivery and on-call pressure']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'software-engineer',
  (select id from careers where slug = 'software-engineer' limit 1),
  'Software Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Programming Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'software-engineer-programming' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Programming Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'software-engineer-programming' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Data Structures & Algorithms Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'software-engineer-data-structures-algorithms' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Data Structures & Algorithms Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'software-engineer-data-structures-algorithms' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'software-engineer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'software-engineer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'software-engineer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'software-engineer' limit 1) and sort_order = 10);

-- Career & Roadmap: Full-Stack Developer (full-stack-developer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'full-stack-developer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Full-Stack Developer',
  'Develops both user-facing interfaces and server-side application features. Indian startups and product teams value developers who can deliver complete web workflows from database to deployment.',
  'Build responsive interfaces, APIs, authentication, database schemas, integrations, tests, and deployments. Coordinate with designers and product teams, monitor application behavior, and maintain frontend and backend code.',
  'B.Tech/B.E., BCA, MCA, B.Sc. CS/IT, or equivalent practical skills and portfolio.',
  'Entry: ₹4–9 LPA · Mid: ₹10–24 LPA · Senior: ₹25–40+ LPA.',
  'Strong opportunities in product startups, SaaS, IT services, and digital teams in major Indian tech hubs.',
  ARRAY['HTML/CSS/JavaScript', 'React / frontend framework', 'Backend APIs', 'Databases', 'Deployment']::text[],
  ARRAY['JavaScript / TypeScript', 'React', 'Node.js / Python', 'REST APIs', 'SQL & Git']::text[],
  ARRAY['Can build end-to-end products', 'Versatile across teams', 'Portfolio-friendly career']::text[],
  ARRAY['Broad learning scope', 'Context switching', 'Must maintain quality across layers']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'full-stack-developer',
  (select id from careers where slug = 'full-stack-developer' limit 1),
  'Full-Stack Developer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'HTML/CSS/JavaScript Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'full-stack-developer-html/css/javascript' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'HTML/CSS/JavaScript Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'full-stack-developer-html/css/javascript' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'JavaScript / TypeScript Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'full-stack-developer-javascript-typescript' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'JavaScript / TypeScript Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'full-stack-developer-javascript-typescript' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'full-stack-developer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'full-stack-developer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'full-stack-developer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'full-stack-developer' limit 1) and sort_order = 10);

-- Career & Roadmap: Frontend Developer (frontend-developer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'frontend-developer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Frontend Developer',
  'Frontend Developers build the interfaces people interact with in websites and web applications. They translate product designs into accessible, responsive, and performant experiences.',
  'Implement UI components, responsive layouts, state management, API integration, accessibility, browser testing, and performance improvements. Work closely with product designers, backend engineers, and QA to deliver polished user experiences.',
  'B.Tech/B.E., BCA, MCA, B.Sc. CS/IT, design-tech degree, or equivalent skills demonstrated through projects.',
  'Entry: ₹4–9 LPA · Mid: ₹10–22 LPA · Senior: ₹24–40+ LPA.',
  'Demand across SaaS, e-commerce, fintech, IT services, and product firms; strong portfolio and UI engineering skills help.',
  ARRAY['HTML & CSS', 'JavaScript / TypeScript', 'React', 'Accessibility', 'Web Performance']::text[],
  ARRAY['HTML/CSS', 'JavaScript', 'React', 'Responsive Design', 'Testing']::text[],
  ARRAY['Visible creative output', 'Many product industries', 'Strong portfolio potential']::text[],
  ARRAY['Frameworks evolve quickly', 'Cross-browser details', 'UI polish can be time-intensive']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'frontend-developer',
  (select id from careers where slug = 'frontend-developer' limit 1),
  'Frontend Developer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'HTML & CSS Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'frontend-developer-html-css' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'HTML & CSS Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'frontend-developer-html-css' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'HTML/CSS Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'frontend-developer-html/css' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'HTML/CSS Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'frontend-developer-html/css' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'frontend-developer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'frontend-developer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'frontend-developer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'frontend-developer' limit 1) and sort_order = 10);

-- Career & Roadmap: Backend Developer (backend-developer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'backend-developer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Backend Developer',
  'Backend Developers build the server-side logic, APIs, and data systems that power applications. They focus on reliability, security, performance, and scalable business functionality.',
  'Design APIs and services, implement business logic, manage databases, authentication, queues, caching, logging, and tests. Collaborate with frontend, DevOps, security, and product teams; investigate production failures and improve service reliability.',
  'B.Tech/B.E. CS/IT, BCA/MCA, B.Sc. CS/IT, or equivalent programming and backend project experience.',
  'Entry: ₹5–10 LPA · Mid: ₹14–28 LPA · Senior: ₹30–50+ LPA.',
  'Strong demand in SaaS, fintech, e-commerce, enterprise platforms, and cloud-native teams.',
  ARRAY['Programming', 'APIs', 'SQL & Databases', 'Networking', 'System Design']::text[],
  ARRAY['Python / Java / Go / Node.js', 'REST / GraphQL', 'SQL', 'Authentication & Security', 'System Design']::text[],
  ARRAY['Deep technical specialization', 'High impact on reliability', 'Strong progression to architecture']::text[],
  ARRAY['Production responsibility', 'Complex debugging', 'Security and scaling challenges']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'backend-developer',
  (select id from careers where slug = 'backend-developer' limit 1),
  'Backend Developer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Programming Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'backend-developer-programming' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Programming Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'backend-developer-programming' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python / Java / Go / Node.js Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'backend-developer-python-java-go-node.js' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Python / Java / Go / Node.js Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'backend-developer-python-java-go-node.js' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'backend-developer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'backend-developer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'backend-developer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'backend-developer' limit 1) and sort_order = 10);

-- Career & Roadmap: Data Analyst (data-analyst)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'data-analyst',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Data Analyst',
  'Data Analysts turn raw data into insights that help organizations make better decisions. Indian analysts work in IT, banking, retail, healthcare, consulting, and government programme monitoring.',
  'Collect and clean data, write SQL queries, build dashboards, track KPIs, investigate trends, and communicate findings to stakeholders. Analysts may use Excel, Python, Power BI, Tableau, and statistical methods to support operational and strategic decisions.',
  'B.Com/BBA, B.Sc., B.Tech/B.E., Economics, Statistics, or another quantitative degree; practical analytics portfolio is valuable.',
  'Entry: ₹3.5–7 LPA · Mid: ₹8–18 LPA · Senior: ₹18–30+ LPA.',
  'Growing analytics needs across Bengaluru, Hyderabad, Mumbai, Pune, NCR, and distributed business teams.',
  ARRAY['Excel', 'SQL', 'Statistics', 'Python', 'Data Visualization']::text[],
  ARRAY['SQL', 'Excel', 'Power BI / Tableau', 'Python / pandas', 'Business Communication']::text[],
  ARRAY['Accessible entry across degrees', 'Business-facing impact', 'Pathway to analytics and data science']::text[],
  ARRAY['Data quality issues', 'Stakeholder deadlines', 'Insights require domain context']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'data-analyst',
  (select id from careers where slug = 'data-analyst' limit 1),
  'Data Analyst Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Excel Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'data-analyst-excel' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Excel Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'data-analyst-excel' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'SQL Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'data-analyst-sql' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'SQL Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'data-analyst-sql' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'data-analyst-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'data-analyst-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-analyst' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-analyst' limit 1) and sort_order = 10);

-- Career & Roadmap: Data Scientist (data-scientist)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'data-scientist',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Data Scientist',
  'Data Scientists use statistics, programming, and machine learning to model patterns and support prediction or decision-making. Roles in India span fintech, e-commerce, healthcare, consulting, and technology research.',
  'Frame analytical problems, prepare datasets, perform exploratory analysis, build and validate models, design experiments, communicate results, and collaborate with data engineers and business teams. Production-oriented roles also monitor model drift and reproducibility.',
  'B.Tech/B.E., B.Sc./M.Sc. Statistics, Mathematics, CS, Economics, or related quantitative field; postgraduate study can help for research-heavy positions.',
  'Entry: ₹6–12 LPA · Mid: ₹15–30 LPA · Senior: ₹30–55+ LPA; varies substantially by company and depth.',
  'Demand for applied analytics and ML across Indian product firms, consulting, BFSI, and health-tech.',
  ARRAY['Statistics & Probability', 'Python', 'SQL', 'Machine Learning', 'Experimentation']::text[],
  ARRAY['Python', 'Statistics', 'SQL', 'Scikit-learn', 'Model Evaluation']::text[],
  ARRAY['Work on meaningful data problems', 'Strong analytical career growth', 'Cross-industry applications']::text[],
  ARRAY['Math and experimentation depth required', 'Messy data', 'Some roles expect advanced degrees']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'data-scientist',
  (select id from careers where slug = 'data-scientist' limit 1),
  'Data Scientist Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Statistics & Probability Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'data-scientist-statistics-probability' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Statistics & Probability Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'data-scientist-statistics-probability' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'data-scientist-python' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Python Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'data-scientist-python' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'data-scientist-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'data-scientist-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'data-scientist' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'data-scientist' limit 1) and sort_order = 10);

-- Career & Roadmap: AI / Machine Learning Engineer (ai-ml-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'ai-ml-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'AI / Machine Learning Engineer',
  'AI/ML Engineers build software systems that use machine learning models to solve practical problems. They connect data pipelines, model training, evaluation, and deployment in Indian product companies and research teams.',
  'Prepare datasets, train or fine-tune models, evaluate performance, build inference APIs, optimize latency, deploy models, and monitor quality. Work with data scientists, software engineers, product teams, and cloud or MLOps specialists.',
  'B.Tech/B.E. CS/IT, AI/ML, ECE, Mathematics, or related field; strong Python, ML fundamentals, and projects are important.',
  'Entry: ₹6–12 LPA · Mid: ₹15–32 LPA · Senior: ₹32–60+ LPA.',
  'High interest and hiring across AI products, fintech, healthcare, enterprise automation, and research-oriented teams.',
  ARRAY['Python', 'Linear Algebra & Statistics', 'Machine Learning', 'Deep Learning', 'MLOps']::text[],
  ARRAY['Python', 'Scikit-learn / PyTorch', 'Model Evaluation', 'APIs', 'Deployment & Monitoring']::text[],
  ARRAY['High-impact technical work', 'Rapidly expanding applications', 'Combines software and applied research']::text[],
  ARRAY['Requires continuous learning', 'Model quality and data risks', 'Compute and deployment complexity']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'ai-ml-engineer',
  (select id from careers where slug = 'ai-ml-engineer' limit 1),
  'AI / Machine Learning Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'ai-ml-engineer-python' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Python Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'ai-ml-engineer-python' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'ai-ml-engineer-python' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Python Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'ai-ml-engineer-python' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'ai-ml-engineer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'ai-ml-engineer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ai-ml-engineer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ai-ml-engineer' limit 1) and sort_order = 10);

-- Career & Roadmap: Generative AI Engineer (generative-ai-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'generative-ai-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Generative AI Engineer',
  'Generative AI Engineers build applications using language, image, audio, and multimodal models. Indian teams are adopting these skills for assistants, document workflows, search, and enterprise automation.',
  'Integrate model APIs or open models, design prompts and structured outputs, build retrieval-augmented generation (RAG), evaluate quality, implement guardrails, manage latency and costs, and deploy secure AI features. Work spans application engineering, data retrieval, and model operations.',
  'B.Tech/B.E. CS/IT or related degree, or equivalent software engineering experience; Python, APIs, databases, and ML/LLM project experience are key.',
  'Entry: ₹7–14 LPA · Mid: ₹16–35 LPA · Senior: ₹35–65+ LPA; emerging role titles and compensation vary widely.',
  'Expanding in Indian SaaS, IT services, startups, and enterprise AI transformation teams.',
  ARRAY['Python & APIs', 'LLM Fundamentals', 'Prompting & Evaluation', 'Embeddings and RAG', 'AI Safety & Deployment']::text[],
  ARRAY['Python', 'LLM APIs / Open Models', 'RAG', 'Vector Search', 'Evaluation & Guardrails']::text[],
  ARRAY['Build practical AI products', 'Strong cross-functional demand', 'Fast-moving specialization']::text[],
  ARRAY['Rapid model changes', 'Hallucination and security risks', 'Cost, latency, and evaluation challenges']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'generative-ai-engineer',
  (select id from careers where slug = 'generative-ai-engineer' limit 1),
  'Generative AI Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python & APIs Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'generative-ai-engineer-python-apis' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Python & APIs Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'generative-ai-engineer-python-apis' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Python Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'generative-ai-engineer-python' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Python Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'generative-ai-engineer-python' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'generative-ai-engineer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'generative-ai-engineer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'generative-ai-engineer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'generative-ai-engineer' limit 1) and sort_order = 10);

-- Career & Roadmap: Cybersecurity Analyst (cybersecurity-analyst)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'cybersecurity-analyst',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Cybersecurity Analyst',
  'Cybersecurity Analysts protect systems, networks, applications, and data from threats. Indian opportunities include SOCs, consulting, IT services, banks, product companies, and government cyber teams.',
  'Monitor security alerts, investigate incidents, analyze logs, assess vulnerabilities, support threat detection, document response, and help enforce security controls. Roles may specialize in SOC operations, vulnerability management, application security, cloud security, or incident response.',
  'B.Tech/B.E. CS/IT/ECE, BCA/MCA, or relevant degree and practical security skills; certifications can support but do not replace hands-on ability.',
  'Entry: ₹4–8 LPA · Mid: ₹9–20 LPA · Senior: ₹20–40+ LPA; specialization and shift patterns affect pay.',
  'Ongoing security needs across BFSI, cloud, critical infrastructure, consulting, and digital services.',
  ARRAY['Networking', 'Linux', 'Security Fundamentals', 'SIEM & Logs', 'Incident Response']::text[],
  ARRAY['TCP/IP & DNS', 'Linux / Windows', 'SIEM', 'Vulnerability Assessment', 'Security Principles']::text[],
  ARRAY['Essential and resilient field', 'Multiple specializations', 'Strong public-interest value']::text[],
  ARRAY['Shift-based SOC work', 'High pressure during incidents', 'Constant threat and tool updates']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'cybersecurity-analyst',
  (select id from careers where slug = 'cybersecurity-analyst' limit 1),
  'Cybersecurity Analyst Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Networking Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'cybersecurity-analyst-networking' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Networking Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'cybersecurity-analyst-networking' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'TCP/IP & DNS Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'cybersecurity-analyst-tcp/ip-dns' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'TCP/IP & DNS Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'cybersecurity-analyst-tcp/ip-dns' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'cybersecurity-analyst-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'cybersecurity-analyst-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cybersecurity-analyst' limit 1) and sort_order = 10);

-- Career & Roadmap: Cloud Engineer (cloud-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'cloud-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Cloud Engineer',
  'Cloud Engineers provision and operate infrastructure and services on platforms such as AWS, Azure, and Google Cloud. They help Indian organizations modernize applications and deliver secure, scalable systems.',
  'Manage cloud resources, networking, identity, storage, monitoring, backups, and cost controls. Use infrastructure as code, automate deployments, troubleshoot reliability, and collaborate with developers, security, and DevOps teams.',
  'B.Tech/B.E. CS/IT/ECE, BCA/MCA, or equivalent IT experience; networking, Linux, scripting, and cloud projects are valuable.',
  'Entry: ₹5–10 LPA · Mid: ₹12–26 LPA · Senior: ₹28–50+ LPA.',
  'Strong enterprise and product demand in cloud migration, platform engineering, managed services, and digital infrastructure.',
  ARRAY['Networking', 'Linux', 'Cloud Fundamentals', 'Infrastructure as Code', 'Security & Monitoring']::text[],
  ARRAY['AWS / Azure / GCP', 'Linux', 'Networking', 'Terraform', 'Cloud IAM & Observability']::text[],
  ARRAY['Broad employer demand', 'Automation-oriented work', 'Path to architecture and platform roles']::text[],
  ARRAY['Cloud bills and outages', 'Complex permissions and networking', 'On-call responsibility']::text[],
  '[{"step":1,"title":"Build School and Entrance Foundations","description":"Complete school education and plan a relevant undergraduate or equivalent pathway based on the career''s eligibility.","duration":"1–2 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"Free learning and university-level courses; certification may have separate conditions or fees.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career and employment information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"Relevant degree entrance (JEE Main / State CET / CUET, as applicable)","url":"https://nta.ac.in"}]'::jsonb,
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
  'cloud-engineer',
  (select id from careers where slug = 'cloud-engineer' limit 1),
  'Cloud Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, core skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused skill-building alongside a 3–4 Year degree; degree duration varies by route',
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
  title = 'Build Mathematics and Digital Foundations',
  description = 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Digital Foundations', 'Study mathematics, logical reasoning, and basic computer literacy; choose a suitable school stream for the intended degree.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Degree Admission',
  description = 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Degree Admission', 'Review JEE Main, state CET, CUET, or institution-specific admission routes relevant to the chosen programme.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Undergraduate Degree',
  description = 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Undergraduate Degree', 'Pursue CS/IT, engineering, mathematics, statistics, commerce, or another degree aligned with the role.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Networking Foundations',
  description = 'Learn the core concepts and practice them through exercises and small assignments.',
  skill_id = (select id from skills where slug = 'cloud-engineer-networking' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Networking Foundations', 'Learn the core concepts and practice them through exercises and small assignments.', (select id from skills where slug = 'cloud-engineer-networking' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'AWS / Azure / GCP Core Practice',
  description = 'Build practical ability in the first role-critical skill and document what you learn.',
  skill_id = (select id from skills where slug = 'cloud-engineer-aws-azure-gcp' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'AWS / Azure / GCP Core Practice', 'Build practical ability in the first role-critical skill and document what you learn.', (select id from skills where slug = 'cloud-engineer-aws-azure-gcp' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Tools and Applied Workflow',
  description = 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.',
  skill_id = (select id from skills where slug = 'cloud-engineer-tools-workflow' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Tools and Applied Workflow', 'Use relevant tools, libraries, platforms, or professional workflows through guided practice.', (select id from skills where slug = 'cloud-engineer-tools-workflow' limit 1), '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Build a Role-Relevant Portfolio Project',
  description = 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Build a Role-Relevant Portfolio Project', 'Complete a realistic project, explain decisions, publish documentation, and demonstrate measurable outcomes.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Internship or Practical Experience',
  description = 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'college', 8, 'internship'::roadmap_step_kind, 'Gain Internship or Practical Experience', 'Apply for internships, campus projects, research assistance, or supervised practical work related to the career.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare for Entry-Level Recruitment',
  description = 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare for Entry-Level Recruitment', 'Create a focused resume, practice role-specific interviews, and apply to graduate or junior openings.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 9);

update roadmap_steps set
  stage = 'early_career',
  kind = 'milestone'::roadmap_step_kind,
  title = 'Develop a Specialization and Career Plan',
  description = 'Choose a specialization, continue learning, and set a 12-month professional development goal.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Ongoing',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 10;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cloud-engineer' limit 1), 'early_career', 10, 'milestone'::roadmap_step_kind, 'Develop a Specialization and Career Plan', 'Choose a specialization, continue learning, and set a 12-month professional development goal.', null, '[{"title":"NPTEL / SWAYAM Learning Portal","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Ongoing', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cloud-engineer' limit 1) and sort_order = 10);

commit;
