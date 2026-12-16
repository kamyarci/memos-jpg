begin;

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  storage_key text not null unique,
  alt text not null default '',
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  size_bytes bigint not null check (size_bytes > 0),
  camera text,
  film text,
  location text,
  taken_at date,
  position integer not null default 0 check (position >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_photos_published_position
  on public.photos (position)
  where is_published = true;

alter table public.photos enable row level security;

revoke all on table public.photos
  from public, anon, authenticated;

grant select on table public.photos
  to anon;

grant select, insert, update, delete on table public.photos
  to authenticated;

create policy "public_read_published_photos"
  on public.photos
  for select
  to anon, authenticated
  using (is_published = true);

create policy "admin_manage_photos"
  on public.photos
  for all
  to authenticated
  using (
    (select auth.uid()) = 'a10e976b-19dc-46f2-bce3-68fc0fd37b6e'::uuid
  )
  with check (
    (select auth.uid()) = 'a10e976b-19dc-46f2-bce3-68fc0fd37b6e'::uuid
  );

commit;