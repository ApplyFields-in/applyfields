-- Why: DRDO's vacancy pages also hold results ("List of selected and waitlisted candidates"),
-- which would be drafted as jobs once the source is reachable again (it blocks foreign servers).
-- Safe to run more than once. Undo: update scrape_sources set config = config - 'skip_words' where key = 'drdo';

update scrape_sources
set config = config || '{"skip_words": ["selected", "waitlist", "shortlist", "result", "merit list", "select list", "answer key", "admit card", "hindi"]}'::jsonb,
    updated_at = now()
where key = 'drdo';

-- Check: expect 1 row with the skip words.
select key, config from scrape_sources where key = 'drdo';
