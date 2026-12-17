begin;

alter table public.photos
  add column if not exists tags text[] not null default '{}';

update public.photos
set tags = '{}'
where tags is null;

alter table public.photos
  alter column tags set default '{}',
  alter column tags set not null;

commit;
