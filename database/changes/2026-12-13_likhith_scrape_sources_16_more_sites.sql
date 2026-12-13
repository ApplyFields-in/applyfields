-- Why: 16 more official recruitment sites on the generic scraper (app/scrapers/generic.py).
-- Each config was run against the live page with GenericPdfListScraper on 2026-12-13;
-- the notes say what each source returns. Checked and left out (reasons in PROGRESS.md):
-- BPSC, HPSC, GPSC, KPSC, WBPSC, MPSC, UPPSC, OPSC, Kerala PSC, RBI, SIDBI, HAL, ONGC, IOCL,
-- NTPC, AIIMS Delhi, Employment News, TGPRB, ECIL, BDL, Canara, PNB, Indian Bank, UCO, SEBI.
-- Works with the ingestion code already deployed (no new config keys). AP High Court titles
-- read "Click Here" until the 2026-12-13 ingestion deploy (row titles) is live.
-- Safe to run more than once. Turn one off: update scrape_sources set is_active = false where key = '...';

insert into organizations (slug, name, short_name, level, state_code, website)
values
  ('rpsc', 'Rajasthan Public Service Commission', 'RPSC', 'state', 'RJ', 'https://rpsc.rajasthan.gov.in'),
  ('nabard', 'National Bank for Agriculture and Rural Development', 'NABARD', 'central', null, 'https://www.nabard.org'),
  ('bel', 'Bharat Electronics Limited', 'BEL', 'central', null, 'https://bel-india.in'),
  ('bhel', 'Bharat Heavy Electricals Limited', 'BHEL', 'central', null, 'https://careers.bhel.in'),
  ('coal-india', 'Coal India Limited', 'CIL', 'central', null, 'https://www.coalindia.in'),
  ('powergrid', 'Power Grid Corporation of India Limited', 'POWERGRID', 'central', null, 'https://www.powergrid.in'),
  ('hpcl', 'Hindustan Petroleum Corporation Limited', 'HPCL', 'central', null, 'https://www.hindustanpetroleum.com'),
  ('esic', 'Employees'' State Insurance Corporation', 'ESIC', 'central', null, 'https://esic.gov.in'),
  ('aphc', 'High Court of Andhra Pradesh', 'AP High Court', 'state', 'AP', 'https://aphc.gov.in'),
  ('tshc', 'High Court for the State of Telangana', 'TS High Court', 'state', 'TS', 'https://tshc.gov.in'),
  ('iith', 'Indian Institute of Technology Hyderabad', 'IITH', 'central', 'TS', 'https://iith.ac.in'),
  ('grse', 'Garden Reach Shipbuilders & Engineers Limited', 'GRSE', 'central', null, 'https://grse.in'),
  ('idbi', 'IDBI Bank Limited', 'IDBI', 'central', null, 'https://www.idbi.bank.in'),
  ('nfc', 'Nuclear Fuel Complex, Hyderabad', 'NFC', 'central', 'TS', 'https://www.nfc.gov.in'),
  ('union-bank', 'Union Bank of India', 'Union Bank', 'central', null, 'https://www.unionbankofindia.bank.in'),
  ('central-bank', 'Central Bank of India', 'Central Bank', 'central', null, 'https://centralbank.bank.in')
on conflict (slug) do nothing;

