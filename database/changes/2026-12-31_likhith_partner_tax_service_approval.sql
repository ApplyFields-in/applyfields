-- Why:
-- 1. partner_tax_details: PAN, GST status, GSTIN and bank account from partner sign-up. Settlements need
--    them to work out TCS / TDS and to pay the centre. Kept apart from partners because partners rows feed
--    the public directory. The account number is encrypted (same vault as KYC files); only the last 4
--    digits are readable here.
-- 2. partner_services.approval_status: staff approve each service, not just the centre. Citizens see and
--    book only approved ones.
-- Run BEFORE deploying the API that uses it. Safe to re-run.

create table if not exists partner_tax_details (
  partner_id uuid primary key references partners (id) on delete cascade,
  pan char(10) not null check (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
  gst_registered boolean not null,
  gstin char(15),
  account_holder text not null,
  ifsc char(11) not null,
  bank_account_enc bytea not null,
  bank_account_key bytea not null,
  bank_account_last4 char(4) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partner_tax_details_gstin_check check (gst_registered = (gstin is not null))
);
alter table partner_tax_details enable row level security;
revoke all on table partner_tax_details from anon, authenticated, service_role;

-- Services of centres that are already approved stay live. Only on the first run: a later run must not
-- approve services that are waiting for review.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'partner_services' and column_name = 'approval_status'
  ) then
    alter table partner_services add column approval_status verification_status not null default 'pending';
    update partner_services s set approval_status = 'verified'
      from partners p where p.id = s.partner_id and p.verification_status = 'verified';
  end if;
end;
$$;
-- Staff's reason when they reject a service (shown to the centre).
alter table partner_services add column if not exists approval_note text;

-- "Which centres serve this PIN code?"
create index if not exists partners_service_areas_idx on partners using gin (service_areas);
