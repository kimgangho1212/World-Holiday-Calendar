-- World Holiday Calendar (WHC) — 초기 스키마
-- Supabase PostgreSQL. 실행: supabase db push  또는 SQL Editor 에 붙여넣기
-- 원칙: 미래 공휴일을 미리 대량 생성하지 않는다. holidays 테이블에는 공식 확인·관리자 등록·동기화(가까운 연도) 데이터만 저장한다.

create extension if not exists pg_trgm;

-- ───────────────────────── 국가/지역 ─────────────────────────
create table if not exists public.countries (
  id            bigint generated always as identity primary key,
  iso_alpha2    char(2)  not null unique,
  iso_alpha3    char(3)  not null unique,
  name_ko       text not null,
  name_en       text not null,
  name_local    text,
  continent     text not null check (continent in ('asia','europe','north-america','south-america','africa','oceania','antarctica','other')),
  subregion     text,
  flag_code     text not null,
  capital       text,
  timezone      text[] not null default '{}',
  data_coverage text not null default 'none' check (data_coverage in ('official','rules','library','api','none')),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists countries_name_ko_trgm on public.countries using gin (name_ko gin_trgm_ops);
create index if not exists countries_name_en_trgm on public.countries using gin (name_en gin_trgm_ops);
create index if not exists countries_continent_idx on public.countries (continent);

create table if not exists public.subdivisions (
  id               bigint generated always as identity primary key,
  country_id       bigint not null references public.countries(id) on delete cascade,
  subdivision_code text not null,
  name             text not null,
  timezone         text,
  unique (country_id, subdivision_code)
);

-- ───────────────────────── 출처/규칙 ─────────────────────────
create table if not exists public.holiday_sources (
  id              bigint generated always as identity primary key,
  provider_name   text not null,
  country_id      bigint references public.countries(id) on delete set null,
  source_url      text,
  source_type     text not null check (source_type in ('government','public-data','api','library','rules','manual')),
  license         text,
  last_checked_at timestamptz,
  created_at      timestamptz not null default now()
);

create table if not exists public.holiday_rules (
  id                     bigint generated always as identity primary key,
  country_id             bigint not null references public.countries(id) on delete cascade,
  subdivision_id         bigint references public.subdivisions(id) on delete cascade,
  holiday_name           text not null,
  calendar_type          text not null check (calendar_type in ('gregorian','korean-lunar','chinese-lunar','solar-term','easter','orthodox-easter','islamic','hebrew','other-religious')),
  calculation_type       text not null check (calculation_type in ('fixed','nth-weekday','last-weekday','lunar','easter','islamic','hebrew','solar-term','substitute','announced','kr-election')),
  calculation_parameters jsonb not null default '{}'::jsonb,
  effective_from         int,
  effective_until        int,
  supported_year_start   int,
  supported_year_end     int,
  rule_version           text not null,
  source_id              bigint references public.holiday_sources(id) on delete set null,
  created_at             timestamptz not null default now(),
  check (effective_until is null or effective_from is null or effective_until >= effective_from)
);
create index if not exists holiday_rules_country_idx on public.holiday_rules (country_id);

-- ───────────────────────── 공휴일 ─────────────────────────
create table if not exists public.holidays (
  id                  bigint generated always as identity primary key,
  country_id          bigint not null references public.countries(id) on delete cascade,
  subdivision_id      bigint references public.subdivisions(id) on delete cascade,
  date                date not null,
  year                int  not null generated always as (extract(year from date)::int) stored,
  name_local          text not null,
  name_en             text,
  name_ko             text,
  holiday_type        text not null check (holiday_type in ('public','substitute','temporary','bridge','workday','bank','school','optional','observance')),
  is_national         boolean not null default true,
  is_substitute       boolean not null default false,
  is_workday_override boolean not null default false,
  status              text not null default 'unconfirmed' check (status in ('official','expected','variable','unconfirmed','out_of_range','no_data')),
  source_id           bigint references public.holiday_sources(id) on delete set null,
  rule_id             bigint references public.holiday_rules(id) on delete set null,
  note                text,
  verified_at         timestamptz,
  created_by          uuid references auth.users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
-- 동일 국가·지역·날짜·이름 중복 방지 (지역 null 도 하나로 취급)
create unique index if not exists holidays_unique_idx on public.holidays (country_id, coalesce(subdivision_id, 0), date, name_local, holiday_type);
create index if not exists holidays_country_year_idx on public.holidays (country_id, year);
create index if not exists holidays_date_idx on public.holidays (date);
create index if not exists holidays_status_idx on public.holidays (status);

-- 변경 이력
create table if not exists public.holiday_changes (
  id          bigint generated always as identity primary key,
  holiday_id  bigint,
  action      text not null check (action in ('insert','update','delete')),
  old_data    jsonb,
  new_data    jsonb,
  changed_by  uuid,
  changed_at  timestamptz not null default now()
);

create or replace function public.log_holiday_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'DELETE') then
    insert into public.holiday_changes(holiday_id, action, old_data, changed_by) values (old.id, 'delete', to_jsonb(old), auth.uid());
    return old;
  elsif (tg_op = 'UPDATE') then
    new.updated_at := now();
    insert into public.holiday_changes(holiday_id, action, old_data, new_data, changed_by) values (new.id, 'update', to_jsonb(old), to_jsonb(new), auth.uid());
    return new;
  else
    insert into public.holiday_changes(holiday_id, action, new_data, changed_by) values (new.id, 'insert', to_jsonb(new), auth.uid());
    return new;
  end if;
end $$;
drop trigger if exists holidays_audit on public.holidays;
create trigger holidays_audit before insert or update or delete on public.holidays for each row execute function public.log_holiday_change();

-- ───────────────────────── 번역 ─────────────────────────
create table if not exists public.translations (
  id              bigint generated always as identity primary key,
  resource_type   text not null check (resource_type in ('country','holiday','holiday_rule','ui')),
  resource_id     text not null,
  language        text not null,
  translated_text text not null,
  is_verified     boolean not null default false,
  unique (resource_type, resource_id, language)
);

-- ───────────────────────── 회원 ─────────────────────────
create table if not exists public.profiles (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  role          text not null default 'user' check (role in ('user','admin')),
  language      text default 'ko',
  work_weekdays smallint[] default '{1,2,3,4,5}',
  created_at    timestamptz not null default now()
);

create table if not exists public.favorites (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  country_id  bigint not null references public.countries(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, country_id)
);

create table if not exists public.notification_settings (
  id                bigint generated always as identity primary key,
  user_id           uuid not null references auth.users(id) on delete cascade,
  country_id        bigint not null references public.countries(id) on delete cascade,
  notification_type text not null default 'email' check (notification_type in ('email','push')),
  days_before       smallint not null default 1 check (days_before between 0 and 30),
  is_enabled        boolean not null default true,
  unique (user_id, country_id, notification_type)
);

create table if not exists public.user_vacations (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  start_date date not null,
  end_date   date not null,
  check (end_date >= start_date)
);

create table if not exists public.recent_searches (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  country_id  bigint not null references public.countries(id) on delete cascade,
  searched_at timestamptz not null default now()
);

-- ───────────────────────── 운영 ─────────────────────────
create table if not exists public.data_sync_logs (
  id            bigint generated always as identity primary key,
  provider      text not null,
  country_id    bigint references public.countries(id) on delete set null,
  year          int,
  status        text not null check (status in ('success','failed','skipped','partial')),
  error_message text,
  changed_rows  int default 0,
  synced_at     timestamptz not null default now()
);
create index if not exists data_sync_logs_synced_idx on public.data_sync_logs (synced_at desc);

create table if not exists public.holiday_reports (
  id             bigint generated always as identity primary key,
  holiday_id     bigint references public.holidays(id) on delete set null,
  holiday_key    text,
  country_code   char(2),
  holiday_date   date,
  user_id        uuid references auth.users(id) on delete set null,
  report_content text not null check (char_length(report_content) between 5 and 2000),
  review_status  text not null default 'pending' check (review_status in ('pending','accepted','rejected')),
  created_at     timestamptz not null default now()
);

create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
-- 광고 영역은 기본 비활성 (광고 서비스 연결 전 실제 광고처럼 표시하지 않음)
insert into public.site_settings(key, value) values
  ('site', '{"name_ko":"세계 공휴일 달력","name_en":"World Holiday Calendar","logo_url":null}'),
  ('ads', '{"enabled":false,"slots":[]}')
on conflict (key) do nothing;

create table if not exists public.search_stats (
  country_id bigint primary key references public.countries(id) on delete cascade,
  count      bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- ───────────────────────── 권한 함수 ─────────────────────────
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'admin');
$$;

-- 신규 가입 시 프로필 생성
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(user_id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ───────────────────────── RLS ─────────────────────────
alter table public.countries enable row level security;
alter table public.subdivisions enable row level security;
alter table public.holiday_sources enable row level security;
alter table public.holiday_rules enable row level security;
alter table public.holidays enable row level security;
alter table public.holiday_changes enable row level security;
alter table public.translations enable row level security;
alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.notification_settings enable row level security;
alter table public.user_vacations enable row level security;
alter table public.recent_searches enable row level security;
alter table public.data_sync_logs enable row level security;
alter table public.holiday_reports enable row level security;
alter table public.site_settings enable row level security;
alter table public.search_stats enable row level security;

-- 공개 읽기 (참조 데이터)
create policy "public read countries" on public.countries for select using (true);
create policy "public read subdivisions" on public.subdivisions for select using (true);
create policy "public read sources" on public.holiday_sources for select using (true);
create policy "public read rules" on public.holiday_rules for select using (true);
create policy "public read holidays" on public.holidays for select using (true);
create policy "public read translations" on public.translations for select using (true);
create policy "public read site settings" on public.site_settings for select using (true);

-- 관리자 쓰기
create policy "admin write countries" on public.countries for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write subdivisions" on public.subdivisions for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write sources" on public.holiday_sources for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write rules" on public.holiday_rules for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write holidays" on public.holidays for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write translations" on public.translations for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write site settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read changes" on public.holiday_changes for select using (public.is_admin());
create policy "admin read sync logs" on public.data_sync_logs for select using (public.is_admin());
create policy "admin read search stats" on public.search_stats for select using (public.is_admin());

-- 본인 데이터만 (개인정보 보호)
create policy "own profile read" on public.profiles for select using (auth.uid() = user_id or public.is_admin());
create policy "own profile update" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- 일반 회원이 스스로 관리자 권한을 부여하지 못하도록 role 컬럼 수정 권한 제거
revoke update (role) on public.profiles from authenticated, anon;
create policy "own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own notifications" on public.notification_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own vacations" on public.user_vacations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own recent" on public.recent_searches for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 오류 신고: 누구나 작성(로그인 시 본인 id만), 조회/처리는 관리자
create policy "anyone report" on public.holiday_reports for insert with check (user_id is null or user_id = auth.uid());
create policy "admin manage reports" on public.holiday_reports for all using (public.is_admin()) with check (public.is_admin());
