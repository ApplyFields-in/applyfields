-- Why: C-DAC (government IT research) posts project engineer, manager and consultant openings.
-- Generic scraper: every PDF is served from index.aspx?id=pdf_hrd_sil&dynamicId=<file>.pdf, so
-- doc_path_contains has to look in the query (ingestion change of the same date).
-- Checked live 2026-12-26 from India: 3 advertisements, results and application forms skipped.
-- RUN AFTER the ingestion deploy with that change (older code finds 0 notices).
-- Safe to run more than once. Turn off: update scrape_sources set is_active = false where key = 'cdac';

insert into organizations (slug, name, short_name, level, state_code, website)
values ('cdac', 'Centre for Development of Advanced Computing', 'C-DAC', 'central', null, 'https://www.cdac.in')
on conflict (slug) do nothing;

insert into scrape_sources (key, name, organization_id, list_url, kind, is_active, interval_hours, config, notes)
select 'cdac', 'Centre for Development of Advanced Computing', o.id,
       'https://www.cdac.in/index.aspx?id=current_jobs', 'html', true, 12,
       '{"doc_path_contains": "id=pdf_hrd_sil", "title_words": ["advertisement", "walk-in", "recruitment"], "skip_words": ["application form", "select list", "selected", "shortlist", "result", "cancel"], "limit": 10, "category": "central_govt"}'::jsonb,
       'Generic scraper. Advertisement and walk-in PDFs only. Openings on careers.cdac.in are not read.'
from organizations o
where o.slug = 'cdac'
on conflict (key) do nothing;

-- Check: expect 1 row with an organization.
select key, is_active, organization_id is not null as has_org from scrape_sources where key = 'cdac';
