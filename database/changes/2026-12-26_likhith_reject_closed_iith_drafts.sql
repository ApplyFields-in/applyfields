-- Why: 2 IIT Hyderabad drafts looked open in their notices, but can no longer be applied for.
-- Same as pressing Reject in the review queue: status archived + a row in the activity log.
-- Only touches a draft that is still a draft and still has the same last date, so anything published,
-- rejected or corrected in the meantime is left alone. Safe to run more than once.

begin;

with list (slug, last_date, reason) as (values
  ('iith-e65d0e4103dee895', null::text, 'Already ended: the application form no longer accepts responses'),
  ('iith-395c6f2b1a7ee241', null, 'The notice is no longer on the IIT Hyderabad careers page')
), rejected as (
  update opportunities o set status = 'archived', closed_at = null
  from list l
  where o.slug = l.slug and o.status = 'draft' and o.application_end is not distinct from l.last_date::date
  returning o.id, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.reject', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 reject 4', 'from', 'draft', 'reason', reason)
from rejected;

commit;

-- Check: expect rejected = 2 (fewer if some were already rejected by hand).
select count(*) as rejected from audit_logs where details->>'source' = 'sql 2026-12-26 reject 4';

-- Undo (puts them back in the review queue):
--   update opportunities o set status = 'draft' from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 reject 4' and o.status = 'archived';
