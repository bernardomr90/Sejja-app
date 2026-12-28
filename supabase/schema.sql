-- =============================================================================
-- SEJJA App — banco de dados (Supabase / Postgres)
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em "Run".
-- Pode ser rodado de novo sem perder dados (idempotente onde possível).
--
-- Antes de rodar, ajuste os e-mails dos professores no final do arquivo.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Papéis e acesso
-- -----------------------------------------------------------------------------

do $$ begin
  create type public.app_role as enum ('aluno', 'professor', 'admin');
exception when duplicate_object then null; end $$;

-- Lista de quem pode entrar no app. Só e-mails desta tabela conseguem criar conta.
create table if not exists public.allowed_emails (
  email      text primary key check (email = lower(trim(email)) and email like '%@%'),
  name       text,
  role       public.app_role not null default 'aluno',
  created_at timestamptz not null default now()
);

-- Um perfil por usuário que já entrou no app.
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null unique,
  name         text not null,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz
);

-- Papel do usuário atual. Lê sempre de allowed_emails: remover o e-mail da lista
-- corta o acesso na hora, mesmo para quem já tem conta.
create or replace function public.app_role()
returns public.app_role
language sql stable security definer set search_path = public
as $$
  select a.role
  from public.profiles p
  join public.allowed_emails a on a.email = p.email
  where p.id = auth.uid()
$$;

create or replace function public.is_member() returns boolean
language sql stable as $$ select public.app_role() is not null $$;

create or replace function public.is_staff() returns boolean
language sql stable as $$ select coalesce(public.app_role() in ('professor', 'admin'), false) $$;

create or replace function public.is_admin() returns boolean
language sql stable as $$ select coalesce(public.app_role() = 'admin', false) $$;

-- Antes de criar a conta: recusa e-mail fora da lista.
create or replace function public.check_allowed_email()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.allowed_emails where email = lower(new.email)) then
    raise exception 'email_not_allowed' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- Depois de criar a conta: cria o perfil.
