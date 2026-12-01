-- Seed 10 Engineering & Design careers, 10 roadmaps, 90 roadmap steps, and 30 referenced skills.
-- Attaches cleanly to the existing tech-software category (Software & Technology).
-- Safe to re-run (idempotent upsert/update without deleting user progress).

begin;

-- 1. Ensure Engineering & Design roadmap skills exist in public.skills
insert into skills (slug, name, kind, description) values
  ('devops-engineer-linux', 'DevOps Engineer: Linux', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('devops-engineer-git', 'DevOps Engineer: Git', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('devops-engineer-docker', 'DevOps Engineer: Docker', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('blockchain-developer-javascript-typescript', 'Blockchain Developer: JavaScript/TypeScript', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('blockchain-developer-solidity', 'Blockchain Developer: Solidity', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('blockchain-developer-evm', 'Blockchain Developer: EVM', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('ui-ux-designer-figma', 'UI/UX Designer: Figma', 'domain'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('ui-ux-designer-wireframing', 'UI/UX Designer: Wireframing', 'domain'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('ui-ux-designer-prototyping', 'UI/UX Designer: Prototyping', 'domain'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('mobile-app-developer-kotlin', 'Mobile App Developer: Kotlin', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('mobile-app-developer-android-sdk', 'Mobile App Developer: Android SDK', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('mobile-app-developer-swift-basics', 'Mobile App Developer: Swift basics', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('embedded-systems-engineer-c', 'Embedded Systems Engineer: C', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('embedded-systems-engineer-c++', 'Embedded Systems Engineer: C++', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('embedded-systems-engineer-mcu-architecture', 'Embedded Systems Engineer: MCU Architecture', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('electronics-communication-engineer-circuit-analysis', 'Electronics & Communication Engineer: Circuit Analysis', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('electronics-communication-engineer-digital-logic', 'Electronics & Communication Engineer: Digital Logic', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('electronics-communication-engineer-signals', 'Electronics & Communication Engineer: Signals', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('mechanical-engineer-cad', 'Mechanical Engineer: CAD', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('mechanical-engineer-solidworks-creo-autocad', 'Mechanical Engineer: SolidWorks/Creo/AutoCAD', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('mechanical-engineer-engineering-drawing', 'Mechanical Engineer: Engineering Drawing', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('civil-engineer-autocad', 'Civil Engineer: AutoCAD', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('civil-engineer-surveying', 'Civil Engineer: Surveying', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('civil-engineer-estimation', 'Civil Engineer: Estimation', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('electrical-engineer-circuit-analysis', 'Electrical Engineer: Circuit Analysis', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('electrical-engineer-electrical-machines', 'Electrical Engineer: Electrical Machines', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('electrical-engineer-power-system-basics', 'Electrical Engineer: Power System Basics', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.'),
  ('robotics-engineer-python-c++', 'Robotics Engineer: Python/C++', 'technical'::skill_kind, 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.'),
  ('robotics-engineer-ros-ros-2', 'Robotics Engineer: ROS/ROS 2', 'technical'::skill_kind, 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.'),
  ('robotics-engineer-kinematics', 'Robotics Engineer: Kinematics', 'technical'::skill_kind, 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 2. Ensure canonical Software & Technology category exists
insert into career_categories (slug, name, description, icon, sort_order) values
  ('tech-software', 'Software & Technology', 'Software, DevOps, Web3, UI/UX, mobile, embedded, electronics, mechanical, civil, electrical, and robotics engineering careers in India.', 'Code', 1)
on conflict (slug) do nothing;

-- Career & Roadmap: DevOps Engineer (devops-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'devops-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'DevOps Engineer',
  'Automates software delivery and manages reliable infrastructure, deployment pipelines, monitoring, and cloud environments.',
  'Build CI/CD pipelines, manage cloud and Linux systems, automate infrastructure, monitor services, and improve reliability and release speed.',
  'B.Tech/B.E. in CS/IT or related field, B.Sc./MCA, or equivalent practical experience; certifications can support but do not replace hands-on skills.',
  'Entry: ₹4–9 LPA · Mid: ₹12–25 LPA · Senior: ₹30+ LPA; varies widely by company and cloud specialization.',
  'Strong demand where organizations operate cloud-native applications; roles often overlap with platform engineering and SRE.',
  ARRAY['Linux & Networking', 'Git and CI/CD', 'Cloud Platforms', 'Containers & Kubernetes', 'Infrastructure as Code']::text[],
  ARRAY['Linux', 'Git', 'Docker', 'Kubernetes', 'AWS/Azure/GCP', 'Terraform', 'CI/CD', 'Monitoring']::text[],
  ARRAY['High impact on delivery and reliability', 'Broad cloud and automation career options', 'Skills transfer across industries']::text[],
  ARRAY['Production/on-call responsibility', 'Tooling changes quickly', 'Requires broad systems knowledge']::text[],
  '[{"step":1,"title":"Build computing and networking foundations","description":"","duration":""},{"step":2,"title":"Complete a relevant degree or equivalent learning route","description":"","duration":""},{"step":3,"title":"Learn Linux, shell scripting, Git, and networking","description":"","duration":""},{"step":4,"title":"Practice CI/CD with a sample application","description":"","duration":""},{"step":5,"title":"Learn Docker and Kubernetes fundamentals","description":"","duration":""},{"step":6,"title":"Deploy an app to a cloud platform and manage infrastructure as code","description":"","duration":""},{"step":7,"title":"Create monitoring, logging, and rollback practices","description":"","duration":""},{"step":8,"title":"Build a documented portfolio and apply for DevOps/cloud internships or junior roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'devops-engineer',
  (select id from careers where slug = 'devops-engineer' limit 1),
  'DevOps Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in CS/IT or related field, B.Sc./MCA, or equivalent practical experience; certifications can support but do not replace hands-on skills.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in CS/IT or related field, B.Sc./MCA, or equivalent practical experience; certifications can support but do not replace hands-on skills.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'devops-engineer-linux' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'devops-engineer-linux' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'devops-engineer-git' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'devops-engineer-git' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'devops-engineer-docker' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'devops-engineer-docker' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'devops-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'devops-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Blockchain Developer (blockchain-developer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'blockchain-developer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Blockchain Developer',
  'Develops decentralized applications, smart contracts, and blockchain integrations.',
  'Design and test smart contracts, build dApps, integrate wallets and APIs, understand consensus and security, and audit code for common vulnerabilities.',
  'B.Tech/B.E. in CS/IT or related field is common; strong programming, cryptography, and distributed-systems knowledge is essential.',
  'Entry: ₹5–12 LPA · Experienced: ₹15–35+ LPA; niche and market-dependent, with significant volatility.',
  'Specialized opportunities in Web3, fintech, enterprise distributed systems, and blockchain infrastructure; hiring is cyclical.',
  ARRAY['Programming', 'Cryptography Basics', 'Distributed Systems', 'Smart Contracts', 'Blockchain Security']::text[],
  ARRAY['JavaScript/TypeScript', 'Solidity', 'EVM', 'Smart Contract Testing', 'Web3 Libraries', 'Security']::text[],
  ARRAY['Specialized technical field', 'Combines systems, security, and application development', 'Open-source ecosystem']::text[],
  ARRAY['Market and funding cycles affect hiring', 'Smart-contract mistakes can be costly', 'Requires careful security practices']::text[],
  '[{"step":1,"title":"Strengthen programming and computer-science fundamentals","description":"","duration":""},{"step":2,"title":"Study cryptography and distributed systems","description":"","duration":""},{"step":3,"title":"Understand blocks, transactions, consensus, and wallets","description":"","duration":""},{"step":4,"title":"Learn an ecosystem such as Ethereum and Solidity","description":"","duration":""},{"step":5,"title":"Write and test small contracts on a test network","description":"","duration":""},{"step":6,"title":"Build a dApp with wallet and contract integration","description":"","duration":""},{"step":7,"title":"Learn contract security patterns and auditing basics","description":"","duration":""},{"step":8,"title":"Publish a secure demo project and seek internships or junior Web3 roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'blockchain-developer',
  (select id from careers where slug = 'blockchain-developer' limit 1),
  'Blockchain Developer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in CS/IT or related field is common; strong programming, cryptography, and distributed-systems knowledge is essential.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in CS/IT or related field is common; strong programming, cryptography, and distributed-systems knowledge is essential.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'blockchain-developer-javascript-typescript' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'blockchain-developer-javascript-typescript' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'blockchain-developer-solidity' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'blockchain-developer-solidity' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'blockchain-developer-evm' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'blockchain-developer-evm' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'blockchain-developer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'blockchain-developer' limit 1) and sort_order = 9);

-- Career & Roadmap: UI/UX Designer (ui-ux-designer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'ui-ux-designer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'UI/UX Designer',
  'Designs useful, accessible, and visually consistent digital experiences through research, interaction design, and interface design.',
  'Understand user needs, map journeys, create wireframes and prototypes, define visual systems, test usability, and collaborate with product and engineering teams.',
  'Any relevant degree can help; design, HCI, psychology, or engineering backgrounds are common. Portfolio and demonstrated process are central.',
  'Entry: ₹3–8 LPA · Mid: ₹10–22 LPA · Senior: ₹25+ LPA; depends on portfolio, product company, and specialization.',
  'Opportunities across SaaS, consumer apps, fintech, healthcare, and agencies; strong portfolios and product thinking matter.',
  ARRAY['Design Fundamentals', 'User Research', 'Information Architecture', 'Interaction Design', 'Prototyping & Usability']::text[],
  ARRAY['Figma', 'Wireframing', 'Prototyping', 'Design Systems', 'Accessibility', 'Usability Testing']::text[],
  ARRAY['Creative and analytical work', 'Can influence product quality directly', 'Portfolio-based entry paths']::text[],
  ARRAY['Feedback and iteration are constant', 'Visual polish alone is insufficient', 'Deadlines and stakeholder alignment']::text[],
  '[{"step":1,"title":"Study visual hierarchy, typography, color, and layout","description":"","duration":""},{"step":2,"title":"Learn user-centered design and accessibility","description":"","duration":""},{"step":3,"title":"Practice user interviews and persona/journey mapping","description":"","duration":""},{"step":4,"title":"Create wireframes and interaction flows","description":"","duration":""},{"step":5,"title":"Learn Figma components and prototyping","description":"","duration":""},{"step":6,"title":"Redesign a real workflow based on user problems","description":"","duration":""},{"step":7,"title":"Conduct usability tests and document findings","description":"","duration":""},{"step":8,"title":"Build 3 case studies and apply for UI/UX internships or junior roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'ui-ux-designer',
  (select id from careers where slug = 'ui-ux-designer' limit 1),
  'UI/UX Designer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'Any relevant degree can help; design, HCI, psychology, or engineering backgrounds are common. Portfolio and demonstrated process are central.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'Any relevant degree can help; design, HCI, psychology, or engineering backgrounds are common. Portfolio and demonstrated process are central.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'ui-ux-designer-figma' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'ui-ux-designer-figma' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'ui-ux-designer-wireframing' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'ui-ux-designer-wireframing' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'ui-ux-designer-prototyping' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'ui-ux-designer-prototyping' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'ui-ux-designer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'ui-ux-designer' limit 1) and sort_order = 9);

-- Career & Roadmap: Mobile App Developer (mobile-app-developer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'mobile-app-developer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Mobile App Developer',
  'Creates applications for Android, iOS, or cross-platform mobile devices.',
  'Build app screens and navigation, connect APIs, manage local data and state, test on devices, optimize performance, and publish releases.',
  'B.Tech/B.E. in CS/IT, B.Sc./MCA, or equivalent skills; a strong app portfolio is valuable.',
  'Entry: ₹4–9 LPA · Mid: ₹12–25 LPA · Senior: ₹30+ LPA; varies by platform and employer.',
  'Demand from product companies, startups, enterprise mobility, and service firms; cross-platform and native skills both have use.',
  ARRAY['Programming', 'Mobile UI', 'App Architecture', 'APIs & Storage', 'Testing and Release']::text[],
  ARRAY['Kotlin', 'Android SDK', 'Swift basics', 'Flutter or React Native', 'REST APIs', 'Local Storage', 'App Testing']::text[],
  ARRAY['Visible, portfolio-friendly projects', 'Large range of product domains', 'Native or cross-platform specialization']::text[],
  ARRAY['Device and OS fragmentation', 'App-store release and maintenance work', 'Performance and security constraints']::text[],
  '[{"step":1,"title":"Learn programming and object-oriented fundamentals","description":"","duration":""},{"step":2,"title":"Choose Android native, iOS native, or cross-platform development","description":"","duration":""},{"step":3,"title":"Learn layouts, navigation, and app lifecycle","description":"","duration":""},{"step":4,"title":"Connect REST APIs and manage application state","description":"","duration":""},{"step":5,"title":"Implement local storage and authentication safely","description":"","duration":""},{"step":6,"title":"Build and test a complete app on real or emulated devices","description":"","duration":""},{"step":7,"title":"Add accessibility, performance checks, and release documentation","description":"","duration":""},{"step":8,"title":"Publish a portfolio app and apply for mobile internships or junior roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'mobile-app-developer',
  (select id from careers where slug = 'mobile-app-developer' limit 1),
  'Mobile App Developer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in CS/IT, B.Sc./MCA, or equivalent skills; a strong app portfolio is valuable.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in CS/IT, B.Sc./MCA, or equivalent skills; a strong app portfolio is valuable.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'mobile-app-developer-kotlin' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'mobile-app-developer-kotlin' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'mobile-app-developer-android-sdk' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'mobile-app-developer-android-sdk' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'mobile-app-developer-swift-basics' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'mobile-app-developer-swift-basics' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mobile-app-developer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mobile-app-developer' limit 1) and sort_order = 9);

-- Career & Roadmap: Embedded Systems Engineer (embedded-systems-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'embedded-systems-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Embedded Systems Engineer',
  'Develops software and firmware that runs on microcontrollers and connected devices.',
  'Write firmware, interface sensors and peripherals, debug hardware/software behavior, manage timing and memory, and test device reliability.',
  'B.Tech/B.E. in ECE, EEE, E&I, CSE, or related engineering; practical electronics and C/C++ skills are important.',
  'Entry: ₹3.5–8 LPA · Mid: ₹10–22 LPA · Senior: ₹25+ LPA; varies by domain and hardware complexity.',
  'Applications in automotive, IoT, industrial automation, consumer electronics, aerospace, and medical devices.',
  ARRAY['Digital Electronics', 'Microcontrollers', 'C/C++', 'Communication Protocols', 'RTOS & Debugging']::text[],
  ARRAY['C', 'C++', 'MCU Architecture', 'GPIO', 'UART/I2C/SPI', 'RTOS', 'Oscilloscope/Debugger']::text[],
  ARRAY['Works at the hardware-software boundary', 'Strong industrial applications', 'Hands-on engineering']::text[],
  ARRAY['Hardware debugging can be slow', 'Resource and timing constraints', 'Safety and reliability requirements']::text[],
  '[{"step":1,"title":"Study basic electronics and digital logic","description":"","duration":""},{"step":2,"title":"Learn C and embedded programming conventions","description":"","duration":""},{"step":3,"title":"Understand microcontrollers, memory, interrupts, and timers","description":"","duration":""},{"step":4,"title":"Practice GPIO, ADC, PWM, UART, I2C, and SPI","description":"","duration":""},{"step":5,"title":"Build sensor-based firmware projects","description":"","duration":""},{"step":6,"title":"Learn debugging, testing, and basic RTOS concepts","description":"","duration":""},{"step":7,"title":"Document schematics, firmware, and measured behavior","description":"","duration":""},{"step":8,"title":"Seek embedded internships, lab projects, or entry-level firmware roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'embedded-systems-engineer',
  (select id from careers where slug = 'embedded-systems-engineer' limit 1),
  'Embedded Systems Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in ECE, EEE, E&I, CSE, or related engineering; practical electronics and C/C++ skills are important.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in ECE, EEE, E&I, CSE, or related engineering; practical electronics and C/C++ skills are important.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'embedded-systems-engineer-c' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'embedded-systems-engineer-c' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'embedded-systems-engineer-c++' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'embedded-systems-engineer-c++' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'embedded-systems-engineer-mcu-architecture' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'embedded-systems-engineer-mcu-architecture' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'embedded-systems-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Electronics & Communication Engineer (electronics-communication-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'electronics-communication-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Electronics & Communication Engineer',
  'Designs, tests, and maintains electronic circuits, communication systems, and signal-processing applications.',
  'Work with analog/digital circuits, RF and communication systems, signal processing, PCB design, instrumentation, or embedded hardware depending on specialization.',
  'B.Tech/B.E. in ECE or Electronics/Telecommunication; diploma and lateral-entry routes may also apply.',
  'Entry: ₹3–8 LPA · Mid: ₹9–20 LPA · Senior/specialist: ₹25+ LPA; sector-dependent.',
  'Opportunities in telecom, semiconductor design, embedded products, defense, instrumentation, and electronics manufacturing.',
  ARRAY['Circuit Theory', 'Analog & Digital Electronics', 'Signals and Systems', 'Communication Systems', 'PCB & Testing']::text[],
  ARRAY['Circuit Analysis', 'Digital Logic', 'Signals', 'RF Basics', 'PCB Design', 'Embedded C', 'Lab Instruments']::text[],
  ARRAY['Multiple specialization paths', 'Strong hardware and communications foundation', 'Can move into embedded or semiconductor roles']::text[],
  ARRAY['Core theory can be demanding', 'Some roles require lab or site work', 'Specialized equipment and tools may be costly']::text[],
  '[{"step":1,"title":"Build mathematics, physics, and circuit foundations","description":"","duration":""},{"step":2,"title":"Complete an ECE/electronics degree or equivalent route","description":"","duration":""},{"step":3,"title":"Study analog, digital, and semiconductor basics","description":"","duration":""},{"step":4,"title":"Learn signals, systems, and communication principles","description":"","duration":""},{"step":5,"title":"Practice circuit simulation and PCB design","description":"","duration":""},{"step":6,"title":"Complete a lab project involving communication, sensing, or embedded hardware","description":"","duration":""},{"step":7,"title":"Learn measurement, troubleshooting, and technical documentation","description":"","duration":""},{"step":8,"title":"Apply to electronics, telecom, embedded, or hardware internships","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'electronics-communication-engineer',
  (select id from careers where slug = 'electronics-communication-engineer' limit 1),
  'Electronics & Communication Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in ECE or Electronics/Telecommunication; diploma and lateral-entry routes may also apply.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in ECE or Electronics/Telecommunication; diploma and lateral-entry routes may also apply.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'electronics-communication-engineer-circuit-analysis' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'electronics-communication-engineer-circuit-analysis' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'electronics-communication-engineer-digital-logic' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'electronics-communication-engineer-digital-logic' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'electronics-communication-engineer-signals' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'electronics-communication-engineer-signals' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electronics-communication-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Mechanical Engineer (mechanical-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'mechanical-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Mechanical Engineer',
  'Designs, analyzes, manufactures, and maintains mechanical systems and products.',
  'Create CAD models and drawings, analyze loads and motion, select materials, support manufacturing, test prototypes, and improve product performance.',
  'B.Tech/B.E. or diploma in Mechanical Engineering; specialization may require postgraduate study or certifications.',
  'Entry: ₹3–7 LPA · Mid: ₹8–18 LPA · Senior/specialist: ₹22+ LPA; varies by industry and location.',
  'Work in manufacturing, automotive, energy, aerospace, HVAC, product design, and industrial operations.',
  ARRAY['Engineering Mechanics', 'Thermodynamics', 'Materials', 'Manufacturing', 'CAD/CAE']::text[],
  ARRAY['CAD', 'SolidWorks/Creo/AutoCAD', 'Engineering Drawing', 'FEA Basics', 'Manufacturing Processes', 'GD&T']::text[],
  ARRAY['Broad industrial relevance', 'Tangible product and design work', 'Multiple specialization options']::text[],
  ARRAY['Plant or site work in some roles', 'Manufacturing cycles affect hiring', 'Requires precision and safety awareness']::text[],
  '[{"step":1,"title":"Strengthen mathematics, physics, and drawing skills","description":"","duration":""},{"step":2,"title":"Complete a mechanical degree or diploma route","description":"","duration":""},{"step":3,"title":"Study mechanics, materials, thermodynamics, and manufacturing","description":"","duration":""},{"step":4,"title":"Learn a CAD tool and engineering drawing standards","description":"","duration":""},{"step":5,"title":"Practice design calculations and basic simulation","description":"","duration":""},{"step":6,"title":"Build a design or manufacturing project with drawings and BOM","description":"","duration":""},{"step":7,"title":"Learn quality, safety, and production fundamentals","description":"","duration":""},{"step":8,"title":"Complete industrial training and apply for design, production, or maintenance roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'mechanical-engineer',
  (select id from careers where slug = 'mechanical-engineer' limit 1),
  'Mechanical Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. or diploma in Mechanical Engineering; specialization may require postgraduate study or certifications.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. or diploma in Mechanical Engineering; specialization may require postgraduate study or certifications.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'mechanical-engineer-cad' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'mechanical-engineer-cad' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'mechanical-engineer-solidworks-creo-autocad' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'mechanical-engineer-solidworks-creo-autocad' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'mechanical-engineer-engineering-drawing' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'mechanical-engineer-engineering-drawing' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'mechanical-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'mechanical-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Civil Engineer (civil-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'civil-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Civil Engineer',
  'Plans, designs, constructs, and maintains buildings and infrastructure.',
  'Prepare drawings and estimates, analyze structures, coordinate construction, inspect quality, manage materials and schedules, and follow safety and building codes.',
  'B.Tech/B.E. or diploma in Civil Engineering; professional roles may require relevant experience and local approvals.',
  'Entry: ₹3–7 LPA · Mid: ₹8–18 LPA · Senior/project specialist: ₹22+ LPA; varies by project and employer.',
  'Infrastructure, housing, transport, water, and urban development create public- and private-sector opportunities.',
  ARRAY['Engineering Drawing', 'Surveying', 'Structural Analysis', 'Geotechnical Engineering', 'Construction Management']::text[],
  ARRAY['AutoCAD', 'Surveying', 'Estimation', 'RCC/Steel Basics', 'BIM', 'Quality & Safety']::text[],
  ARRAY['Contributes to essential infrastructure', 'Government and private-sector pathways', 'Site and design specializations']::text[],
  ARRAY['Site conditions and travel can be demanding', 'Project schedules and safety responsibility', 'Construction cycles influence employment']::text[],
  '[{"step":1,"title":"Build mathematics, physics, and drawing foundations","description":"","duration":""},{"step":2,"title":"Complete a civil degree or diploma route","description":"","duration":""},{"step":3,"title":"Study surveying, materials, and structural fundamentals","description":"","duration":""},{"step":4,"title":"Learn AutoCAD and construction drawings","description":"","duration":""},{"step":5,"title":"Practice quantity estimation and project planning","description":"","duration":""},{"step":6,"title":"Complete a site, structural, or BIM-based academic project","description":"","duration":""},{"step":7,"title":"Learn quality control, codes, and site safety","description":"","duration":""},{"step":8,"title":"Pursue internship/site training and apply for junior civil roles or relevant exams","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'civil-engineer',
  (select id from careers where slug = 'civil-engineer' limit 1),
  'Civil Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. or diploma in Civil Engineering; professional roles may require relevant experience and local approvals.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. or diploma in Civil Engineering; professional roles may require relevant experience and local approvals.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'civil-engineer-autocad' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'civil-engineer-autocad' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'civil-engineer-surveying' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'civil-engineer-surveying' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'civil-engineer-estimation' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'civil-engineer-estimation' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'civil-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'civil-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Electrical Engineer (electrical-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'electrical-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Electrical Engineer',
  'Designs, operates, and maintains electrical power systems, machines, and control equipment.',
  'Work on power generation and distribution, electrical machines, protection systems, wiring design, energy systems, testing, or industrial controls.',
  'B.Tech/B.E. or diploma in Electrical Engineering; regulated/site work may require applicable authorization and safety training.',
  'Entry: ₹3.5–8 LPA · Mid: ₹9–20 LPA · Senior/specialist: ₹25+ LPA; sector-dependent.',
  'Power, renewables, utilities, manufacturing, building services, EVs, and automation support demand.',
  ARRAY['Circuit Theory', 'Electrical Machines', 'Power Systems', 'Protection & Control', 'Renewable Energy']::text[],
  ARRAY['Circuit Analysis', 'Electrical Machines', 'Power System Basics', 'PLC Basics', 'Electrical CAD', 'Safety']::text[],
  ARRAY['Essential infrastructure field', 'Utility, industry, and renewable pathways', 'Strong foundation for automation and power electronics']::text[],
  ARRAY['Safety-critical work', 'Site/shift duties in some jobs', 'Regulatory and technical standards must be followed']::text[],
  '[{"step":1,"title":"Study mathematics, physics, and electrical fundamentals","description":"","duration":""},{"step":2,"title":"Complete an electrical degree or diploma route","description":"","duration":""},{"step":3,"title":"Learn circuit theory and electrical machines","description":"","duration":""},{"step":4,"title":"Study power generation, transmission, and distribution","description":"","duration":""},{"step":5,"title":"Understand protection, control, and electrical safety","description":"","duration":""},{"step":6,"title":"Practice CAD, simulation, or PLC-based lab work","description":"","duration":""},{"step":7,"title":"Complete a power, automation, or renewable-energy project","description":"","duration":""},{"step":8,"title":"Gain industrial training and apply to utilities, EPC, or electrical engineering roles","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'electrical-engineer',
  (select id from careers where slug = 'electrical-engineer' limit 1),
  'Electrical Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. or diploma in Electrical Engineering; regulated/site work may require applicable authorization and safety training.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. or diploma in Electrical Engineering; regulated/site work may require applicable authorization and safety training.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'electrical-engineer-circuit-analysis' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'electrical-engineer-circuit-analysis' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'electrical-engineer-electrical-machines' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'electrical-engineer-electrical-machines' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'electrical-engineer-power-system-basics' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'electrical-engineer-power-system-basics' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'electrical-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'electrical-engineer' limit 1) and sort_order = 9);

-- Career & Roadmap: Robotics Engineer (robotics-engineer)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'robotics-engineer',
  (select id from career_categories where slug in ('tech-software', 'technology-engineering') order by sort_order asc limit 1),
  'Robotics Engineer',
  'Integrates mechanical design, electronics, control, and software to build robots and autonomous systems.',
  'Develop robot mechanisms, sensors, actuators, control algorithms, embedded software, perception, and simulation; test integrated systems in real environments.',
  'B.Tech/B.E. in Robotics, Mechatronics, ECE, Mechanical, EEE, or CS; specialized roles may favor postgraduate study.',
  'Entry: ₹4–10 LPA · Mid: ₹12–25 LPA · Senior/specialist: ₹30+ LPA; depends on robotics domain and research depth.',
  'Growing applications in manufacturing, logistics, agriculture, healthcare, drones, and research, though openings are specialized.',
  ARRAY['Mechanics & Mechatronics', 'Electronics', 'Control Systems', 'Programming', 'Robotics & Perception']::text[],
  ARRAY['Python/C++', 'ROS/ROS 2', 'Kinematics', 'Sensors & Actuators', 'Control', 'Computer Vision', 'Simulation']::text[],
  ARRAY['Multidisciplinary and innovative', 'Strong research and industrial applications', 'Projects demonstrate integrated ability']::text[],
  ARRAY['Requires breadth across several disciplines', 'Hardware prototyping can be expensive', 'Specialized entry-level openings']::text[],
  '[{"step":1,"title":"Build mathematics, physics, and programming foundations","description":"","duration":""},{"step":2,"title":"Choose a relevant engineering degree and robotics electives","description":"","duration":""},{"step":3,"title":"Study mechanics, electronics, and control systems","description":"","duration":""},{"step":4,"title":"Learn Python/C++ and sensor-actuator interfaces","description":"","duration":""},{"step":5,"title":"Practice robot kinematics and simulation","description":"","duration":""},{"step":6,"title":"Learn ROS/ROS 2 and build a mobile or manipulator robot project","description":"","duration":""},{"step":7,"title":"Integrate perception, control, and safety testing","description":"","duration":""},{"step":8,"title":"Document results and apply for robotics, automation, or research internships","description":"","duration":""}]'::jsonb,
  '[{"type":"platform","title":"NPTEL / SWAYAM","provider_or_author":"IITs / Government of India","url":"https://swayam.gov.in","description":"University-level courses and technical foundations; certification may involve a fee.","is_free":true},{"type":"platform","title":"National Career Service","provider_or_author":"Ministry of Labour & Employment, Government of India","url":"https://www.ncs.gov.in","description":"Indian career information and employment services.","is_free":true},{"type":"platform","title":"Skill India Digital Hub","provider_or_author":"Government of India","url":"https://www.skillindiadigital.gov.in","description":"Explore vocational and industry-oriented learning opportunities.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"NPTEL / SWAYAM technical courses","url":"https://swayam.gov.in"},{"type":"job","title":"National Career Service job and career portal","url":"https://www.ncs.gov.in"}]'::jsonb,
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
  'robotics-engineer',
  (select id from careers where slug = 'robotics-engineer' limit 1),
  'Robotics Engineer Career Roadmap',
  'India-focused pathway from school foundations through relevant education, role-specific skills, portfolio work, practical experience, and early-career recruitment.',
  'college',
  '12–24 Months of focused preparation alongside the relevant degree; duration varies by route and specialization',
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
  title = 'Build Mathematics and Science Foundations',
  description = 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.',
  skill_id = null,
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = 'Class 11–12 / 1–2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics and Science Foundations', 'Strengthen mathematics, physics, logical reasoning, and digital literacy; select a suitable school stream for the intended engineering pathway.', null, '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, 'Class 11–12 / 1–2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Plan Engineering Admission',
  description = 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.',
  skill_id = null,
  resources = '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months where applicable',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Plan Engineering Admission', 'Check JEE Main, state engineering entrance/CET, or institution-specific admission rules and eligibility for the selected degree.', null, '[{"title":"National Testing Agency","url":"https://nta.ac.in","type":"platform"}]'::jsonb, '6–12 Months where applicable', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Complete a Relevant Degree or Diploma',
  description = 'B.Tech/B.E. in Robotics, Mechatronics, ECE, Mechanical, EEE, or CS; specialized roles may favor postgraduate study.',
  skill_id = null,
  resources = '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years for B.Tech/B.E.; diploma route varies',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'college', 3, 'education'::roadmap_step_kind, 'Complete a Relevant Degree or Diploma', 'B.Tech/B.E. in Robotics, Mechatronics, ECE, Mechanical, EEE, or CS; specialized roles may favor postgraduate study.', null, '[{"title":"AICTE","url":"https://www.aicte-india.org","type":"platform"}]'::jsonb, '3–4 Years for B.Tech/B.E.; diploma route varies', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Core Technical Fundamentals',
  description = 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.',
  skill_id = (select id from skills where slug = 'robotics-engineer-python-c++' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Core Technical Fundamentals', 'Study the foundational subjects for this career and solve practice problems or lab exercises regularly.', (select id from skills where slug = 'robotics-engineer-python-c++' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Role-Specific Tools and Skills',
  description = 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.',
  skill_id = (select id from skills where slug = 'robotics-engineer-ros-ros-2' limit 1),
  resources = '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Role-Specific Tools and Skills', 'Use the relevant programming languages, design tools, engineering software, or platforms through guided practical work.', (select id from skills where slug = 'robotics-engineer-ros-ros-2' limit 1), '[{"title":"Skill India Digital Hub","url":"https://www.skillindiadigital.gov.in","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Applied Problem-Solving Ability',
  description = 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.',
  skill_id = (select id from skills where slug = 'robotics-engineer-kinematics' limit 1),
  resources = '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Applied Problem-Solving Ability', 'Practice debugging, analysis, testing, design, simulation, or troubleshooting relevant to the role.', (select id from skills where slug = 'robotics-engineer-kinematics' limit 1), '[{"title":"NPTEL / SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete a Demonstrable Career Project',
  description = 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.',
  skill_id = null,
  resources = '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–3 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete a Demonstrable Career Project', 'Build or analyze a realistic project, document decisions and results, and share a portfolio or technical report.', null, '[{"title":"GitHub","url":"https://github.com","type":"platform"}]'::jsonb, '1–3 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Industry or Research Experience',
  description = 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Industry or Research Experience', 'Apply for internships, industrial training, research assistance, or supervised project work aligned with the career.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 8);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Prepare and Apply for Entry-Level Roles',
  description = 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 9;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'robotics-engineer' limit 1), 'early_career', 9, 'job'::roadmap_step_kind, 'Prepare and Apply for Entry-Level Roles', 'Prepare a focused resume, practice technical and behavioral interviews, and apply for graduate, trainee, or junior positions.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–4 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'robotics-engineer' limit 1) and sort_order = 9);

commit;
