-- Adds optional description, taken_year and taken_month to public.photos.
-- Existing columns, data and RLS policies are left as they are.

begin;

alter table public.photos
  add column description text,
  add column taken_year smallint
    constraint photos_taken_year_check check (taken_year between 1826 and 2100),
  add column taken_month smallint
    constraint photos_taken_month_check check (taken_month between 1 and 12),
  add constraint photos_taken_month_requires_year_check
    check (taken_month is null or taken_year is not null);

-- Carry over whatever was already recorded in taken_at.
update public.photos
set
  taken_year = extract(year from taken_at)::smallint,
  taken_month = extract(month from taken_at)::smallint
where taken_at is not null;

comment on column public.photos.taken_at is
  'Deprecated: replaced by taken_year and taken_month.';

commit;
