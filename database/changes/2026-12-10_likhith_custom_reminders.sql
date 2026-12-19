-- Why: the "Set reminder" button now saves an in-app reminder at a time the user picks (was a Google Calendar link).
-- `kind` keeps these apart from the Plus "remind me when applications open" rows, which runOpenReminders sends.
alter table reminders add column kind text not null default 'opens' check (kind in ('opens', 'custom'));
alter table reminders add column note text check (char_length(note) <= 500);
-- The 1-minute sweep for due custom reminders.
create index reminders_custom_due on reminders (remind_at) where status = 'pending' and kind = 'custom';
