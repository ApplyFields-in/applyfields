-- Why: these sites' robots.txt does not allow our scraper, so every run fails and nothing is added.
--   indiapost:     "Disallow: /api/", where every vacancy PDF is.
--   hpsc-haryana:  a second "User-agent: *" block with "Disallow: /" (the whole site).
-- Add their jobs by hand. Turn back on: set is_active = true if their robots.txt changes.
-- Safe to run more than once.

update scrape_sources
set is_active = false,
    notes = concat_ws(' ', notes, 'OFF 2026-12-26: robots.txt does not allow scraping; add jobs by hand.')
where key in ('indiapost', 'hpsc-haryana') and is_active;

-- Check: expect 2 rows, both false.
select key, is_active from scrape_sources where key in ('indiapost', 'hpsc-haryana') order by key;