insert into scrape_sources (key, name, organization_id, list_url, kind, is_active, interval_hours, config, notes)
select v.key, v.name, o.id, v.list_url, 'html', true, 6, v.config::jsonb, v.notes
from (values
  ('rpsc', 'Rajasthan Public Service Commission', 'rpsc', 'https://rpsc.rajasthan.gov.in/',
   '{"path_contains": "/recruitmentadvertisements/", "limit": 10, "category": "state_govt"}',
   'Generic scraper. Home page "latest" box links new advertisements and corrigenda with titles (the full list page has icon-only links).'),
  ('nabard', 'NABARD', 'nabard', 'https://www.nabard.org/careers-notices1.aspx?cid=693&id=26',
   '{"path_contains": "/careernotices/", "title_words": ["advertisement", "advtertisement", "notification", "recruitment"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "banking"}',
   'Generic scraper. Some link texts are just "Notification": fix titles in review.'),
  ('bel', 'Bharat Electronics Limited', 'bel', 'https://bel-india.in/job-notifications/',
   '{"path_contains": "/wp-content/uploads/", "title_words": ["advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "psu"}',
   'Generic scraper. Link texts are "Click here to view detailed advertisement": fix titles in review.'),
  ('bhel', 'Bharat Heavy Electricals Limited', 'bhel', 'https://careers.bhel.in/index.jsp',
   '{"title_words": ["advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "employment news"], "limit": 10, "category": "psu"}',
   'Generic scraper. Many links are titled just "Advertisement": fix titles in review.'),
  ('coal-india', 'Coal India Limited', 'coal-india', 'https://www.coalindia.in/career-cil/jobs-coal-india/',
   '{"hosts": ["d3u7ubx0okog7j.cloudfront.net"], "title_words": ["notification", "advertisement", "engagement", "recruitment"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "dnb", "diploma seats", "counselling", "proposal", "empanelment"], "limit": 10, "category": "psu"}',
   'Generic scraper. PDFs are served from a CloudFront host. Mostly advisor/contract engagements.'),
  ('powergrid', 'Power Grid Corporation of India', 'powergrid', 'https://www.powergrid.in/en/job-opportunities',
   '{"path_contains": "/job_opportunities_document/", "title_words": ["advertisement", "vacancy", "advt"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "psu"}',
   'Generic scraper. Detailed advertisements and vacancy notices.'),
  ('hpcl', 'Hindustan Petroleum Corporation Limited', 'hpcl', 'https://www.hindustanpetroleum.com/job-openings',
   '{"title_words": ["advertisement", "corrigendum"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "content is in hindi", "content in hindi"], "limit": 10, "category": "psu"}',
   'Generic scraper. English documents only.'),
  ('esic', 'Employees'' State Insurance Corporation', 'esic', 'https://esic.gov.in/recruitments',
   '{"path_contains": "/recruitmentfile/", "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "central_govt"}',
   'Generic scraper. Mostly walk-in interviews at ESIC hospitals; results skipped.'),
  ('aphc', 'High Court of Andhra Pradesh', 'aphc', 'https://aphc.gov.in/recruitments.php',
   '{"path_contains": "/docs/notification_", "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "corrigendum - notified", "edit option"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Links say "Click Here"; titles come from the table row (needs the ingestion deploy with row titles, 2026-12-13).'),
  ('tshc', 'High Court for the State of Telangana', 'tshc', 'https://tshc.gov.in/showChildDocTypes?id=95',
   '{"path_contains": "recruitment", "title_words": ["vacanc", "notifying"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "objection"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Only vacancy notifications; objections, hall tickets and selection lists skipped.'),
  ('iith', 'IIT Hyderabad', 'iith', 'https://iith.ac.in/careers/',
   '{"hosts": ["iith.ac.in", "careers.iith.ac.in"], "title_words": ["advertisement", "applications are invited", "recruitment advt"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "question papers"], "limit": 15, "category": "central_govt"}',
   'Generic scraper. Faculty and project/research posts.'),
  ('grse', 'Garden Reach Shipbuilders & Engineers', 'grse', 'https://grse.in/career/',
   '{"path_contains": "/career/pdfs/", "title_words": ["detailed notification", "detailed advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "psu"}',
   'Generic scraper. Detailed employment notifications only (abridged and Hindi copies skipped).'),
  ('idbi', 'IDBI Bank', 'idbi', 'https://www.idbi.bank.in/idbi-bank-careers-current-openings.aspx',
   '{"path_contains": "/pdf/careers/", "title_words": ["advertisement", "advt"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq"], "limit": 10, "category": "banking"}',
   'Generic scraper. Every link is titled "Detailed Advertisement": fix titles in review.'),
  ('nfc', 'Nuclear Fuel Complex', 'nfc', 'https://www.nfc.gov.in/recruitment.html',
   '{"path_contains": "/recruitment-advt/", "title_words": ["advertisement", "advt", "recruitment", "engagement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "annexure", "interview", "set a", "set b"], "limit": 10, "category": "central_govt"}',
   'Generic scraper. Includes AECS school teacher posts. English and Hindi copies share one title: drop the Hindi draft in review.'),
  ('union-bank', 'Union Bank of India', 'union-bank', 'https://www.unionbankofindia.bank.in/en/common/recruitment',
   '{"path_contains": "/pdf/", "title_words": ["notification", "advertisement", "recruitment of"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "call letters", "upload", "interview", "handout", "scribe"], "limit": 10, "category": "banking"}',
   'Generic scraper. Several links titled "Notification": fix titles in review.'),
  ('central-bank', 'Central Bank of India', 'central-bank', 'https://centralbank.bank.in/en/recruitments',
   '{"path_contains": "/sites/default/files/", "title_words": ["notification", "recruitment", "engagement", "corrigendum", "advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "interview", "faq", "charter", "libor", "co-lending"], "limit": 10, "category": "banking"}',
   'Generic scraper. Few notices with real titles; low volume.')
) as v(key, name, org_slug, list_url, config, notes)
join organizations o on o.slug = v.org_slug
on conflict (key) do update
  set name = excluded.name, list_url = excluded.list_url, config = excluded.config,
      notes = excluded.notes, organization_id = excluded.organization_id, updated_at = now();

-- Check: expect 16 rows, all with an organization.
select key, is_active, organization_id is not null as has_org from scrape_sources
where key in ('rpsc', 'nabard', 'bel', 'bhel', 'coal-india', 'powergrid', 'hpcl', 'esic', 'aphc', 'tshc', 'iith', 'grse', 'idbi', 'nfc', 'union-bank', 'central-bank') order by key;
