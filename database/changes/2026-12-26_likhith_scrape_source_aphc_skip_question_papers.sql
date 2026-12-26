-- Why: AP High Court lists its exam question papers ("23-05-2026 - Shift1" ...) between its notices.
-- They are not jobs, and they filled all 10 places this source may read, hiding the notices below them.
-- Checked on the live page 2026-12-26: these words drop those 10 links and nothing else.
-- RUN BEFORE deploying the ingestion change of the same date (it lets these PDFs be saved as drafts).
-- Safe to run more than once. Undo:
--   update scrape_sources set config = jsonb_set(config, '{skip_words}',
--     (config->'skip_words') - 'question paper' - '- shift') where key = 'aphc';

update scrape_sources
set config = jsonb_set(config, '{skip_words}', (config->'skip_words') || '["question paper", "- shift"]'::jsonb)
where key = 'aphc' and not (config->'skip_words') ? '- shift';

-- Check: expect 1 row, true.
select key, (config->'skip_words') ?& array['question paper', '- shift'] as skips_papers
from scrape_sources where key = 'aphc';
