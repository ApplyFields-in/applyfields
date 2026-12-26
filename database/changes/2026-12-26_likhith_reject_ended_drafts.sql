-- Why: 62 of the 148 waiting drafts are over or are not jobs, and they bury the ones that can go live.
--   52 whose last date has passed, 1 C-DAC walk-in that is over, 9 AP High Court notices.
-- List with links: claude-sessions/data-fix-2026-12-26/waiting_drafts.md (part 3).
-- Same as pressing Reject in the review queue: status archived + a row in the activity log.
-- Only touches a draft that is still a draft and still has the same last date, so anything published,
-- rejected or corrected in the meantime is left alone. Safe to run more than once.
-- Left out on purpose: UKSSSC Advt 84 (1,694 posts). Its last date moved from 25 to 30 December.

begin;

with list (slug, last_date, reason) as (values
  ('sarkariresult-4366474e52aff224', '2022-12-12', 'The last date has already passed (12 Dec 2022)'),
  ('idbi-6deab08a04fa113e', '2024-11-30', 'The last date has already passed (30 Nov 2024)'),
  ('idbi-751ef640c2e18313', '2025-03-12', 'The last date has already passed (12 Mar 2025)'),
  ('idbi-8671ea4465fb108e', '2025-04-20', 'The last date has already passed (20 Apr 2025)'),
  ('grse-6d1b3897be15cbe1', '2025-05-03', 'The last date has already passed (3 May 2025)'),
  ('grse-eee25cbbc353aaaf', '2025-06-12', 'The last date has already passed (12 Jun 2025)'),
  ('isro-114eea10f9607289', '2025-06-16', 'The last date has already passed (16 Jun 2025)'),
  ('grse-0d51e5cb1f3c201d', '2025-08-04', 'The last date has already passed (4 Aug 2025)'),
  ('grse-9a265c27acd1c592', '2025-08-04', 'The last date has already passed (4 Aug 2025)'),
  ('grse-34f41d02ad35fb26', '2025-08-12', 'The last date has already passed (12 Aug 2025)'),
  ('nfc-ce8e4130c55a7d34', '2025-09-06', 'The last date has already passed (6 Sep 2025)'),
  ('coal-india-eebbe9e9b795d475', '2025-11-18', 'The last date has already passed (18 Nov 2025)'),
  ('grse-3a8ee8ab0ee5f3df', '2025-12-31', 'The last date has already passed (31 Dec 2025)'),
  ('grse-9e730dadc9a38ee5', '2026-01-09', 'The last date has already passed (9 Jan 2026)'),
  ('coal-india-b8a674f385c36be7', '2026-03-05', 'The last date has already passed (5 Mar 2026)'),
  ('bpsc-09247a476e4b1180', '2026-03-18', 'The last date has already passed (18 Mar 2026)'),
  ('idbi-34e9000ccc969f49', '2026-03-19', 'The last date has already passed (19 Mar 2026)'),
  ('bpsc-5241452824954902', '2026-03-20', 'The last date has already passed (20 Mar 2026)'),
  ('dsssb-a1b7e793a8ac1dda', '2026-03-28', 'The last date has already passed (28 Mar 2026)'),
  ('grse-c1e33472dafc3ab2', '2026-03-29', 'The last date has already passed (29 Mar 2026)'),
  ('idbi-084d9389aae62bb7', '2026-04-08', 'The last date has already passed (8 Apr 2026)'),
  ('cdac-63771db9412d5cad', '2026-06-10', 'The last date has already passed (10 Jun 2026)'),
  ('coal-india-08e4340404375284', '2026-06-15', 'The last date has already passed (15 Jun 2026)'),
  ('coal-india-53ec818fd105f0f4', '2026-06-15', 'The last date has already passed (15 Jun 2026)'),
  ('dsssb-53b648c5864e0437', '2026-07-15', 'The last date has already passed (15 Jul 2026)'),
  ('nfc-4a5bc098fb41ab51', '2026-07-18', 'The last date has already passed (18 Jul 2026)'),
  ('idbi-b16b9a713a78915e', '2026-07-26', 'The last date has already passed (26 Jul 2026)'),
  ('coal-india-7bb23f622e8c616f', '2026-08-03', 'The last date has already passed (3 Aug 2026)'),
  ('grse-52b2f94f65f25452', '2026-08-27', 'The last date has already passed (27 Aug 2026)'),
  ('idbi-535e40b17b1f4f47', '2026-09-12', 'The last date has already passed (12 Sep 2026)'),
  ('cdac-45bbfea005099382', '2026-09-28', 'The last date has already passed (28 Sep 2026)'),
  ('nfc-ccfab25e9a0d057f', '2026-09-30', 'Already ended: applications for OCES/DGFS-2026 closed on 21 Jan 2026 (English advert)'),
  ('aphc-d8d79f4c5fbaa563', '2026-10-01', 'The last date has already passed (1 Oct 2026)'),
  ('dsssb-c7902f7105c8c6fc', '2026-11-04', 'The last date has already passed (4 Nov 2026)'),
  ('dsssb-191fc0faf6581b00', '2026-11-11', 'The last date has already passed (11 Nov 2026)'),
  ('iith-b11bb8603813b6a0', '2026-11-12', 'The last date has already passed (12 Nov 2026)'),
  ('iith-b7bfb1d342dd8c22', '2026-11-12', 'The last date has already passed (12 Nov 2026)'),
  ('iith-cd92ba0f0257da51', '2026-11-15', 'The last date has already passed (15 Nov 2026)'),
  ('iith-d9870c3600c105a8', '2026-11-20', 'The last date has already passed (20 Nov 2026)'),
  ('iith-56b114fdef656a94', '2026-11-22', 'The last date has already passed (22 Nov 2026)'),
  ('bel-900f4c3824eea465', '2026-11-24', 'The last date has already passed (24 Nov 2026)'),
  ('iith-12f4d238118729e5', '2026-11-25', 'The last date has already passed (25 Nov 2026)'),
  ('grse-7a8ca6756d190668', '2026-11-28', 'The last date has already passed (28 Nov 2026)'),
  ('iith-784bddbb83de520d', '2026-12-04', 'The last date has already passed (4 Dec 2026)'),
  ('iith-b876d42fd4f41e13', '2026-12-05', 'The last date has already passed (5 Dec 2026)'),
  ('iith-d8ea4dc42992745c', '2026-12-10', 'The last date has already passed (10 Dec 2026)'),
  ('dsssb-088f96dbf920acf1', '2026-12-11', 'The last date has already passed (11 Dec 2026)'),
  ('bel-37652e8ff2b631f9', '2026-12-19', 'The last date has already passed (19 Dec 2026)'),
  ('bel-7c19713ddf9bb157', '2026-12-20', 'The last date has already passed (20 Dec 2026)'),
  ('iith-5bb870280bd48530', '2026-12-20', 'The last date has already passed (20 Dec 2026)'),
  ('sarkariresult-029b13549467fad1', '2026-12-21', 'The last date has already passed (21 Dec 2026)'),
  ('sarkariresult-169470622ba4dda6', '2026-12-25', 'The last date has already passed (25 Dec 2026)'),
  ('cdac-dc3ec09669a6de6a', null, 'Walk-in dates have passed (9 Oct 2026)'),
  ('aphc-1301d1914eaa8d6a', null, 'Closed 10 November 2026 (extension notice of 15 October)'),
  ('aphc-38a820cb3ab8ae66', null, 'Closed 10 November 2026 (extension notice of 17 October)'),
  ('aphc-592ed1ad3c1ea561', null, 'Closed 30 November 2026 (extension notice of 6 November)'),
  ('aphc-3dc2485601bc2373', null, 'Not a job: exam question papers'),
  ('aphc-3fb842bbe97f8027', null, 'Not a new opening: a screening test date'),
  ('aphc-7425d8a7bf3fec66', null, 'Not a new opening: a notice to selected candidates about certificates'),
  ('aphc-8eef9779c0c31560', null, 'Not a job: a list of candidates'),
  ('aphc-c05de8f072a4ca78', null, 'Not a new opening: application edit window (closed 18 December 2026)'),
  ('aphc-ea60769bf586c4fc', null, 'Not a job: a government order')
), rejected as (
  update opportunities o set status = 'archived', closed_at = null
  from list l
  where o.slug = l.slug and o.status = 'draft' and o.application_end is not distinct from l.last_date::date
  returning o.id, l.reason
)
insert into audit_logs (action, target_type, target_id, details)
select 'opportunity.reject', 'opportunity', id,
       jsonb_build_object('source', 'sql 2026-12-26 reject', 'from', 'draft', 'reason', reason)
from rejected;

commit;

-- Check: expect rejected = 62 (fewer if some were already rejected by hand), drafts_left = 86.
select (select count(*) from audit_logs where details->>'source' = 'sql 2026-12-26 reject') as rejected,
       (select count(*) from opportunities where status = 'draft') as drafts_left;

-- Undo (puts them back in the review queue):
--   update opportunities o set status = 'draft' from audit_logs a
--   where a.target_id = o.id and a.details->>'source' = 'sql 2026-12-26 reject' and o.status = 'archived';
