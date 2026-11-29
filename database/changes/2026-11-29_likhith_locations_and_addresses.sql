-- Why: the services portal asks "where are you?" (search an area / PIN code, share GPS, or pick a
-- saved address) so it can show the nearest centres first, and citizens can save addresses.
--
-- postal_places: India PIN codes and their places with map coordinates, from GeoNames
--   (CC BY 4.0, credit shown in the location picker). Filled by apps/api/scripts/import-postal-places.mjs.
--   Coordinates are per PIN code, so they are good for "nearest centre", not for street navigation.
-- user_addresses: a citizen's saved places (label + area + PIN + coordinates). No house numbers:
--   these are only used to find nearby centres.
-- Safe to re-run.

create table if not exists postal_places (
  id serial primary key,
  pincode char(6) not null,
  place text not null,
  district text,
  state text,
  latitude numeric(9, 6) not null,
  longitude numeric(9, 6) not null
);
create index if not exists postal_places_pincode_idx on postal_places (pincode);
-- Prefix search on the place name ("ameer" -> Ameerpet).
create index if not exists postal_places_place_idx on postal_places (lower(place) text_pattern_ops);
-- Nearest place to a GPS point (bounding-box filter, then sort by distance).
create index if not exists postal_places_latlng_idx on postal_places (latitude, longitude);

create table if not exists user_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  area text not null check (char_length(area) between 1 and 160),
  pincode char(6),
  district text,
  state text,
  latitude numeric(9, 6) not null,
  longitude numeric(9, 6) not null,
  created_at timestamptz not null default now()
);
create index if not exists user_addresses_user_idx on user_addresses (user_id);
