-- Why: running apps/api/test/sql-injection.e2e-spec.ts against prod (2026-12-10) recorded its payloads
-- as search terms (record_search_term saves every search of 2+ characters). The API no longer shows
-- 'general' (user-typed) terms as suggestions, but these rows are junk in the popularity counts.
-- Only user-typed rows ('general') matching the test's payloads are touched. Safe to run more than once.
-- Check first:   select term, search_count from search_terms where <same where clause>;

delete from search_terms
where category = 'general'
  and (
    term in ('zqxv', 'zqxv'' or ''1''=''1', 'warmup', '\''; --')
    or term like '%pg_sleep(%'
    or term like '%union select email, password_hash%'
    or term like '%or ''1''=''1%'
    or term like '%or 1=1 --%'
    or term like '%) or ("1"="1%'
    or term like '%cast((select current_user) as int)%'
  );
