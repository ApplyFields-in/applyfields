-- Seed 12 additional AI/Data/DevOps/App skills (bringing total guide skills to 28)
-- plus the Commerce, Finance & Business category, 6 careers, 6 roadmaps, and 48 roadmap steps.
-- Safe to re-run (idempotent upsert/update without deleting user progress).

begin;

-- 1. Upsert 12 new skill guide entries into public.skills
insert into skills (slug, name, kind, description) values
  ('machine-learning', 'Machine Learning', 'technical'::skill_kind, 'Learns patterns from data to make predictions or decisions.'),
  ('deep-learning', 'Deep Learning', 'technical'::skill_kind, 'Uses multilayer neural networks to learn representations from data.'),
  ('data-science', 'Data Science', 'technical'::skill_kind, 'Combines data preparation, statistics, visualization, and computation to answer practical questions.'),
  ('generative-ai-llms', 'Generative AI & Large Language Models', 'technical'::skill_kind, 'Applies generative models to create and transform text, images, audio, and other content.'),
  ('ai-agents-automation', 'AI Agents & Automation', 'technical'::skill_kind, 'Builds workflows that use models, tools, and control logic for multi-step tasks.'),
  ('rag-ai-infrastructure', 'RAG & AI Infrastructure', 'technical'::skill_kind, 'Connects language models to external knowledge through retrieval and production infrastructure.'),
  ('computer-vision', 'Computer Vision', 'technical'::skill_kind, 'Extracts useful information from images and video.'),
  ('mobile-development', 'Mobile Development', 'technical'::skill_kind, 'Creates apps for phones and tablets with platform-aware interfaces and services.'),
  ('desktop-development', 'Desktop Development', 'technical'::skill_kind, 'Builds installable applications for desktop operating systems.'),
  ('3d-interactive-web-development', '3D & Interactive Web Development', 'technical'::skill_kind, 'Creates interactive browser experiences using 3D graphics, animation, and web APIs.'),
  ('devops-infrastructure', 'DevOps & Infrastructure', 'technical'::skill_kind, 'Automates and operates systems that build, deploy, scale, and monitor software.'),
  ('tools-technologies', 'Tools & Technologies', 'technical'::skill_kind, 'Builds fluency with tools used to build, inspect, and collaborate on software.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 2. Ensure Commerce, Finance & Business roadmap skills exist in public.skills
insert into skills (slug, name, kind, description) values
  ('accounting-fundamentals', 'Accounting Fundamentals', 'domain'::skill_kind, 'Learn journal entries, ledgers, trial balance, financial statements, and basic accounting principles.'),
  ('taxation-and-audit', 'Taxation And Audit', 'domain'::skill_kind, 'Practice tax computation, GST concepts, audit documentation, compliance workflows, and professional ethics.'),
  ('company-law-basics', 'Company Law Basics', 'domain'::skill_kind, 'Study legal terminology, company structures, contracts, and core Companies Act concepts.'),
  ('corporate-governance-compliance', 'Corporate Governance Compliance', 'domain'::skill_kind, 'Learn board processes, minutes, statutory registers, annual filings, and compliance calendars.'),
  ('cost-accounting', 'Cost Accounting', 'domain'::skill_kind, 'Learn cost classification, cost sheets, overhead allocation, and marginal costing.'),
  ('budgeting-variance-analysis', 'Budgeting Variance Analysis', 'domain'::skill_kind, 'Build budgets, compare actuals with plans, explain variances, and track operating metrics.'),
  ('excel-financial-modeling', 'Excel Financial Modeling', 'technical'::skill_kind, 'Use spreadsheets, formulas, pivot tables, and basic integrated financial models for analysis.'),
  ('financial-statement-analysis', 'Financial Statement Analysis', 'domain'::skill_kind, 'Read income statements, balance sheets, cash-flow statements, and key financial ratios.'),
  ('excel-for-finance', 'Excel For Finance', 'technical'::skill_kind, 'Use formulas, lookups, pivot tables, charts, and clean financial data workflows.'),
  ('financial-modeling-valuation', 'Financial Modeling Valuation', 'domain'::skill_kind, 'Create forecasts, discounted cash-flow models, comparable-company analysis, and scenario models.'),
  ('accounting-corporate-finance', 'Accounting Corporate Finance', 'domain'::skill_kind, 'Understand financial statements, capital structure, cash flows, and funding instruments.'),
  ('investment-banking-valuation-modeling', 'Investment Banking Valuation Modeling', 'domain'::skill_kind, 'Build DCF, comparable-company, precedent-transaction, and merger-model fundamentals.'),
  ('excel-powerpoint-finance', 'Excel Powerpoint Finance', 'technical'::skill_kind, 'Create accurate spreadsheet models and concise, professional transaction presentations.'),
  ('business-requirements-analysis', 'Business Requirements Analysis', 'domain'::skill_kind, 'Practice stakeholder interviews, requirement specifications, user stories, and acceptance criteria.'),
  ('excel-sql-business-analysis', 'Excel SQL Business Analysis', 'technical'::skill_kind, 'Clean, join, summarize, and validate business data using spreadsheets and SQL queries.'),
  ('process-modeling-agile', 'Process Modeling Agile', 'domain'::skill_kind, 'Create as-is and to-be process maps, understand BPMN basics, and work with Scrum artifacts.'),
  ('power-bi-business-dashboards', 'Power BI Business Dashboards', 'technical'::skill_kind, 'Use Power BI or similar tools to create a dashboard and explain business implications of the data.')
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  description = excluded.description;

-- 3. Upsert career category: Commerce, Finance & Business
insert into career_categories (slug, name, description, icon, sort_order) values
  ('commerce-finance-business', 'Commerce, Finance & Business', 'Chartered Accountancy, Company Secretary, Cost Management, Financial Analysis, Investment Banking, and Business Analysis careers in India.', 'Briefcase', 7)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Career & Roadmap: Chartered Accountant (CA) (chartered-accountant-ca)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'chartered-accountant-ca',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Chartered Accountant (CA)',
  'Chartered Accountants in India work in audit, taxation, accounting, financial reporting, and advisory services. They qualify through the Institute of Chartered Accountants of India (ICAI) and can work in firms, companies, banks, or independently.',
  'A CA''s daily work may include statutory and internal audits, preparing and reviewing financial statements, GST and income-tax compliance, financial controls, risk assessment, and advising clients on business decisions. In audit firms, work can involve client visits and seasonal deadlines; in corporates, CAs often support finance, controllership, taxation, and compliance teams.',
  'Class 12 (any stream, subject to ICAI eligibility) followed by the ICAI CA Foundation, Intermediate, and Final route; graduates may be eligible for the Direct Entry route under ICAI rules.',
  'Newly qualified: approximately ₹7–12 LPA · Experienced (3–6 yrs): ₹12–25 LPA · Senior / leadership: ₹25–50+ LPA; varies by role, city, firm, and specialization.',
  'Opportunities across audit and consulting firms, banks, manufacturing, IT services, and corporate finance teams in Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, and other business hubs.',
  ARRAY['Accounting', 'Auditing', 'Taxation', 'Corporate & Business Laws', 'Financial Reporting', 'Costing & Financial Management']::text[],
  ARRAY['Accounting Standards', 'Income Tax & GST', 'Audit Procedures', 'Financial Analysis', 'Excel']::text[],
  ARRAY['Recognized professional qualification', 'Broad career options across industries', 'Can build an independent practice']::text[],
  ARRAY['Rigorous multi-stage examinations', 'Long qualification timeline', 'Busy-season workload and tight deadlines']::text[],
  '[{"step":1,"title":"Complete Class 12","description":"Build a foundation in accounting, mathematics, business studies, or economics where available; students from eligible streams can pursue CA.","duration":"2 Years"}]'::jsonb,
  '[{"type":"platform","title":"ICAI Student Resources","provider_or_author":"Institute of Chartered Accountants of India","url":"https://www.icai.org","description":"Official announcements, study resources, and qualification information.","is_free":true},{"type":"course","title":"SWAYAM Finance and Accounting Courses","provider_or_author":"SWAYAM / Government of India","url":"https://swayam.gov.in","description":"Online courses that can supplement accounting and finance foundations.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"ICAI CA Foundation / Intermediate / Final","url":"https://www.icai.org"}]'::jsonb,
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
  'chartered-accountant-ca',
  (select id from careers where slug = 'chartered-accountant-ca' limit 1),
  'Chartered Accountant Qualification & Career Roadmap',
  'Progress from school-level commerce foundations through ICAI examinations, practical training, qualification, and early professional roles.',
  'school',
  'Typically 4–5+ Years after Class 12; duration varies with exam attempts and training rules',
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
  title = 'Complete Class 11–12',
  description = 'Complete Class 12 in an eligible stream and build basic familiarity with accounting, business, and economics.',
  skill_id = null,
  resources = '[{"title":"CBSE Academic","url":"https://cbseacademic.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 11–12', 'Complete Class 12 in an eligible stream and build basic familiarity with accounting, business, and economics.', null, '[{"title":"CBSE Academic","url":"https://cbseacademic.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Register for CA Foundation',
  description = 'Check ICAI registration, eligibility, syllabus, and examination dates; prepare for the Foundation examination.',
  skill_id = null,
  resources = '[{"title":"ICAI Official Website","url":"https://www.icai.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–9 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Register for CA Foundation', 'Check ICAI registration, eligibility, syllabus, and examination dates; prepare for the Foundation examination.', null, '[{"title":"ICAI Official Website","url":"https://www.icai.org","type":"platform"}]'::jsonb, '6–9 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Build Accounting Fundamentals',
  description = 'Learn journal entries, ledgers, trial balance, financial statements, and basic accounting principles.',
  skill_id = (select id from skills where slug = 'accounting-fundamentals' limit 1),
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Build Accounting Fundamentals', 'Learn journal entries, ledgers, trial balance, financial statements, and basic accounting principles.', (select id from skills where slug = 'accounting-fundamentals' limit 1), '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CA Intermediate',
  description = 'Prepare for the applicable ICAI Intermediate groups and complete required course and training formalities.',
  skill_id = null,
  resources = '[{"title":"ICAI","url":"https://www.icai.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '8–12 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'college', 4, 'exam'::roadmap_step_kind, 'Clear CA Intermediate', 'Prepare for the applicable ICAI Intermediate groups and complete required course and training formalities.', null, '[{"title":"ICAI","url":"https://www.icai.org","type":"platform"}]'::jsonb, '8–12 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Practical Training',
  description = 'Undertake ICAI-prescribed practical training under an eligible practicing CA or organization, following current ICAI regulations.',
  skill_id = null,
  resources = '[{"title":"ICAI Training Information","url":"https://www.icai.org","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed by ICAI',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'college', 5, 'internship'::roadmap_step_kind, 'Complete Practical Training', 'Undertake ICAI-prescribed practical training under an eligible practicing CA or organization, following current ICAI regulations.', null, '[{"title":"ICAI Training Information","url":"https://www.icai.org","type":"platform"}]'::jsonb, 'As prescribed by ICAI', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Taxation and Audit Practice',
  description = 'Practice tax computation, GST concepts, audit documentation, compliance workflows, and professional ethics.',
  skill_id = (select id from skills where slug = 'taxation-and-audit' limit 1),
  resources = '[{"title":"Income Tax Department","url":"https://www.incometax.gov.in","type":"platform"},{"title":"GST Portal","url":"https://www.gst.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Learn Taxation and Audit Practice', 'Practice tax computation, GST concepts, audit documentation, compliance workflows, and professional ethics.', (select id from skills where slug = 'taxation-and-audit' limit 1), '[{"title":"Income Tax Department","url":"https://www.incometax.gov.in","type":"platform"},{"title":"GST Portal","url":"https://www.gst.gov.in","type":"platform"}]'::jsonb, '6–12 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CA Final and Complete Requirements',
  description = 'Pass the CA Final examinations and fulfill applicable ICAI course, training, and membership requirements.',
  skill_id = null,
  resources = '[{"title":"ICAI","url":"https://www.icai.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12+ Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'college', 7, 'exam'::roadmap_step_kind, 'Clear CA Final and Complete Requirements', 'Pass the CA Final examinations and fulfill applicable ICAI course, training, and membership requirements.', null, '[{"title":"ICAI","url":"https://www.icai.org","type":"platform"}]'::jsonb, '6–12+ Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Start as a Qualified CA',
  description = 'Apply for roles in audit, taxation, financial reporting, internal controls, consulting, or corporate finance.',
  skill_id = null,
  resources = '[{"title":"ICAI Placement Portal","url":"https://www.icai.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Start as a Qualified CA', 'Apply for roles in audit, taxation, financial reporting, internal controls, consulting, or corporate finance.', null, '[{"title":"ICAI Placement Portal","url":"https://www.icai.org","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'chartered-accountant-ca' limit 1) and sort_order = 8);

-- Career & Roadmap: Company Secretary (CS) (company-secretary-cs)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'company-secretary-cs',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Company Secretary (CS)',
  'A Company Secretary helps organizations comply with corporate law, governance, and regulatory requirements in India. The professional qualification is administered by the Institute of Company Secretaries of India (ICSI).',
  'CS professionals prepare for board and shareholder meetings, maintain statutory registers and filings, advise directors on Companies Act and SEBI-related compliance, and support corporate governance and secretarial audits. They work in listed companies, startups, law and consulting firms, and can practice independently subject to applicable rules.',
  'Class 12 or graduation followed by the applicable ICSI CSEET / Executive / Professional pathway; exemptions and entry rules depend on current ICSI regulations.',
  'Entry: approximately ₹4–8 LPA · Mid (3–6 yrs): ₹8–18 LPA · Senior: ₹18–35+ LPA; varies by company, location, and compliance specialization.',
  'Demand in corporate headquarters, listed companies, consulting firms, and legal-compliance teams, especially in Mumbai, Delhi NCR, Bengaluru, Hyderabad, and Chennai.',
  ARRAY['Company Law', 'Corporate Governance', 'Securities Laws', 'Compliance Management', 'Drafting & Secretarial Practice']::text[],
  ARRAY['Companies Act', 'Board Meeting Compliance', 'MCA Filings', 'Legal Drafting', 'Corporate Governance']::text[],
  ARRAY['Specialized professional identity', 'Strong relevance to corporate governance', 'Career path to compliance and legal leadership']::text[],
  ARRAY['Detailed and frequently updated regulations', 'Exam-intensive qualification', 'High responsibility for deadlines and filings']::text[],
  '[{"step":1,"title":"Complete Class 12 or Eligible Graduation","description":"Meet current ICSI entry requirements and select the appropriate CS entry route.","duration":"2–3 Years"}]'::jsonb,
  '[{"type":"platform","title":"ICSI Official Resources","provider_or_author":"Institute of Company Secretaries of India","url":"https://www.icsi.edu","description":"Official qualification, syllabus, registration, and student resources.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"ICSI CSEET / Executive / Professional","url":"https://www.icsi.edu"}]'::jsonb,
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
  'company-secretary-cs',
  (select id from careers where slug = 'company-secretary-cs' limit 1),
  'Company Secretary Qualification Roadmap',
  'Build legal and governance foundations, complete the applicable ICSI stages and training, then enter corporate compliance or governance roles.',
  'school',
  '3–5+ Years, depending on entry route and exam progress',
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
  title = 'Complete Class 12',
  description = 'Complete Class 12 in any eligible stream and develop reading, writing, and business-law awareness.',
  skill_id = null,
  resources = '[{"title":"CBSE Academic","url":"https://cbseacademic.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 12', 'Complete Class 12 in any eligible stream and develop reading, writing, and business-law awareness.', null, '[{"title":"CBSE Academic","url":"https://cbseacademic.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Enter the ICSI CS Programme',
  description = 'Check current CSEET and registration requirements or eligible graduate entry provisions on ICSI.',
  skill_id = null,
  resources = '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Enter the ICSI CS Programme', 'Check current CSEET and registration requirements or eligible graduate entry provisions on ICSI.', null, '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Business and Company Law Basics',
  description = 'Study legal terminology, company structures, contracts, and core Companies Act concepts.',
  skill_id = (select id from skills where slug = 'company-law-basics' limit 1),
  resources = '[{"title":"India Code","url":"https://www.indiacode.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Learn Business and Company Law Basics', 'Study legal terminology, company structures, contracts, and core Companies Act concepts.', (select id from skills where slug = 'company-law-basics' limit 1), '[{"title":"India Code","url":"https://www.indiacode.nic.in","type":"platform"}]'::jsonb, '3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CS Executive',
  description = 'Prepare for and pass the applicable ICSI Executive modules.',
  skill_id = null,
  resources = '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb,
  estimated_duration_text = '6–12 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'college', 4, 'exam'::roadmap_step_kind, 'Clear CS Executive', 'Prepare for and pass the applicable ICSI Executive modules.', null, '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb, '6–12 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Practice Governance and Compliance',
  description = 'Learn board processes, minutes, statutory registers, annual filings, and compliance calendars.',
  skill_id = (select id from skills where slug = 'corporate-governance-compliance' limit 1),
  resources = '[{"title":"MCA Portal","url":"https://www.mca.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '4–6 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Practice Governance and Compliance', 'Learn board processes, minutes, statutory registers, annual filings, and compliance calendars.', (select id from skills where slug = 'corporate-governance-compliance' limit 1), '[{"title":"MCA Portal","url":"https://www.mca.gov.in","type":"platform"}]'::jsonb, '4–6 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CS Professional',
  description = 'Complete the Professional programme and the training or other requirements applicable under ICSI rules.',
  skill_id = null,
  resources = '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb,
  estimated_duration_text = '8–12 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'college', 6, 'exam'::roadmap_step_kind, 'Clear CS Professional', 'Complete the Professional programme and the training or other requirements applicable under ICSI rules.', null, '[{"title":"ICSI","url":"https://www.icsi.edu","type":"platform"}]'::jsonb, '8–12 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Complete Prescribed Training',
  description = 'Complete the practical training and orientation requirements specified by ICSI at the time of enrollment.',
  skill_id = null,
  resources = '[{"title":"ICSI Training","url":"https://www.icsi.edu","type":"platform"}]'::jsonb,
  estimated_duration_text = 'As prescribed',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'college', 7, 'internship'::roadmap_step_kind, 'Complete Prescribed Training', 'Complete the practical training and orientation requirements specified by ICSI at the time of enrollment.', null, '[{"title":"ICSI Training","url":"https://www.icsi.edu","type":"platform"}]'::jsonb, 'As prescribed', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Join a Corporate Secretarial or Compliance Team',
  description = 'Start in secretarial, governance, regulatory compliance, or corporate legal operations.',
  skill_id = null,
  resources = '[{"title":"ICSI Career Resources","url":"https://www.icsi.edu","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'company-secretary-cs' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Join a Corporate Secretarial or Compliance Team', 'Start in secretarial, governance, regulatory compliance, or corporate legal operations.', null, '[{"title":"ICSI Career Resources","url":"https://www.icsi.edu","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'company-secretary-cs' limit 1) and sort_order = 8);

-- Career & Roadmap: Cost and Management Accountant (CMA) (cost-management-accountant-cma)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'cost-management-accountant-cma',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Cost and Management Accountant (CMA)',
  'Cost and Management Accountants analyze costs, budgets, profitability, and financial performance to support business decisions. In India, the professional qualification is offered by the Institute of Cost Accountants of India (ICMAI).',
  'A CMA may build product and service cost sheets, analyze manufacturing overheads, prepare budgets and forecasts, monitor variances, support pricing decisions, and improve cost controls. Roles span manufacturing, infrastructure, consulting, shared-service centers, and corporate FP&A teams.',
  'Class 12 or eligible graduation followed by the ICMAI Foundation / Intermediate / Final pathway, subject to current entry and exemption rules.',
  'Entry: approximately ₹5–9 LPA · Mid (3–6 yrs): ₹10–22 LPA · Senior: ₹22–40+ LPA; specialization and sector influence compensation.',
  'Useful in manufacturing, FMCG, infrastructure, energy, consulting, and financial planning teams across major Indian industrial and business hubs.',
  ARRAY['Cost Accounting', 'Management Accounting', 'Financial Management', 'Budgeting', 'Performance Analytics']::text[],
  ARRAY['Costing', 'Variance Analysis', 'Budgeting', 'Excel', 'Financial Modeling']::text[],
  ARRAY['Strong business decision-making focus', 'Applicable across many industries', 'Pathways into finance leadership']::text[],
  ARRAY['Professional exams require sustained preparation', 'Month-end and budget-cycle pressure', 'Some roles are concentrated in industrial sectors']::text[],
  '[{"step":1,"title":"Meet ICMAI Entry Requirements","description":"Complete Class 12 or eligible graduation and choose the correct ICMAI route.","duration":"2–3 Years"}]'::jsonb,
  '[{"type":"platform","title":"ICMAI Official Website","provider_or_author":"Institute of Cost Accountants of India","url":"https://icmai.in","description":"Official course, syllabus, examination, and student information.","is_free":true}]'::jsonb,
  '[{"type":"exam","title":"ICMAI CMA Foundation / Intermediate / Final","url":"https://icmai.in"}]'::jsonb,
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
  'cost-management-accountant-cma',
  (select id from careers where slug = 'cost-management-accountant-cma' limit 1),
  'CMA Qualification & Cost-Finance Roadmap',
  'Progress through ICMAI qualification stages while building practical costing, budgeting, analytics, and financial planning skills.',
  'school',
  '3–5+ Years depending on entry route and exam progress',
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
  title = 'Complete Class 12 or Eligible Graduation',
  description = 'Build commerce, mathematics, and business foundations and verify ICMAI eligibility.',
  skill_id = null,
  resources = '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Complete Class 12 or Eligible Graduation', 'Build commerce, mathematics, and business foundations and verify ICMAI eligibility.', null, '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb, '2–3 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'school',
  kind = 'exam'::roadmap_step_kind,
  title = 'Register for CMA Foundation or Direct Entry',
  description = 'Select the entry route permitted by current ICMAI rules and prepare for the applicable examination.',
  skill_id = null,
  resources = '[{"title":"ICMAI Student Portal","url":"https://icmai.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '4–8 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'school', 2, 'exam'::roadmap_step_kind, 'Register for CMA Foundation or Direct Entry', 'Select the entry route permitted by current ICMAI rules and prepare for the applicable examination.', null, '[{"title":"ICMAI Student Portal","url":"https://icmai.in","type":"platform"}]'::jsonb, '4–8 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Master Cost Accounting',
  description = 'Learn cost classification, cost sheets, overhead allocation, and marginal costing.',
  skill_id = (select id from skills where slug = 'cost-accounting' limit 1),
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Master Cost Accounting', 'Learn cost classification, cost sheets, overhead allocation, and marginal costing.', (select id from skills where slug = 'cost-accounting' limit 1), '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CMA Intermediate',
  description = 'Prepare for and pass the required ICMAI Intermediate groups.',
  skill_id = null,
  resources = '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '8–12 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'college', 4, 'exam'::roadmap_step_kind, 'Clear CMA Intermediate', 'Prepare for and pass the required ICMAI Intermediate groups.', null, '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb, '8–12 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Budgeting and Variance Analysis',
  description = 'Build budgets, compare actuals with plans, explain variances, and track operating metrics.',
  skill_id = (select id from skills where slug = 'budgeting-variance-analysis' limit 1),
  resources = '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Learn Budgeting and Variance Analysis', 'Build budgets, compare actuals with plans, explain variances, and track operating metrics.', (select id from skills where slug = 'budgeting-variance-analysis' limit 1), '[{"title":"SWAYAM","url":"https://swayam.gov.in","type":"platform"}]'::jsonb, '3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Develop Excel and Financial Modeling',
  description = 'Use spreadsheets, formulas, pivot tables, and basic integrated financial models for analysis.',
  skill_id = (select id from skills where slug = 'excel-financial-modeling' limit 1),
  resources = '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–4 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Develop Excel and Financial Modeling', 'Use spreadsheets, formulas, pivot tables, and basic integrated financial models for analysis.', (select id from skills where slug = 'excel-financial-modeling' limit 1), '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb, '2–4 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'exam'::roadmap_step_kind,
  title = 'Clear CMA Final and Training Requirements',
  description = 'Complete the final examinations and practical training requirements applicable under ICMAI rules.',
  skill_id = null,
  resources = '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '8–15 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'college', 7, 'exam'::roadmap_step_kind, 'Clear CMA Final and Training Requirements', 'Complete the final examinations and practical training requirements applicable under ICMAI rules.', null, '[{"title":"ICMAI","url":"https://icmai.in","type":"platform"}]'::jsonb, '8–15 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Start in Costing, FP&A, or Management Accounting',
  description = 'Apply for cost analyst, management accountant, budgeting, or financial planning roles.',
  skill_id = null,
  resources = '[{"title":"ICMAI Career Resources","url":"https://icmai.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Start in Costing, FP&A, or Management Accounting', 'Apply for cost analyst, management accountant, budgeting, or financial planning roles.', null, '[{"title":"ICMAI Career Resources","url":"https://icmai.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'cost-management-accountant-cma' limit 1) and sort_order = 8);

-- Career & Roadmap: Financial Analyst (financial-analyst)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'financial-analyst',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Financial Analyst',
  'Financial Analysts evaluate company performance, markets, and financial data to support investment, budgeting, or business decisions. In India, they work in banks, investment firms, consulting companies, fintechs, and corporate finance teams.',
  'Day-to-day work includes analyzing financial statements, building spreadsheet models, preparing forecasts, tracking business or market performance, and presenting insights to stakeholders. Depending on the role, analysts may focus on equity research, credit risk, corporate FP&A, valuation, or investment operations.',
  'B.Com, BBA, B.A./B.Sc Economics, BMS, or finance-related degree; MBA Finance, CFA, or other relevant credentials may help for specialized roles but are not universally mandatory.',
  'Entry: approximately ₹4–9 LPA · Mid (3–6 yrs): ₹10–25 LPA · Senior: ₹25–45+ LPA; investment and niche analytics roles may vary substantially.',
  'Opportunities in Mumbai, Bengaluru, Delhi NCR, Hyderabad, Pune, and Chennai across banking, fintech, consulting, and corporate finance.',
  ARRAY['Financial Statements', 'Excel', 'Financial Modeling', 'Valuation', 'Economics', 'Business Analytics']::text[],
  ARRAY['Financial Modeling', 'Excel', 'Accounting', 'Valuation', 'Power BI / SQL']::text[],
  ARRAY['Transferable analytical skills', 'Multiple finance specializations', 'Clear progression to finance manager or investment roles']::text[],
  ARRAY['High accuracy and deadline expectations', 'Competitive roles in investment research', 'Market-facing roles can involve long hours']::text[],
  '[{"step":1,"title":"Choose a Relevant Degree","description":"Study commerce, finance, economics, business, or a quantitatively strong related discipline.","duration":"3–4 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL Finance Courses","provider_or_author":"IITs / SWAYAM","url":"https://nptel.ac.in","description":"University-level finance and management courses.","is_free":true},{"type":"platform","title":"NSE Academy","provider_or_author":"National Stock Exchange of India","url":"https://www.nseindia.com","description":"Finance and capital-market learning resources; course fees may apply.","is_free":false}]'::jsonb,
  '[{"type":"course","title":"CFA Program (Optional Professional Credential)","url":"https://www.cfainstitute.org"}]'::jsonb,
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
  'financial-analyst',
  (select id from careers where slug = 'financial-analyst' limit 1),
  'Financial Analyst Career Roadmap',
  'Build accounting and quantitative foundations, learn spreadsheet modeling and valuation, create analysis projects, and enter a finance or analytics role.',
  'college',
  '12–24 Months alongside a 3–4 Year Degree',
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
  title = 'Build Commerce and Mathematics Foundations',
  description = 'Study accounting, economics, business studies, and mathematics or statistics where available.',
  skill_id = null,
  resources = '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Commerce and Mathematics Foundations', 'Study accounting, economics, business studies, and mathematics or statistics where available.', null, '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb, '2 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Earn a Relevant Undergraduate Degree',
  description = 'Pursue B.Com, BBA, economics, finance, or another relevant degree and learn core business concepts.',
  skill_id = null,
  resources = '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Earn a Relevant Undergraduate Degree', 'Pursue B.Com, BBA, economics, finance, or another relevant degree and learn core business concepts.', null, '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Understand Financial Statements',
  description = 'Read income statements, balance sheets, cash-flow statements, and key financial ratios.',
  skill_id = (select id from skills where slug = 'financial-statement-analysis' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Understand Financial Statements', 'Read income statements, balance sheets, cash-flow statements, and key financial ratios.', (select id from skills where slug = 'financial-statement-analysis' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Master Excel for Finance',
  description = 'Use formulas, lookups, pivot tables, charts, and clean financial data workflows.',
  skill_id = (select id from skills where slug = 'excel-for-finance' limit 1),
  resources = '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Master Excel for Finance', 'Use formulas, lookups, pivot tables, charts, and clean financial data workflows.', (select id from skills where slug = 'excel-for-finance' limit 1), '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb, '1–2 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Build Financial Models and Valuations',
  description = 'Create forecasts, discounted cash-flow models, comparable-company analysis, and scenario models.',
  skill_id = (select id from skills where slug = 'financial-modeling-valuation' limit 1),
  resources = '[{"title":"NSE","url":"https://www.nseindia.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–5 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Build Financial Models and Valuations', 'Create forecasts, discounted cash-flow models, comparable-company analysis, and scenario models.', (select id from skills where slug = 'financial-modeling-valuation' limit 1), '[{"title":"NSE","url":"https://www.nseindia.com","type":"platform"}]'::jsonb, '3–5 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Create a Company Analysis Portfolio',
  description = 'Prepare a researched company report with financial ratios, a model, assumptions, and a clear investment or business view.',
  skill_id = null,
  resources = '[{"title":"BSE India","url":"https://www.bseindia.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 6, 'project'::roadmap_step_kind, 'Create a Company Analysis Portfolio', 'Prepare a researched company report with financial ratios, a model, assumptions, and a clear investment or business view.', null, '[{"title":"BSE India","url":"https://www.bseindia.com","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Apply for Finance or Research Internships',
  description = 'Seek internships in corporate finance, equity research, credit analysis, or financial planning.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'college', 7, 'internship'::roadmap_step_kind, 'Apply for Finance or Research Internships', 'Seek internships in corporate finance, equity research, credit analysis, or financial planning.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Join as a Financial Analyst',
  description = 'Apply for analyst roles and specialize in FP&A, valuation, credit, research, or investment analytics.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'financial-analyst' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Join as a Financial Analyst', 'Apply for analyst roles and specialize in FP&A, valuation, credit, research, or investment analytics.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'financial-analyst' limit 1) and sort_order = 8);

-- Career & Roadmap: Investment Banker (investment-banker)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'investment-banker',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Investment Banker',
  'Investment Bankers advise companies, institutions, and governments on fundraising, mergers, acquisitions, and strategic financial transactions. In India, roles are concentrated in investment banks, boutique advisory firms, and financial-services hubs.',
  'Analysts and associates build valuation models, prepare pitch books and transaction materials, conduct due diligence, analyze market and company data, and coordinate with clients, lawyers, auditors, and investors. The work is project-driven and can involve intense deadlines, especially during live deals.',
  'Bachelor''s degree in finance, commerce, economics, engineering, or another quantitative field; MBA Finance or strong transaction experience may be preferred for some associate roles. Entry requirements vary by employer.',
  'Entry analyst: approximately ₹8–18 LPA base-equivalent range · Mid (3–6 yrs): ₹18–40+ LPA · Senior: ₹40 LPA to ₹1 Cr+ total compensation in select firms; bonuses and firm type cause wide variation.',
  'Most opportunities are in Mumbai, with additional roles in Delhi NCR, Bengaluru, and other financial-services centers; hiring is cyclical and highly competitive.',
  ARRAY['Corporate Finance', 'Valuation', 'Financial Modeling', 'M&A', 'Capital Markets', 'Accounting']::text[],
  ARRAY['DCF Valuation', 'Comparable Company Analysis', 'Financial Modeling', 'Excel & PowerPoint', 'Due Diligence']::text[],
  ARRAY['Exposure to major business transactions', 'Potentially strong compensation', 'Accelerated finance and business learning']::text[],
  ARRAY['Long and unpredictable working hours', 'Highly competitive recruitment', 'Deal cycles and bonuses can be volatile']::text[],
  '[{"step":1,"title":"Build a Strong Academic and Finance Base","description":"Pursue a relevant degree and develop accounting, quantitative, and communication skills.","duration":"3–4 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL Corporate Finance","provider_or_author":"IITs / SWAYAM","url":"https://nptel.ac.in","description":"Academic finance lectures to strengthen fundamentals.","is_free":true},{"type":"platform","title":"NSE India","provider_or_author":"National Stock Exchange of India","url":"https://www.nseindia.com","description":"Capital-market information and learning resources.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"CFA Program (Optional)","url":"https://www.cfainstitute.org"}]'::jsonb,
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
  'investment-banker',
  (select id from careers where slug = 'investment-banker' limit 1),
  'Investment Banking Career Roadmap',
  'Develop strong finance fundamentals, valuation and modeling ability, transaction-oriented project work, internships, and a competitive analyst application profile.',
  'college',
  '18–36 Months alongside a relevant degree',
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
  title = 'Build Mathematics, Economics, and Commerce Basics',
  description = 'Develop quantitative reasoning, accounting awareness, and clear written communication.',
  skill_id = null,
  resources = '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Mathematics, Economics, and Commerce Basics', 'Develop quantitative reasoning, accounting awareness, and clear written communication.', null, '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb, '2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Pursue a Relevant Undergraduate Degree',
  description = 'Study finance, commerce, economics, business, or a quantitative discipline with strong grades.',
  skill_id = null,
  resources = '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Pursue a Relevant Undergraduate Degree', 'Study finance, commerce, economics, business, or a quantitative discipline with strong grades.', null, '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Strengthen Accounting and Corporate Finance',
  description = 'Understand financial statements, capital structure, cash flows, and funding instruments.',
  skill_id = (select id from skills where slug = 'accounting-corporate-finance' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Strengthen Accounting and Corporate Finance', 'Understand financial statements, capital structure, cash flows, and funding instruments.', (select id from skills where slug = 'accounting-corporate-finance' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Valuation and Financial Modeling',
  description = 'Build DCF, comparable-company, precedent-transaction, and merger-model fundamentals.',
  skill_id = (select id from skills where slug = 'investment-banking-valuation-modeling' limit 1),
  resources = '[{"title":"NSE","url":"https://www.nseindia.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '4–6 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Learn Valuation and Financial Modeling', 'Build DCF, comparable-company, precedent-transaction, and merger-model fundamentals.', (select id from skills where slug = 'investment-banking-valuation-modeling' limit 1), '[{"title":"NSE","url":"https://www.nseindia.com","type":"platform"}]'::jsonb, '4–6 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Improve Excel and Presentation Skills',
  description = 'Create accurate spreadsheet models and concise, professional transaction presentations.',
  skill_id = (select id from skills where slug = 'excel-powerpoint-finance' limit 1),
  resources = '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Improve Excel and Presentation Skills', 'Create accurate spreadsheet models and concise, professional transaction presentations.', (select id from skills where slug = 'excel-powerpoint-finance' limit 1), '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb, '2 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Prepare a Valuation Case Study',
  description = 'Analyze an Indian listed company, estimate valuation, document assumptions, and present a recommendation.',
  skill_id = null,
  resources = '[{"title":"BSE India","url":"https://www.bseindia.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 6, 'project'::roadmap_step_kind, 'Prepare a Valuation Case Study', 'Analyze an Indian listed company, estimate valuation, document assumptions, and present a recommendation.', null, '[{"title":"BSE India","url":"https://www.bseindia.com","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'internship'::roadmap_step_kind,
  title = 'Target Finance and Deal Advisory Internships',
  description = 'Apply to investment banking, transaction advisory, valuation, and corporate development internships.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'college', 7, 'internship'::roadmap_step_kind, 'Target Finance and Deal Advisory Internships', 'Apply to investment banking, transaction advisory, valuation, and corporate development internships.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'job'::roadmap_step_kind,
  title = 'Apply for Investment Banking Analyst Roles',
  description = 'Prepare technical finance interviews and apply to banks, boutiques, and transaction advisory teams.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'investment-banker' limit 1), 'early_career', 8, 'job'::roadmap_step_kind, 'Apply for Investment Banking Analyst Roles', 'Prepare technical finance interviews and apply to banks, boutiques, and transaction advisory teams.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '3–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'investment-banker' limit 1) and sort_order = 8);

-- Career & Roadmap: Business Analyst (business-analyst)
insert into careers (
  slug, category_id, title, summary, what_it_involves, education_required,
  salary_text, outlook_text, learning_areas, skills, pros, cons,
  pathway_steps, learning_resources, linked_opportunities, status
) values (
  'business-analyst',
  (select id from career_categories where slug = 'commerce-finance-business' limit 1),
  'Business Analyst',
  'Business Analysts translate business needs into clear requirements, process improvements, and data-informed decisions. In India, they work across IT services, consulting, product companies, banks, and public-sector digital transformation projects.',
  'A BA gathers stakeholder requirements, maps business processes, writes user stories and acceptance criteria, analyzes data, and coordinates with product managers, developers, QA, and operations. Depending on the role, the work may emphasize business process analysis, functional requirements, dashboards, or product discovery.',
  'BBA, B.Com, B.A./B.Sc Economics, B.Tech/B.E., or another relevant degree; domain knowledge, analytical skills, and practical project experience are important. MBA or business-analysis certifications may be useful but are not universally required.',
  'Entry: approximately ₹4–8 LPA · Mid (3–6 yrs): ₹9–20 LPA · Senior: ₹20–35+ LPA; domain, analytics depth, and employer influence pay.',
  'Opportunities across Bengaluru, Hyderabad, Pune, Chennai, Mumbai, and Delhi NCR in IT consulting, BFSI, SaaS, and enterprise transformation.',
  ARRAY['Requirements Analysis', 'Business Process Modeling', 'SQL', 'Excel', 'Agile & Scrum', 'Data Visualization']::text[],
  ARRAY['Requirements Gathering', 'SQL', 'Excel', 'BPMN / Process Mapping', 'Stakeholder Communication']::text[],
  ARRAY['Works across many industries', 'Combines business and technology', 'Can progress to product or consulting roles']::text[],
  ARRAY['Frequent stakeholder changes', 'Ambiguous requirements', 'Meeting-heavy work and delivery pressure']::text[],
  '[{"step":1,"title":"Build Business and Analytical Foundations","description":"Choose a relevant degree and strengthen communication, logical reasoning, and quantitative skills.","duration":"3–4 Years"}]'::jsonb,
  '[{"type":"platform","title":"NPTEL Management Courses","provider_or_author":"IITs / SWAYAM","url":"https://nptel.ac.in","description":"Courses in management, operations, and business analysis foundations.","is_free":true},{"type":"platform","title":"Microsoft Learn Power BI","provider_or_author":"Microsoft","url":"https://learn.microsoft.com","description":"Official learning paths for data visualization and reporting.","is_free":true}]'::jsonb,
  '[{"type":"course","title":"IIBA Business Analysis Resources","url":"https://www.iiba.org"}]'::jsonb,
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
  'business-analyst',
  (select id from careers where slug = 'business-analyst' limit 1),
  'Business Analyst Career Roadmap',
  'Combine business-domain understanding, requirements methods, SQL and reporting, practical case studies, and internship or entry-level experience.',
  'college',
  '9–18 Months alongside a relevant degree',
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
  title = 'Build Communication and Quantitative Foundations',
  description = 'Develop English communication, logical reasoning, basic statistics, and familiarity with business concepts.',
  skill_id = null,
  resources = '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Years',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 1;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'school', 1, 'education'::roadmap_step_kind, 'Build Communication and Quantitative Foundations', 'Develop English communication, logical reasoning, basic statistics, and familiarity with business concepts.', null, '[{"title":"NCERT","url":"https://ncert.nic.in","type":"platform"}]'::jsonb, '2 Years', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 1);

update roadmap_steps set
  stage = 'college',
  kind = 'education'::roadmap_step_kind,
  title = 'Pursue a Relevant Degree',
  description = 'Study business, commerce, economics, engineering, or another discipline aligned with the industry you want to analyze.',
  skill_id = null,
  resources = '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '3–4 Years',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 2;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 2, 'education'::roadmap_step_kind, 'Pursue a Relevant Degree', 'Study business, commerce, economics, engineering, or another discipline aligned with the industry you want to analyze.', null, '[{"title":"UGC","url":"https://www.ugc.gov.in","type":"platform"}]'::jsonb, '3–4 Years', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 2);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Requirements Gathering and Documentation',
  description = 'Practice stakeholder interviews, requirement specifications, user stories, and acceptance criteria.',
  skill_id = (select id from skills where slug = 'business-requirements-analysis' limit 1),
  resources = '[{"title":"IIBA","url":"https://www.iiba.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 3;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 3, 'skill'::roadmap_step_kind, 'Learn Requirements Gathering and Documentation', 'Practice stakeholder interviews, requirement specifications, user stories, and acceptance criteria.', (select id from skills where slug = 'business-requirements-analysis' limit 1), '[{"title":"IIBA","url":"https://www.iiba.org","type":"platform"}]'::jsonb, '2 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 3);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Master Excel and SQL for Business Data',
  description = 'Clean, join, summarize, and validate business data using spreadsheets and SQL queries.',
  skill_id = (select id from skills where slug = 'excel-sql-business-analysis' limit 1),
  resources = '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 4;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 4, 'skill'::roadmap_step_kind, 'Master Excel and SQL for Business Data', 'Clean, join, summarize, and validate business data using spreadsheets and SQL queries.', (select id from skills where slug = 'excel-sql-business-analysis' limit 1), '[{"title":"NPTEL","url":"https://nptel.ac.in","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 4);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Learn Process Mapping and Agile',
  description = 'Create as-is and to-be process maps, understand BPMN basics, and work with Scrum artifacts.',
  skill_id = (select id from skills where slug = 'process-modeling-agile' limit 1),
  resources = '[{"title":"Atlassian Agile Resources","url":"https://www.atlassian.com/agile","type":"platform"}]'::jsonb,
  estimated_duration_text = '2 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 5;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 5, 'skill'::roadmap_step_kind, 'Learn Process Mapping and Agile', 'Create as-is and to-be process maps, understand BPMN basics, and work with Scrum artifacts.', (select id from skills where slug = 'process-modeling-agile' limit 1), '[{"title":"Atlassian Agile Resources","url":"https://www.atlassian.com/agile","type":"platform"}]'::jsonb, '2 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 5);

update roadmap_steps set
  stage = 'college',
  kind = 'skill'::roadmap_step_kind,
  title = 'Build Dashboards and Business Insights',
  description = 'Use Power BI or similar tools to create a dashboard and explain business implications of the data.',
  skill_id = (select id from skills where slug = 'power-bi-business-dashboards' limit 1),
  resources = '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–3 Months',
  is_milestone = false,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 6;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 6, 'skill'::roadmap_step_kind, 'Build Dashboards and Business Insights', 'Use Power BI or similar tools to create a dashboard and explain business implications of the data.', (select id from skills where slug = 'power-bi-business-dashboards' limit 1), '[{"title":"Microsoft Learn","url":"https://learn.microsoft.com","type":"platform"}]'::jsonb, '2–3 Months', false
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 6);

update roadmap_steps set
  stage = 'college',
  kind = 'project'::roadmap_step_kind,
  title = 'Complete an End-to-End BA Case Study',
  description = 'Document a problem, stakeholder needs, process flow, user stories, sample data analysis, and proposed solution.',
  skill_id = null,
  resources = '[{"title":"IIBA","url":"https://www.iiba.org","type":"platform"}]'::jsonb,
  estimated_duration_text = '1–2 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 7;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'college', 7, 'project'::roadmap_step_kind, 'Complete an End-to-End BA Case Study', 'Document a problem, stakeholder needs, process flow, user stories, sample data analysis, and proposed solution.', null, '[{"title":"IIBA","url":"https://www.iiba.org","type":"platform"}]'::jsonb, '1–2 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 7);

update roadmap_steps set
  stage = 'early_career',
  kind = 'internship'::roadmap_step_kind,
  title = 'Gain Business or Product Analyst Experience',
  description = 'Apply for business analyst, operations analyst, product analyst, or consulting internships and entry-level roles.',
  skill_id = null,
  resources = '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb,
  estimated_duration_text = '2–6 Months',
  is_milestone = true,
  updated_at = now()
where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 8;
insert into roadmap_steps (roadmap_id, stage, sort_order, kind, title, description, skill_id, resources, estimated_duration_text, is_milestone)
select (select id from roadmaps where slug = 'business-analyst' limit 1), 'early_career', 8, 'internship'::roadmap_step_kind, 'Gain Business or Product Analyst Experience', 'Apply for business analyst, operations analyst, product analyst, or consulting internships and entry-level roles.', null, '[{"title":"National Career Service","url":"https://www.ncs.gov.in","type":"platform"}]'::jsonb, '2–6 Months', true
where not exists (select 1 from roadmap_steps where roadmap_id = (select id from roadmaps where slug = 'business-analyst' limit 1) and sort_order = 8);

commit;
