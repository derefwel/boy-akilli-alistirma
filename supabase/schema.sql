-- BOY Akıllı Alıştırma — Supabase şeması
-- Supabase panelinde: SQL Editor > New query > bu dosyanın tamamını yapıştırıp Run.
-- Dosya birden çok kez çalıştırılabilir.

-- ---------- tablolar ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher')),
  created_at timestamptz not null default now()
);

create table if not exists public.student_records (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- konular ve kazanımlar: tek satır, yalnızca öğretmen yazar
create table if not exists public.class_content (
  id int primary key default 1 check (id = 1),
  topics jsonb,
  updated_at timestamptz not null default now()
);
insert into public.class_content (id) values (1) on conflict (id) do nothing;

-- sorular: her soru bir satır; öğrenci yalnızca onaylıları görür
create table if not exists public.questions (
  id text primary key,
  status text not null check (status in ('pending', 'approved')),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.questions add column if not exists created_at timestamptz not null default now();

-- ---------- yardımcı ----------
create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

-- yeni kayıt her zaman öğrenci olur; rol kullanıcıdan alınmaz
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name, role)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))),
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Öğrenci'), 40),
    'student'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- satır düzeyi güvenlik ----------
alter table public.profiles enable row level security;
alter table public.student_records enable row level security;
alter table public.class_content enable row level security;
alter table public.questions enable row level security;

-- profiller: kendini ya da öğretmen herkesi görür; kimse rolünü değiştiremez
drop policy if exists "profil okuma" on public.profiles;
create policy "profil okuma" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_teacher());

-- öğrenci kayıtları: sahibi okur ve yazar, öğretmen okur
drop policy if exists "kayit okuma" on public.student_records;
create policy "kayit okuma" on public.student_records
  for select to authenticated
  using (user_id = auth.uid() or public.is_teacher());

drop policy if exists "kayit ekleme" on public.student_records;
create policy "kayit ekleme" on public.student_records
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "kayit guncelleme" on public.student_records;
create policy "kayit guncelleme" on public.student_records
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- konular: giriş yapan herkes okur, yalnızca öğretmen günceller
drop policy if exists "konu okuma" on public.class_content;
create policy "konu okuma" on public.class_content
  for select to authenticated
  using (true);

drop policy if exists "konu guncelleme" on public.class_content;
create policy "konu guncelleme" on public.class_content
  for update to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

-- sorular: öğrenci onaylıları okur; öğretmen hepsini okur ve yönetir
drop policy if exists "soru okuma" on public.questions;
create policy "soru okuma" on public.questions
  for select to authenticated
  using (status = 'approved' or public.is_teacher());

drop policy if exists "soru ekleme" on public.questions;
create policy "soru ekleme" on public.questions
  for insert to authenticated
  with check (public.is_teacher());

drop policy if exists "soru guncelleme" on public.questions;
create policy "soru guncelleme" on public.questions
  for update to authenticated
  using (public.is_teacher())
  with check (public.is_teacher());

drop policy if exists "soru silme" on public.questions;
create policy "soru silme" on public.questions
  for delete to authenticated
  using (public.is_teacher());

-- giriş yapmamış ziyaretçi hiçbir tabloya erişemez
revoke all on public.profiles, public.student_records, public.class_content, public.questions from anon;

-- giriş yapmış kullanıcıya tablo izinleri (hangi satırları görebileceğini yukarıdaki kurallar belirler)
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.student_records to authenticated;
grant select, update on public.class_content to authenticated;
grant select, insert, update, delete on public.questions to authenticated;
grant execute on function public.is_teacher() to authenticated;

-- ---------- öğretmen hesabı ----------
-- 1) Sitede "Kayıt ol" ile öğretmen için bir hesap açın (ör. kullanıcı adı: ogretmen).
-- 2) Aşağıdaki satırdaki kullanıcı adını düzenleyip yalnızca bu satırı çalıştırın:
-- update public.profiles set role = 'teacher' where username = 'ogretmen';
