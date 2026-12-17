begin;

create table public.upload_reservations (
  id uuid primary key,
  bytes bigint not null check (bytes >= 0),
  expires_at timestamptz not null default now() + interval '6 hours'
);

alter table public.upload_reservations enable row level security;

revoke all on table public.upload_reservations
  from public, anon, authenticated;

grant select, insert, update, delete on table public.upload_reservations
  to authenticated;

create policy "admin_manage_upload_reservations"
  on public.upload_reservations
  for all
  to authenticated
  using (
    (select auth.uid()) = 'a10e976b-19dc-46f2-bce3-68fc0fd37b6e'::uuid
  )
  with check (
    (select auth.uid()) = 'a10e976b-19dc-46f2-bce3-68fc0fd37b6e'::uuid
  );

create function public.reserve_upload(
  upload_id uuid,
  upload_bytes bigint,
  available_bytes bigint
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if upload_id is null
    or upload_bytes is null
    or upload_bytes <= 0
    or available_bytes is null
  then
    raise exception 'Invalid upload reservation.'
      using errcode = '22023';
  end if;

  lock table public.upload_reservations in share row exclusive mode;

  delete from public.upload_reservations
  where expires_at <= now();

  if (
    select coalesce(sum(bytes), 0)
    from public.upload_reservations
  ) + upload_bytes > available_bytes
  then
    return false;
  end if;

  insert into public.upload_reservations (id, bytes)
  values (upload_id, upload_bytes);

  return true;
end;
$$;

create function public.settle_upload(upload_id uuid, stored_bytes bigint)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if upload_id is null
    or stored_bytes is null
    or stored_bytes < 0
  then
    raise exception 'Invalid upload settlement.'
      using errcode = '22023';
  end if;

  insert into public.upload_reservations (id, bytes, expires_at)
  values (upload_id, stored_bytes, now() + interval '5 minutes')
  on conflict (id) do update
  set
    bytes = excluded.bytes,
    expires_at = excluded.expires_at;
end;
$$;

revoke all on function public.reserve_upload(uuid, bigint, bigint)
  from public, anon;

revoke all on function public.settle_upload(uuid, bigint)
  from public, anon;

grant execute on function public.reserve_upload(uuid, bigint, bigint)
  to authenticated;

grant execute on function public.settle_upload(uuid, bigint)
  to authenticated;

commit;
