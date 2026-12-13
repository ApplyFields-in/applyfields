-- Why: 8 state recruitment sources (7 boards) on the generic scraper (app/scrapers/generic.py).
-- Each config was run against the live page with GenericPdfListScraper on 2026-12-13.
-- MPPSC and Punjab SSSB need the fetcher's TLS legacy-renegotiation fallback; UKSSSC, DSSSB and
-- TN TRB need row titles. Both ship in the 2026-12-13 ingestion deploy: until it is live those
-- sources fail or return nothing (no bad drafts).
-- Checked and left out: CSBC Bihar, TNUSRB, UPPRPB, Goa PSC, JPSC, KSP, Rajasthan HC (no
-- advertisement PDFs on any list page), PPSC, UKPSC, JKPSC, CGPSC, HSSC, OSSSC, OSSC, BSSC, JSSC,
-- GSSSB, HPPSC, RSMSSB, UPSSSC, MP ESB, KEA, Madras/Bombay/Patna/Karnataka HC (blocked, login,
-- JavaScript-only or no PDFs).
-- Safe to run more than once. Turn one off: update scrape_sources set is_active = false where key = '...';

insert into organizations (slug, name, short_name, level, state_code, website)
values
  ('tpsc-tripura', 'Tripura Public Service Commission', 'TPSC', 'state', 'TR', 'https://tpsc.tripura.gov.in'),
  ('hpsc-haryana', 'Haryana Public Service Commission', 'HPSC', 'state', 'HR', 'https://hpsc.gov.in'),
  ('mppsc', 'Madhya Pradesh Public Service Commission', 'MPPSC', 'state', 'MP', 'https://mppsc.mp.gov.in'),
  ('uksssc', 'Uttarakhand Subordinate Service Selection Commission', 'UKSSSC', 'state', 'UK', 'https://sssc.uk.gov.in'),
  ('dsssb', 'Delhi Subordinate Services Selection Board', 'DSSSB', 'state', 'DL', 'https://dsssb.delhi.gov.in'),
  ('punjab-sssb', 'Punjab Subordinate Service Selection Board', 'PSSSB', 'state', 'PB', 'https://sssb.punjab.gov.in'),
  ('tn-trb', 'Teachers Recruitment Board, Tamil Nadu', 'TN TRB', 'state', 'TN', 'https://www.trb.tn.gov.in')
on conflict (slug) do nothing;

insert into scrape_sources (key, name, organization_id, list_url, kind, is_active, interval_hours, config, notes)
select v.key, v.name, o.id, v.list_url, 'html', true, 6, v.config::jsonb, v.notes
from (values
  ('tpsc-tripura', 'Tripura Public Service Commission', 'tpsc-tripura', 'https://tpsc.tripura.gov.in/advertisement',
   '{"title_words": ["advertisement for recruitment"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Advertisement page only (results and departmental exams live elsewhere).'),
  ('hpsc-haryana', 'Haryana Public Service Commission', 'hpsc-haryana', 'https://hpsc.gov.in/en-us/Instructions',
   '{"hosts": ["hpsc.gov.in"], "title_words": ["advt. no", "advt no"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. The "Instructions" page is the full list of Advt. No. PDFs; announcements and corrigenda skipped.'),
  ('mppsc', 'Madhya Pradesh Public Service Commission', 'mppsc', 'https://mppsc.mp.gov.in/',
   '{"title_words": ["recruitment advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Home page "Recruitment Advertisement" links. Site needs TLS legacy renegotiation (ingestion deploy of 2026-12-13).'),
  ('uksssc', 'Uttarakhand Subordinate Service Selection Commission', 'uksssc', 'https://sssc.uk.gov.in/recruitment-notification/',
   '{"hosts": ["cdnbbsr.s3waas.gov.in"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide", "परिणाम", "उत्तर कुंजी", "प्रवेश पत्र", "निरस्तीकरण", "संवाद", "exam calender"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. PDFs on the s3waas CDN; links say "View", titles come from the row (Hindi). Needs the 2026-12-13 ingestion deploy.'),
  ('dsssb', 'Delhi Subordinate Services Selection Board', 'dsssb', 'https://dsssb.delhi.gov.in/dsssb-vacancies',
   '{"title_words": ["advertisement"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Links say "Download", titles come from the row. Needs the 2026-12-13 ingestion deploy.'),
  ('punjab-sssb-b', 'Punjab SSSB, Group B posts', 'punjab-sssb', 'https://sssb.punjab.gov.in/vacancy-group-b/',
   '{"hosts": ["sssb.punjab.gov.in"], "title_words": ["advertisement no", "advt. no", "advt no"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Group B vacancy page. Site needs TLS legacy renegotiation (ingestion deploy of 2026-12-13).'),
  ('punjab-sssb-c', 'Punjab SSSB, Group C posts', 'punjab-sssb', 'https://sssb.punjab.gov.in/vacancy-group-c/',
   '{"hosts": ["sssb.punjab.gov.in"], "title_words": ["advertisement no", "advt. no", "advt no"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Group C vacancy page. Site needs TLS legacy renegotiation (ingestion deploy of 2026-12-13).'),
  ('tn-trb', 'Teachers Recruitment Board, Tamil Nadu', 'tn-trb', 'https://www.trb.tn.gov.in/notification.php?language=LG-1&status=Active',
   '{"title_words": ["notification", "recruitment"], "skip_words": ["result", "answer key", "cut off", "cut-off", "cutoff", "hall ticket", "admit card", "call letter", "selection list", "selected", "shortlist", "marks", "merit list", "schedule", "certificate verification", "document verification", "provisional", "rejection", "hindi", "syllabus", "faq", "announcement", "corrigendum", "addendum", "withdraw", "postpone", "extension", "reopen", "public notice", "notice regarding", "answer", "key", "exam date", "cancellation", "user guide", "rti", "how to apply", "press news"], "limit": 10, "category": "state_govt"}',
   'Generic scraper. Active notifications table; links have no text, titles come from the row. Needs the 2026-12-13 ingestion deploy.')
) as v(key, name, org_slug, list_url, config, notes)
join organizations o on o.slug = v.org_slug
on conflict (key) do update
  set name = excluded.name, list_url = excluded.list_url, config = excluded.config,
      notes = excluded.notes, organization_id = excluded.organization_id, updated_at = now();

-- Check: expect 8 rows, all with an organization.
select key, is_active, organization_id is not null as has_org from scrape_sources
where key in ('tpsc-tripura', 'hpsc-haryana', 'mppsc', 'uksssc', 'dsssb', 'punjab-sssb-b', 'punjab-sssb-c', 'tn-trb') order by key;
