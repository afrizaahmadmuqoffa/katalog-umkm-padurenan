create extension if not exists pgcrypto;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  address text,
  maps_url text,
  phone text,
  whatsapp_number text,
  photo_path text,
  categories text[] not null default '{}'
    check (categories <@ array['bordir', 'konveksi']::text[]),
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_status_idx on public.businesses (status);
create index businesses_slug_idx on public.businesses (slug);
create index businesses_name_idx on public.businesses (name);

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger businesses_set_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.businesses enable row level security;
alter table public.admin_users enable row level security;

revoke all on public.businesses from anon, authenticated;
grant select on public.businesses to anon, authenticated;
grant insert, update, delete on public.businesses to authenticated;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

create policy "published businesses are publicly readable"
on public.businesses
for select
to anon, authenticated
using (status = 'published');

create policy "admins can read all businesses"
on public.businesses
for select
to authenticated
using (public.is_admin());

create policy "admins can insert businesses"
on public.businesses
for insert
to authenticated
with check (public.is_admin());

create policy "admins can update businesses"
on public.businesses
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete businesses"
on public.businesses
for delete
to authenticated
using (public.is_admin());

create policy "admins can read their admin record"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'usaha-foto',
  'usaha-foto',
  true,
  2097152,
  array['image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "admins can read usaha photos"
on storage.objects
for select
to authenticated
using (bucket_id = 'usaha-foto' and public.is_admin());

create policy "admins can upload usaha photos"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'usaha-foto' and public.is_admin());

create policy "admins can update usaha photos"
on storage.objects
for update
to authenticated
using (bucket_id = 'usaha-foto' and public.is_admin())
with check (bucket_id = 'usaha-foto' and public.is_admin());

create policy "admins can delete usaha photos"
on storage.objects
for delete
to authenticated
using (bucket_id = 'usaha-foto' and public.is_admin());
