-- Why: BPSC (Bihar PSC) as a source, found missing while comparing with an aggregator's list
-- (6 BPSC openings there in Dec 2026). Its own scraper file: apps/ingestion/app/scrapers/bpsc.py
-- (the advertisement table loads by ajax, so the generic scraper cannot read it). Drafts only the
-- PDF labelled "Advertisement" in each row; notices, syllabi and forms are skipped.
-- Checked live 2026-12-14: 15 advertisements on the first page, all PDFs on bpsc.bihar.gov.in.
-- RUN AFTER the ingestion deploy that has the `bpsc` scraper (older code answers 409: no config).
-- Safe to run more than once. Turn off: update scrape_sources set is_active = false where key = 'bpsc';

insert into organizations (slug, name, short_name, level, state_code, website)
values ('bpsc', 'Bihar Public Service Commission', 'BPSC', 'state', 'BR', 'https://bpsc.bihar.gov.in')
on conflict (slug) do nothing;

insert into scrape_sources (key, name, organization_id, list_url, kind, is_active, interval_hours, notes)
select 'bpsc', 'Bihar Public Service Commission', o.id,
       'https://bpsc.bihar.gov.in/advertisement/', 'html', true, 12,
       'Own scraper (bpsc.py): advertisement table via admin-ajax, newest 15 rows, "Advertisement" PDF only.'
from organizations o
where o.slug = 'bpsc'
on conflict (key) do nothing;
