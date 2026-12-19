-- Why: Sarkari Result as a RADAR for new openings (apps/ingestion/app/scrapers/sarkariresult.py).
-- The scraper reads their RSS feed, follows each post's "Download Notification" link and drafts the
-- OFFICIAL PDF only (source_url = the official site; their text is never stored). One radar covers
-- many employers, so drafts get a placeholder organisation: the reviewer MUST set the real one
-- (Opportunity form → Organisation) before publishing. The placeholder name says so.
-- RUN AFTER the ingestion deploy that has the `sarkariresult` scraper (older code answers 404).
-- Safe to run more than once.

insert into organizations (slug, name, short_name, level, website)
values ('set-in-review', 'Organisation not set (fix in review)', 'Not set', 'central', null)
on conflict (slug) do nothing;

insert into scrape_sources (key, name, organization_id, list_url, kind, is_active, interval_hours, notes)
select 'sarkariresult', 'Sarkari Result (radar: official PDFs only)', o.id,
       'https://www.sarkariresult.com/feed_rss.xml', 'rss', true, 6,
       'Radar. Only "Online Form / Recruitment" posts; drafts the official notification PDF. '
       || 'Set the organisation and category in review (placeholder org: set-in-review).'
from organizations o
where o.slug = 'set-in-review'
on conflict (key) do nothing;
