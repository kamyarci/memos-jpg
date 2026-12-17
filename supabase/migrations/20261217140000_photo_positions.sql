begin;

create sequence public.photos_position_seq
  owned by public.photos.position;

select setval(
  'public.photos_position_seq',
  (select greatest(coalesce(max(position), 0), count(*)) + 1 from public.photos),
  false
);

alter table public.photos
  alter column position set default nextval('public.photos_position_seq');

revoke all on sequence public.photos_position_seq
  from public, anon, authenticated;

grant usage on sequence public.photos_position_seq
  to authenticated;

create function public.reorder_photos(photo_ids uuid[])
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  lock table public.photos in share row exclusive mode;

  if (select count(*) from public.photos) <> cardinality(photo_ids)
    or (
      select count(*)
      from public.photos
      where id = any (photo_ids)
    ) <> cardinality(photo_ids)
  then
    return false;
  end if;

  update public.photos as photo
  set
    position = chosen.position,
    updated_at = now()
  from unnest(photo_ids) with ordinality as chosen (id, position)
  where photo.id = chosen.id
    and photo.position <> chosen.position;

  return not exists (
    select 1
    from unnest(photo_ids) with ordinality as chosen (id, position)
    join public.photos as photo on photo.id = chosen.id
    where photo.position <> chosen.position
  );
end;
$$;

revoke all on function public.reorder_photos(uuid[])
  from public, anon;

grant execute on function public.reorder_photos(uuid[])
  to authenticated;

commit;
