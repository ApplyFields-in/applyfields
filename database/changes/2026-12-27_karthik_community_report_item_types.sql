-- Why: community thread and comment moderation reports were sent as item_type = 'opportunity',
-- losing whether a report flagged a community thread or a reply.
-- Additive and safe to re-run (ALTER TYPE ... ADD VALUE cannot run inside a transaction block on old Postgres).
alter type item_type add value if not exists 'community_thread';
alter type item_type add value if not exists 'community_comment';
