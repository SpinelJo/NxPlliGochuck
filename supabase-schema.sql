-- Supabase SQL Editor에서 실행하세요.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.attendees (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  color_name text not null,
  color_hex text not null unique check (color_hex in (
    '#35B99A','#E5C83B','#E65363','#8961D5','#D83270',
    '#F18A43','#48A9DE','#B18BDF','#F07878','#239B78',
    '#F3A77E','#E58CB5','#6488E8','#91B943','#98518D'
  )),
  created_at timestamptz not null default now()
);
create table if not exists public.appearances (
  id uuid primary key default gen_random_uuid(),
  attendee_id uuid not null references public.attendees(id) on delete cascade,
  concert_day text not null check (concert_day in ('첫콘','중콘','막콘')),
  section_code text not null,
  unique(attendee_id, concert_day)
);
create index if not exists appearances_day_section_idx on public.appearances(concert_day, section_code);
alter table public.admin_users enable row level security;
alter table public.attendees enable row level security;
alter table public.appearances enable row level security;

-- 공개 사용자는 참석자/구역을 읽기만 할 수 있습니다.
create policy "public can read attendees" on public.attendees for select using (true);
create policy "public can read appearances" on public.appearances for select using (true);

-- admin_users 테이블에 등록된 계정만 수정할 수 있습니다.
create policy "admins manage attendees" on public.attendees for all
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admins manage appearances" on public.appearances for all
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "admins can read own admin record" on public.admin_users for select
using (user_id = auth.uid());

-- 참석자 수 15명 제한 (동시 등록도 DB에서 제한)
create or replace function public.enforce_attendee_limit()
returns trigger language plpgsql as $$
begin
  if (select count(*) from public.attendees) >= 15 then
    raise exception '최대 참석자는 15명입니다.';
  end if;
  return new;
end;
$$;
drop trigger if exists attendee_limit_trigger on public.attendees;
create trigger attendee_limit_trigger before insert on public.attendees
for each row execute function public.enforce_attendee_limit();

-- 최초 관리자 등록은 Supabase Auth에서 계정을 만든 뒤,
-- SQL Editor에서 아래 명령의 UUID를 실제 auth.users.id로 바꿔 실행하세요.
-- insert into public.admin_users(user_id) values ('YOUR-AUTH-USER-UUID');