create or replace function public.create_profile()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_name text;
begin
  select coalesce(nullif(trim(name), ''), split_part(lower(new.email), '@', 1))
    into v_name
    from public.allowed_emails where email = lower(new.email);
  insert into public.profiles (id, email, name)
  values (new.id, lower(new.email), coalesce(v_name, split_part(lower(new.email), '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists sejja_check_allowed_email on auth.users;
create trigger sejja_check_allowed_email
  before insert on auth.users
  for each row execute function public.check_allowed_email();

drop trigger if exists sejja_create_profile on auth.users;
create trigger sejja_create_profile
  after insert on auth.users
  for each row execute function public.create_profile();

-- Mantém o nome do perfil igual ao da lista quando a lista muda.
create or replace function public.sync_profile_name()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.name is not null and trim(new.name) <> '' then
    update public.profiles set name = trim(new.name) where email = new.email;
  end if;
  return new;
end $$;

drop trigger if exists sejja_sync_profile_name on public.allowed_emails;
create trigger sejja_sync_profile_name
  after insert or update of name on public.allowed_emails
  for each row execute function public.sync_profile_name();

-- Dados do usuário atual (nome, e-mail, papel) e registro de último acesso.
create or replace function public.me()
returns table (id uuid, email text, name text, role public.app_role)
language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles set last_seen_at = now() where profiles.id = auth.uid();
  return query
    select p.id, p.email, p.name, a.role
    from public.profiles p
    join public.allowed_emails a on a.email = p.email
    where p.id = auth.uid();
end $$;

-- Lista de acessos para o admin: quem está autorizado e quem já entrou.
create or replace function public.access_list()
returns table (email text, name text, role public.app_role, joined_at timestamptz, last_seen_at timestamptz)
language sql stable security definer set search_path = public
as $$
  select a.email, coalesce(p.name, a.name), a.role, p.created_at, p.last_seen_at
  from public.allowed_emails a
  left join public.profiles p on p.email = a.email
  where public.is_admin()
  order by a.role desc, coalesce(p.name, a.name, a.email)
$$;

-- -----------------------------------------------------------------------------
-- Diário de aulas
-- -----------------------------------------------------------------------------

create table if not exists public.positions (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (trim(name) <> ''),
  category        text not null check (category in ('Base','Guarda','Passagem','Raspagem','Controle','Finalização','Defesa')),
  steps           text[] not null default '{}',
  common_mistakes text[] not null default '{}',
  created_by      uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now()
);

create table if not exists public.lessons (
  id         uuid primary key default gen_random_uuid(),
  theme      text not null check (trim(theme) <> ''),
  summary    text not null default '',
  coach      text not null,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Em que dias e turmas a aula foi dada (o mesmo tema pode se repetir na semana).
create table if not exists public.lesson_sessions (
  id         uuid primary key default gen_random_uuid(),
  lesson_id  uuid not null references public.lessons (id) on delete cascade,
  date       date not null,
  time       text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  class_name text not null
);
create index if not exists lesson_sessions_date_idx on public.lesson_sessions (date desc);

create table if not exists public.lesson_positions (
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  position_id uuid not null references public.positions (id) on delete cascade,
  ord         int not null default 0,
  primary key (lesson_id, position_id)
);

create table if not exists public.lesson_videos (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  title       text not null,
  url         text not null check (url ~* '^https://(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/'),
  position_id uuid references public.positions (id) on delete set null,
  ord         int not null default 0
);

-- -----------------------------------------------------------------------------
-- Programa de 16 semanas do Método SEJJA: 3 aulas por semana, gravadas com antecedência
-- Aula 1 = segunda e terça; Aula 2 = quarta e quinta; Aula 3 = sexta (sábado é Open Mat).
-- -----------------------------------------------------------------------------

-- Versões anteriores (conteúdo por semana): nunca usadas; removidas só se vazias.
do $$
declare v_used boolean;
begin
  if to_regclass('public.program_weeks') is not null then
    execute 'select exists (select 1 from public.program_weeks)' into v_used;
    if not v_used then
      -- A política de leitura de posições depende delas; é recriada mais abaixo.
      drop policy if exists member_read on public.positions;
      drop table if exists public.program_week_videos, public.program_week_positions, public.program_weeks;
    end if;
  end if;
  if to_regclass('public.program_content') is not null then
    execute 'select exists (select 1 from public.program_content)' into v_used;
    if not v_used then
      drop policy if exists member_read on public.positions;
      drop table if exists public.program_content_videos, public.program_content_positions, public.program_content;
    end if;
  end if;
end $$;
drop function if exists public.program_week_open(int) cascade;
drop function if exists public.program_week_open(int, int) cascade;
drop function if exists public.save_program_week(jsonb);

-- Uma linha por aula gravada. O ciclo que começou em 2/11/2026 é o Ciclo 1, o primeiro.
-- release_at: fim do último horário da grade no último dia da aula (calculado pelo app,
-- src/lib/program.ts, lessonReleaseOf). Depois disso a aula fica aberta para sempre.
create table if not exists public.program_lessons (
  id         uuid primary key default gen_random_uuid(),
  cycle      int not null check (cycle >= 1),
  week       int not null check (week between 1 and 16),
  aula       int not null check (aula between 1 and 3),
  title      text not null default '',
  summary    text not null default '',
  release_at timestamptz not null,
  updated_by uuid references public.profiles (id) on delete set null default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (cycle, week, aula)
);

create table if not exists public.program_lesson_positions (
  lesson_id   uuid not null references public.program_lessons (id) on delete cascade,
  position_id uuid not null references public.positions (id) on delete cascade,
  ord         int not null default 0,
  primary key (lesson_id, position_id)
);

create table if not exists public.program_lesson_videos (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references public.program_lessons (id) on delete cascade,
  title       text not null,
  url         text not null check (url ~* '^https://(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/'),
  position_id uuid references public.positions (id) on delete set null,
  ord         int not null default 0
);

-- A aula do programa já abriu? (usada pelas políticas)
create or replace function public.program_lesson_open(l uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.program_lessons where id = l and release_at <= now())
$$;

-- -----------------------------------------------------------------------------
-- Fundamentos: posições básicas, sempre abertas (Técnicas > Fundamentos)
-- -----------------------------------------------------------------------------

create table if not exists public.fundamentals (
  position_id uuid primary key references public.positions (id) on delete cascade,
  ord         int not null default 0,
  video_url   text check (video_url is null or video_url ~* '^https://(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/')
);

-- Carga inicial pedida pelos sócios: só os nomes. O passo a passo e o vídeo são
-- preenchidos pelos professores no app.
do $$
declare
  v_name text;
  v_ord  int := 0;
  v_pid  uuid;
begin
  foreach v_name in array array['Postura e base', 'Fuga de quadril', 'Levantada técnica', 'Rolamento', 'Queda para trás'] loop
    select id into v_pid from public.positions where lower(name) = lower(v_name) limit 1;
    if v_pid is null then
      insert into public.positions (name, category) values (v_name, 'Base') returning id into v_pid;
    end if;
    insert into public.fundamentals (position_id, ord) values (v_pid, v_ord) on conflict do nothing;
    v_ord := v_ord + 1;
    v_pid := null;
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- Posição bônus: conteúdo extra, lançado quando o professor quiser
-- -----------------------------------------------------------------------------

-- Liberado a partir de release_at (na hora ou programado) e salvo para sempre.
create table if not exists public.bonuses (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (trim(title) <> ''),
  summary    text not null default '',
  release_at timestamptz not null default now(),
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bonuses_release_idx on public.bonuses (release_at desc);

create table if not exists public.bonus_positions (
  bonus_id    uuid not null references public.bonuses (id) on delete cascade,
  position_id uuid not null references public.positions (id) on delete cascade,
  ord         int not null default 0,
  primary key (bonus_id, position_id)
);

create table if not exists public.bonus_videos (
  id          uuid primary key default gen_random_uuid(),
  bonus_id    uuid not null references public.bonuses (id) on delete cascade,
  title       text not null,
  url         text not null check (url ~* '^https://(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/'),
  position_id uuid references public.positions (id) on delete set null,
  ord         int not null default 0
);

-- O bônus já foi liberado? (usada pelas políticas)
create or replace function public.bonus_open(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bonuses where id = b and release_at <= now())
$$;

-- -----------------------------------------------------------------------------
-- Do aluno: anotações, favoritos, dúvidas
-- -----------------------------------------------------------------------------

create table if not exists public.notes (
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lesson_id  uuid not null references public.lessons (id) on delete cascade,
  text       text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.favorites (
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  position_id uuid not null references public.positions (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, position_id)
);

create table if not exists public.questions (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  text        text not null check (trim(text) <> ''),
  created_at  timestamptz not null default now(),
  answer      text,
  answered_by uuid references public.profiles (id) on delete set null,
  answered_at timestamptz,
  is_public   boolean not null default false
);

-- Dúvida em aula do Diário, em aula do programa ou em bônus (uma origem só).
alter table public.questions alter column lesson_id drop not null;
alter table public.questions add column if not exists program_lesson_id uuid references public.program_lessons (id) on delete cascade;
alter table public.questions add column if not exists bonus_id uuid references public.bonuses (id) on delete cascade;
-- Quando o aluno viu a resposta (aviso "Sua dúvida foi respondida" no Início).
alter table public.questions add column if not exists answer_seen_at timestamptz;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'questions_one_source') then
    alter table public.questions add constraint questions_one_source
      check (num_nonnulls(lesson_id, program_lesson_id, bonus_id) = 1);
  end if;
end $$;

-- Resposta nova ou editada: o aluno é avisado de novo.
create or replace function public.questions_reset_seen() returns trigger
language plpgsql as $$
begin
  if new.answer is distinct from old.answer then
    new.answer_seen_at := null;
  end if;
  return new;
end $$;

drop trigger if exists questions_reset_seen on public.questions;
create trigger questions_reset_seen before update of answer on public.questions
  for each row execute function public.questions_reset_seen();

-- O aluno marca como vistas as respostas das suas dúvidas (ele não pode editar a tabela).
create or replace function public.mark_answers_seen() returns void
language sql security definer set search_path = public as $$
  update public.questions set answer_seen_at = now()
   where user_id = auth.uid() and answer is not null and answer_seen_at is null;
$$;

-- -----------------------------------------------------------------------------
-- Pesquisa de satisfação
-- -----------------------------------------------------------------------------

-- Por aula: um toque ("bem", "parte", "nao") e, se houver dificuldade, as posições.
create table if not exists public.lesson_feedback (
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  level        text not null check (level in ('bem', 'parte', 'nao')),
  position_ids uuid[] not null default '{}',
  comment      text,
  created_at   timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Da academia: uma pesquisa por mês.
create table if not exists public.surveys (
  id                uuid primary key default gen_random_uuid(),
  month             date not null unique check (extract(day from month) = 1),
  rotating_question text not null
);

create table if not exists public.survey_responses (
  user_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  survey_id       uuid not null references public.surveys (id) on delete cascade,
  score           int not null check (score between 0 and 10),
  improve         text,
  rotating_answer text,
  can_contact     boolean not null default false,
  created_at      timestamptz not null default now(),
  primary key (user_id, survey_id)
);

-- Pesquisa do mês atual (cria se ainda não existir) e se o usuário já respondeu.
create or replace function public.current_survey()
returns table (id uuid, month date, rotating_question text, answered boolean)
language plpgsql security definer set search_path = public
as $$
declare
  v_month date := date_trunc('month', (now() at time zone 'America/Sao_Paulo'))::date;
  v_questions text[] := array[
    'O que você acha do ambiente da SEJJA (espaço, limpeza, organização)?',
    'Os horários das aulas atendem à sua rotina?',
    'Como você se sente acolhido pela equipe e pelos colegas?',
    'O que você acha da didática e do ritmo das aulas?',
    'O que te faria treinar mais vezes por semana?',
    'Como foi a sua evolução técnica nos últimos meses?'
  ];
begin
  if not public.is_member() then
    return;
  end if;
  insert into public.surveys (month, rotating_question)
  values (v_month, v_questions[1 + (extract(month from v_month)::int % array_length(v_questions, 1))])
  on conflict on constraint surveys_month_key do nothing;
  return query
    select s.id, s.month, s.rotating_question,
           exists (select 1 from public.survey_responses r where r.survey_id = s.id and r.user_id = auth.uid())
    from public.surveys s where s.month = v_month;
end $$;

-- -----------------------------------------------------------------------------
-- Salvar aula (atômico): aula + dias/turmas + posições (inclusive novas) + vídeos
-- -----------------------------------------------------------------------------
-- p = {
--   id?, theme, summary, coach,
--   sessions:  [{date, time, class_name}],
--   positions: [{id} | {name, category, steps[], common_mistakes[]}],   -- na ordem
--   videos:    [{title, url, position_index?}]                          -- índice em positions
-- }
create or replace function public.save_lesson(p jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_id   uuid := nullif(p->>'id', '')::uuid;
  v_pos  jsonb;
  v_pid  uuid;
  v_pids uuid[] := '{}';
  v_ord  int := 0;
  v_vid  jsonb;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if v_id is null then
    insert into public.lessons (theme, summary, coach)
    values (p->>'theme', coalesce(p->>'summary', ''), p->>'coach')
    returning id into v_id;
  else
    update public.lessons
       set theme = p->>'theme', summary = coalesce(p->>'summary', ''), coach = p->>'coach', updated_at = now()
     where id = v_id;
    if not found then raise exception 'lesson_not_found'; end if;
    delete from public.lesson_sessions  where lesson_id = v_id;
    delete from public.lesson_positions where lesson_id = v_id;
    delete from public.lesson_videos    where lesson_id = v_id;
  end if;

  insert into public.lesson_sessions (lesson_id, date, time, class_name)
  select v_id, (s->>'date')::date, s->>'time', s->>'class_name'
  from jsonb_array_elements(coalesce(p->'sessions', '[]')) s;

  if not exists (select 1 from public.lesson_sessions where lesson_id = v_id) then
    raise exception 'lesson_needs_session';
  end if;

  for v_pos in select * from jsonb_array_elements(coalesce(p->'positions', '[]')) loop
    if v_pos ? 'id' and nullif(v_pos->>'id', '') is not null then
      v_pid := (v_pos->>'id')::uuid;
    else
      insert into public.positions (name, category, steps, common_mistakes)
      values (
        trim(v_pos->>'name'),
        v_pos->>'category',
        coalesce(array(select jsonb_array_elements_text(v_pos->'steps')), '{}'),
        coalesce(array(select jsonb_array_elements_text(v_pos->'common_mistakes')), '{}')
      )
      returning id into v_pid;
    end if;
    v_pids := v_pids || v_pid;
    insert into public.lesson_positions (lesson_id, position_id, ord)
    values (v_id, v_pid, v_ord) on conflict do nothing;
    v_ord := v_ord + 1;
  end loop;

  v_ord := 0;
  for v_vid in select * from jsonb_array_elements(coalesce(p->'videos', '[]')) loop
    insert into public.lesson_videos (lesson_id, title, url, position_id, ord)
    values (
      v_id,
      coalesce(nullif(trim(v_vid->>'title'), ''), 'Vídeo da aula'),
      v_vid->>'url',
      case when v_vid ? 'position_index' and v_vid->>'position_index' is not null
           then v_pids[(v_vid->>'position_index')::int + 1] end,
      v_ord
    );
    v_ord := v_ord + 1;
  end loop;

  return v_id;
end $$;

-- Grava uma aula do programa (professores). Devolve o id.
-- p = { cycle, week, aula, title, summary, release_at,
--       positions: [{id} | {name, category, steps[], common_mistakes[]}], videos: [{title, url, position_index?}] }
create or replace function public.save_program_lesson(p jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_id   uuid;
  v_pos  jsonb;
  v_pid  uuid;
  v_pids uuid[] := '{}';
  v_ord  int := 0;
  v_vid  jsonb;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  insert into public.program_lessons (cycle, week, aula, title, summary, release_at)
  values ((p->>'cycle')::int, (p->>'week')::int, (p->>'aula')::int,
          coalesce(p->>'title', ''), coalesce(p->>'summary', ''), (p->>'release_at')::timestamptz)
  on conflict (cycle, week, aula) do update
    set title = excluded.title, summary = excluded.summary, release_at = excluded.release_at,
        updated_by = auth.uid(), updated_at = now()
  returning id into v_id;

  delete from public.program_lesson_positions where lesson_id = v_id;
  delete from public.program_lesson_videos    where lesson_id = v_id;

  for v_pos in select * from jsonb_array_elements(coalesce(p->'positions', '[]')) loop
    if v_pos ? 'id' and nullif(v_pos->>'id', '') is not null then
      v_pid := (v_pos->>'id')::uuid;
    else
      insert into public.positions (name, category, steps, common_mistakes)
      values (
        trim(v_pos->>'name'),
        v_pos->>'category',
        coalesce(array(select jsonb_array_elements_text(v_pos->'steps')), '{}'),
        coalesce(array(select jsonb_array_elements_text(v_pos->'common_mistakes')), '{}')
      )
      returning id into v_pid;
    end if;
    v_pids := v_pids || v_pid;
    insert into public.program_lesson_positions (lesson_id, position_id, ord)
    values (v_id, v_pid, v_ord) on conflict do nothing;
    v_ord := v_ord + 1;
  end loop;

  v_ord := 0;
  for v_vid in select * from jsonb_array_elements(coalesce(p->'videos', '[]')) loop
    insert into public.program_lesson_videos (lesson_id, title, url, position_id, ord)
    values (
      v_id,
      coalesce(nullif(trim(v_vid->>'title'), ''), 'Vídeo da aula'),
      v_vid->>'url',
      case when v_vid ? 'position_index' and v_vid->>'position_index' is not null
           then v_pids[(v_vid->>'position_index')::int + 1] end,
      v_ord
    );
    v_ord := v_ord + 1;
  end loop;

  return v_id;
end $$;

-- Cria ou edita um fundamento (professores). Devolve o id da posição.
-- p = { position_id?, name, category, steps[], common_mistakes[], video_url?, ord? }
create or replace function public.save_fundamental(p jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_pid uuid := nullif(p->>'position_id', '')::uuid;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if v_pid is null then
    insert into public.positions (name, category, steps, common_mistakes)
    values (
      trim(p->>'name'), p->>'category',
      coalesce(array(select jsonb_array_elements_text(p->'steps')), '{}'),
      coalesce(array(select jsonb_array_elements_text(p->'common_mistakes')), '{}')
    )
    returning id into v_pid;
  else
    update public.positions
       set name = trim(p->>'name'), category = p->>'category',
           steps = coalesce(array(select jsonb_array_elements_text(p->'steps')), '{}'),
           common_mistakes = coalesce(array(select jsonb_array_elements_text(p->'common_mistakes')), '{}')
     where id = v_pid;
    if not found then raise exception 'position_not_found'; end if;
  end if;
  insert into public.fundamentals (position_id, ord, video_url)
  values (v_pid, coalesce((p->>'ord')::int, (select coalesce(max(ord) + 1, 0) from public.fundamentals)), nullif(p->>'video_url', ''))
  on conflict (position_id) do update set video_url = excluded.video_url;
  return v_pid;
end $$;

-- Grava um bônus (professores). Devolve o id.
-- p = { id?, title, summary, release_at, positions: [{id} | {name, category, steps[], common_mistakes[]}],
--       videos: [{title, url, position_index?}] }
create or replace function public.save_bonus(p jsonb)
returns uuid
language plpgsql security invoker set search_path = public
as $$
declare
  v_id   uuid := nullif(p->>'id', '')::uuid;
  v_pos  jsonb;
  v_pid  uuid;
  v_pids uuid[] := '{}';
  v_ord  int := 0;
  v_vid  jsonb;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if v_id is null then
    insert into public.bonuses (title, summary, release_at)
    values (p->>'title', coalesce(p->>'summary', ''), coalesce((p->>'release_at')::timestamptz, now()))
    returning id into v_id;
  else
    update public.bonuses
       set title = p->>'title', summary = coalesce(p->>'summary', ''),
           release_at = coalesce((p->>'release_at')::timestamptz, release_at), updated_at = now()
     where id = v_id;
    if not found then raise exception 'bonus_not_found'; end if;
    delete from public.bonus_positions where bonus_id = v_id;
    delete from public.bonus_videos    where bonus_id = v_id;
  end if;

  for v_pos in select * from jsonb_array_elements(coalesce(p->'positions', '[]')) loop
    if v_pos ? 'id' and nullif(v_pos->>'id', '') is not null then
      v_pid := (v_pos->>'id')::uuid;
    else
      insert into public.positions (name, category, steps, common_mistakes)
      values (
        trim(v_pos->>'name'),
        v_pos->>'category',
        coalesce(array(select jsonb_array_elements_text(v_pos->'steps')), '{}'),
        coalesce(array(select jsonb_array_elements_text(v_pos->'common_mistakes')), '{}')
      )
      returning id into v_pid;
    end if;
    v_pids := v_pids || v_pid;
    insert into public.bonus_positions (bonus_id, position_id, ord)
    values (v_id, v_pid, v_ord) on conflict do nothing;
    v_ord := v_ord + 1;
  end loop;

  v_ord := 0;
  for v_vid in select * from jsonb_array_elements(coalesce(p->'videos', '[]')) loop
    insert into public.bonus_videos (bonus_id, title, url, position_id, ord)
    values (
      v_id,
      coalesce(nullif(trim(v_vid->>'title'), ''), 'Posição bônus'),
      v_vid->>'url',
      case when v_vid ? 'position_index' and v_vid->>'position_index' is not null
           then v_pids[(v_vid->>'position_index')::int + 1] end,
      v_ord
    );
    v_ord := v_ord + 1;
  end loop;

  return v_id;
end $$;

-- -----------------------------------------------------------------------------
-- Permissões (RLS)
-- -----------------------------------------------------------------------------

alter table public.allowed_emails   enable row level security;
alter table public.profiles         enable row level security;
alter table public.positions        enable row level security;
alter table public.lessons          enable row level security;
alter table public.lesson_sessions  enable row level security;
alter table public.lesson_positions enable row level security;
alter table public.lesson_videos    enable row level security;
alter table public.notes            enable row level security;
alter table public.favorites        enable row level security;
alter table public.questions        enable row level security;
alter table public.lesson_feedback  enable row level security;
alter table public.surveys          enable row level security;
alter table public.survey_responses enable row level security;
alter table public.program_lessons          enable row level security;
alter table public.program_lesson_positions enable row level security;
alter table public.program_lesson_videos    enable row level security;
alter table public.fundamentals             enable row level security;
alter table public.bonuses         enable row level security;
alter table public.bonus_positions enable row level security;
alter table public.bonus_videos    enable row level security;

-- Recria as políticas do zero (permite rodar o arquivo de novo).
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Lista de acessos: só o admin.
create policy admin_all on public.allowed_emails for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Perfis: cada um vê o seu; professores veem todos (para saber quem perguntou).
create policy own_or_staff on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());

-- Conteúdo das aulas: membros leem; professores escrevem.
-- Posições: o aluno vê os fundamentos e as que já apareceram numa aula do diário, numa
-- aula do programa já aberta ou num bônus já liberado. As das semanas futuras ficam ocultas até a liberação.
create policy member_read on public.positions for select to authenticated using (
  public.is_staff() or (public.is_member() and (
    exists (select 1 from public.lesson_positions lp where lp.position_id = positions.id)
    or exists (select 1 from public.fundamentals f where f.position_id = positions.id)
    or exists (select 1 from public.program_lesson_positions pp
               where pp.position_id = positions.id and public.program_lesson_open(pp.lesson_id))
    or exists (select 1 from public.bonus_positions bp
               where bp.position_id = positions.id and public.bonus_open(bp.bonus_id))
  ))
);
create policy member_read on public.lessons          for select to authenticated using (public.is_member());
create policy member_read on public.lesson_sessions  for select to authenticated using (public.is_member());
create policy member_read on public.lesson_positions for select to authenticated using (public.is_member());
create policy member_read on public.lesson_videos    for select to authenticated using (public.is_member());

create policy staff_write on public.positions        for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.lessons          for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.lesson_sessions  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.lesson_positions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.lesson_videos    for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Programa: professores veem e editam tudo; alunos leem só as aulas já abertas.
create policy read_open on public.program_lessons for select to authenticated
  using (public.is_staff() or (public.is_member() and release_at <= now()));
create policy read_open on public.program_lesson_positions for select to authenticated
  using (public.is_staff() or (public.is_member() and public.program_lesson_open(lesson_id)));
create policy read_open on public.program_lesson_videos for select to authenticated
  using (public.is_staff() or (public.is_member() and public.program_lesson_open(lesson_id)));
create policy staff_write on public.program_lessons          for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.program_lesson_positions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.program_lesson_videos    for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Fundamentos: todos os membros leem; professores editam.
create policy member_read on public.fundamentals for select to authenticated using (public.is_member());
create policy staff_write on public.fundamentals for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Bônus: professores veem e editam tudo; alunos leem só os já liberados.
create policy read_open on public.bonuses for select to authenticated
  using (public.is_staff() or (public.is_member() and release_at <= now()));
create policy read_open on public.bonus_positions for select to authenticated
  using (public.is_staff() or (public.is_member() and public.bonus_open(bonus_id)));
create policy read_open on public.bonus_videos for select to authenticated
  using (public.is_staff() or (public.is_member() and public.bonus_open(bonus_id)));
create policy staff_write on public.bonuses         for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.bonus_positions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy staff_write on public.bonus_videos    for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Anotações e favoritos: só o dono.
create policy own on public.notes for all to authenticated
  using (user_id = auth.uid() and public.is_member()) with check (user_id = auth.uid() and public.is_member());
create policy own on public.favorites for all to authenticated
  using (user_id = auth.uid() and public.is_member()) with check (user_id = auth.uid() and public.is_member());

-- Dúvidas: o aluno cria e vê as suas e as respostas públicas; professores veem e respondem todas.
create policy read on public.questions for select to authenticated
  using (public.is_member() and (user_id = auth.uid() or (is_public and answer is not null) or public.is_staff()));
create policy create_own on public.questions for insert to authenticated
  with check (user_id = auth.uid() and public.is_member() and answer is null and answered_by is null and not is_public
              and answer_seen_at is null
              and (program_lesson_id is null or public.program_lesson_open(program_lesson_id))
              and (bonus_id is null or public.bonus_open(bonus_id)));
create policy staff_answer on public.questions for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy delete_own_or_staff on public.questions for delete to authenticated
  using (user_id = auth.uid() or public.is_staff());

-- Pesquisa: cada um grava e vê só as próprias respostas. Professores leem pelas views agregadas.
create policy own on public.lesson_feedback for all to authenticated
  using (user_id = auth.uid() and public.is_member()) with check (user_id = auth.uid() and public.is_member());
create policy member_read on public.surveys for select to authenticated using (public.is_member());
create policy own on public.survey_responses for all to authenticated
  using (user_id = auth.uid() and public.is_member()) with check (user_id = auth.uid() and public.is_member());

-- O visitante não autenticado não acessa nada.
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon, public;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.me(), public.access_list(), public.current_survey(), public.save_lesson(jsonb),
  public.save_program_lesson(jsonb), public.program_lesson_open(uuid), public.save_fundamental(jsonb),
  public.save_bonus(jsonb), public.bonus_open(uuid), public.mark_answers_seen(),
  public.app_role(), public.is_member(), public.is_staff(), public.is_admin() to authenticated;
-- Os gatilhos de auth.users rodam como o serviço de autenticação.
grant execute on function public.check_allowed_email(), public.create_profile(), public.sync_profile_name()
  to supabase_auth_admin;

-- -----------------------------------------------------------------------------
-- Painel de pesquisa (somente agregados; sem identificar o aluno)
-- -----------------------------------------------------------------------------

-- Clareza por aula. Professor vê as aulas que ele registrou; admin vê todas.
create or replace view public.lesson_clarity
with (security_barrier) as
select l.id as lesson_id, l.theme, l.coach, l.created_by,
       (select min(s.date) from public.lesson_sessions s where s.lesson_id = l.id) as first_date,
       count(f.*)                                   as responses,
       count(f.*) filter (where f.level = 'bem')    as bem,
       count(f.*) filter (where f.level = 'parte')  as parte,
       count(f.*) filter (where f.level = 'nao')    as nao
from public.lessons l
left join public.lesson_feedback f on f.lesson_id = l.id
where public.is_admin() or (public.is_staff() and l.created_by = auth.uid())
group by l.id;

-- Posições que mais geraram dificuldade.
create or replace view public.position_clarity
with (security_barrier) as
select p.id as position_id, p.name, p.category, count(*) as confused
from public.lesson_feedback f
join public.lessons l on l.id = f.lesson_id
cross join lateral unnest(f.position_ids) as pid
join public.positions p on p.id = pid
where public.is_admin() or (public.is_staff() and l.created_by = auth.uid())
group by p.id;

-- Comentários das aulas, sem autor.
create or replace view public.lesson_feedback_comments
with (security_barrier) as
select f.lesson_id, l.theme, f.level, f.comment, f.created_at
from public.lesson_feedback f
join public.lessons l on l.id = f.lesson_id
where f.comment is not null and trim(f.comment) <> ''
  and (public.is_admin() or (public.is_staff() and l.created_by = auth.uid()));

-- Comparação entre professores: só admin.
create or replace view public.coach_clarity
with (security_barrier) as
select l.coach,
       count(f.*)                                as responses,
       count(f.*) filter (where f.level = 'bem') as bem
from public.lessons l
join public.lesson_feedback f on f.lesson_id = l.id
where public.is_admin()
group by l.coach;

-- NPS por mês: professores e sócios.
create or replace view public.survey_summary
with (security_barrier) as
select s.id as survey_id, s.month, s.rotating_question,
       count(r.*)                                   as responses,
       count(r.*) filter (where r.score >= 9)       as promoters,
       count(r.*) filter (where r.score between 7 and 8) as passives,
       count(r.*) filter (where r.score <= 6)       as detractors,
       round(avg(r.score)::numeric, 1)              as avg_score
from public.surveys s
left join public.survey_responses r on r.survey_id = s.id
where public.is_staff()
group by s.id;

-- Comentários da pesquisa mensal. Nome e e-mail só quando o aluno autorizou contato.
create or replace view public.survey_comments
with (security_barrier) as
select r.survey_id, s.month, r.score, r.improve, r.rotating_answer, r.created_at,
       case when r.can_contact then p.name  end as contact_name,
       case when r.can_contact then p.email end as contact_email
from public.survey_responses r
join public.surveys s on s.id = r.survey_id
join public.profiles p on p.id = r.user_id
where public.is_staff()
  and (coalesce(trim(r.improve), '') <> '' or coalesce(trim(r.rotating_answer), '') <> '');

revoke all on public.lesson_clarity, public.position_clarity, public.lesson_feedback_comments,
  public.coach_clarity, public.survey_summary, public.survey_comments from anon;
grant select on public.lesson_clarity, public.position_clarity, public.lesson_feedback_comments,
  public.coach_clarity, public.survey_summary, public.survey_comments to authenticated;

-- =============================================================================
-- CARGA INICIAL — ajuste os e-mails antes de rodar.
-- Os alunos são incluídos depois, pela tela Professor > Acessos (admin).
-- =============================================================================
insert into public.allowed_emails (email, name, role) values
  ('luiza@exemplo.com',    'Luiza Duarte',       'admin'),
  ('bernardo@exemplo.com', 'Bernardo Ribeiro',   'admin'),
  ('matheus@exemplo.com',  'Matheus Nascimento', 'professor'),
  ('ana@exemplo.com',      'Ana Tanganelli',     'professor'),
  ('fernando@exemplo.com', 'Fernando Portella',  'professor')
on conflict (email) do update set name = excluded.name, role = excluded.role;
