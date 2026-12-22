-- Gary 網站內容資料庫（在 Supabase 的 SQL Editor 貼上整段，按 Run）
-- 整個網站內容存成一筆 JSON：id = 'site'

create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 可以改內容的人（用 Supabase 後台 Authentication 裡的使用者 id 加進來）
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 改內容的歷史紀錄：每次存檔都留一份，改壞了可以還原
create table if not exists public.site_content_history (
  hid bigint generated always as identity primary key,
  id text not null,
  data jsonb not null,
  saved_by uuid,
  saved_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.site_admins enable row level security;
alter table public.site_content_history enable row level security;

create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.site_admins where user_id = auth.uid());
$$;

-- 任何人都可以讀網站內容（網站要顯示）
drop policy if exists "public read" on public.site_content;
create policy "public read" on public.site_content for select using (true);

-- 只有管理員能新增、修改
drop policy if exists "admin write" on public.site_content;
create policy "admin write" on public.site_content for all
  using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "admin self read" on public.site_admins;
create policy "admin self read" on public.site_admins for select using (user_id = auth.uid());

drop policy if exists "admin history" on public.site_content_history;
create policy "admin history" on public.site_content_history for all
  using (public.is_site_admin()) with check (public.is_site_admin());

-- 每次修改自動存一份歷史
create or replace function public.keep_site_history() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.site_content_history (id, data, saved_by) values (new.id, new.data, auth.uid());
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists site_content_history_trg on public.site_content;
create trigger site_content_history_trg before insert or update on public.site_content
  for each row execute function public.keep_site_history();

-- 建好帳號後，把自己設成管理員（把信箱換成你登入後台用的信箱）：
-- insert into public.site_admins (user_id) select id from auth.users where email = '你的信箱';

-- ===== 後台上傳圖片（Storage）=====
insert into storage.buckets (id, name, public) values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "site images public read" on storage.objects;
create policy "site images public read" on storage.objects for select using (bucket_id = 'site-images');

drop policy if exists "site images admin write" on storage.objects;
create policy "site images admin write" on storage.objects for insert
  with check (bucket_id = 'site-images' and public.is_site_admin());

drop policy if exists "site images admin delete" on storage.objects;
create policy "site images admin delete" on storage.objects for delete
  using (bucket_id = 'site-images' and public.is_site_admin());
