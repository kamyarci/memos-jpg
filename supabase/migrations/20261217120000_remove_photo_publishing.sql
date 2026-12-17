begin;

drop policy "public_read_published_photos" on public.photos;

drop index public.idx_photos_published_position;

alter table public.photos
  drop column is_published;

create policy "public_read_photos"
  on public.photos
  for select
  to anon, authenticated
  using (true);

create index idx_photos_position
  on public.photos (position, created_at, id);

commit;
