-- Why: Plus members now see the full "How to prepare" list on jobs and exams (books, channels, study plan).
-- Adds it to the benefits shown on the Plus card. Safe to re-run.

update subscription_plans
set benefits = benefits || '["Full preparation lists"]'::jsonb
where code = 'user_plus_monthly'
  and not benefits @> '["Full preparation lists"]'::jsonb;
