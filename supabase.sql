
-- Cyber Bugs website database. Run once in the Supabase SQL editor.
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('service','project')),
  title text not null,
  description text,
  price text,
  image_url text,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) <= 80),
  contact text not null check (length(contact) <= 120),
  services text check (length(services) <= 1000),
  message text check (length(message) <= 2000),
  website text not null default '',
  status text not null default 'new' check (status in ('new','contacted','in_progress','completed','archived')),
  source text not null default 'website',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.items add column if not exists is_published boolean not null default true;
alter table public.items add column if not exists is_featured boolean not null default false;
alter table public.orders add column if not exists status text not null default 'new';
alter table public.orders add column if not exists website text not null default '';
alter table public.orders add column if not exists source text not null default 'website';
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check (status in ('new','contacted','in_progress','completed','archived'));
alter table public.items enable row level security;
alter table public.orders enable row level security;
alter table public.admins enable row level security;
create or replace function public.is_admin()
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
grant select on public.admins to anon, authenticated;
drop policy if exists admins_read_self on public.admins;
create policy admins_read_self on public.admins for select to anon, authenticated using (user_id = (select auth.uid()));
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
grant select on public.items to anon, authenticated;
grant insert, update, delete on public.items to authenticated;
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
drop policy if exists read_items on public.items;
drop policy if exists read_items on public.items;
drop policy if exists read_published_items on public.items;
drop policy if exists public_read_published_items on public.items;
drop policy if exists admin_read_all_items on public.items;
drop policy if exists admin_items on public.items;
drop policy if exists admin_manage_items on public.items;
drop policy if exists authenticated_read_items on public.items;
create policy items_visible_to_public_and_admin on public.items for select to anon, authenticated
  using (is_published = true or (select public.is_admin()));
create policy items_admin_insert on public.items for insert to authenticated with check ((select public.is_admin()));
create policy items_admin_update on public.items for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy items_admin_delete on public.items for delete to authenticated using ((select public.is_admin()));
drop policy if exists send_order on public.orders;
drop policy if exists admin_orders on public.orders;
drop policy if exists admin_manage_orders on public.orders;
drop policy if exists admin_manage_orders on public.orders;
drop policy if exists admin_orders on public.orders;
create policy send_order on public.orders for insert to anon, authenticated with check (
  website = '' and length(trim(name)) between 1 and 80
  and length(trim(contact)) between 1 and 120
  and length(coalesce(services,'')) <= 1000
  and length(coalesce(message,'')) <= 2000
);
create policy orders_admin_select on public.orders for select to authenticated using ((select public.is_admin()));
create policy orders_admin_update on public.orders for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy orders_admin_delete on public.orders for delete to authenticated using ((select public.is_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('images','images',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880,
  allowed_mime_types=array['image/png','image/jpeg','image/webp'];
drop policy if exists admin_images on storage.objects;
create policy admin_images on storage.objects for all to authenticated
  using (bucket_id='images' and (select public.is_admin()))
  with check (bucket_id='images' and (select public.is_admin()));
insert into public.items(kind,title) 
select 'service', s.title from (values
 ('Full-Stack Web Development'),
 ('Responsive Websites & Web Apps'),
 ('UI/UX Design (Figma)'),
 ('Canva & Graphic Design'),
 ('CV/Resume & Document Design'),
 ('PowerPoint Presentations'),
 ('Typing & Document Formatting'),
 ('IT Support & Troubleshooting'),
 ('Website Maintenance & Bug Fixing'),
 ('AI Image Generation'),
 ('AI Video Generation')
) as s(title)
where not exists (select 1 from public.items i where i.kind='service' and lower(i.title)=lower(s.title));
