-- =============================================
-- FormBuilder - Script SQL para Supabase
-- Execute no SQL Editor do Supabase Dashboard
-- =============================================

-- ─── Tabela de formulários ───────────────────────────────────────────────────
create table if not exists public.forms (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references auth.users(id) on delete cascade,
  title         text not null,
  description   text,
  slug          text not null unique,
  fields        jsonb not null default '[]',
  is_active     boolean not null default true,
  response_limit integer,
  expires_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── Tabela de respostas ──────────────────────────────────────────────────────
create table if not exists public.form_responses (
  id                    uuid primary key default gen_random_uuid(),
  form_id               uuid not null references public.forms(id) on delete cascade,
  respondent_identifier text,
  answers               jsonb not null default '{}',
  submitted_at          timestamptz not null default now()
);

-- ─── Índices ──────────────────────────────────────────────────────────────────
create index if not exists idx_forms_owner_id    on public.forms(owner_id);
create index if not exists idx_forms_slug        on public.forms(slug);
create index if not exists idx_responses_form_id on public.form_responses(form_id);
create index if not exists idx_responses_submitted on public.form_responses(submitted_at);

-- ─── Row Level Security (RLS) ─────────────────────────────────────────────────
alter table public.forms enable row level security;
alter table public.form_responses enable row level security;

-- Formulários: dono pode tudo
create policy "Owner can manage their forms"
  on public.forms
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Formulários: qualquer um pode ler formulários ativos (para responder)
create policy "Anyone can read active forms"
  on public.forms
  for select
  using (is_active = true);

-- Respostas: dono do formulário pode ler as respostas
create policy "Owner can read responses"
  on public.form_responses
  for select
  using (
    exists (
      select 1 from public.forms
      where id = form_id and owner_id = auth.uid()
    )
  );

-- Respostas: qualquer um pode inserir (respondentes anônimos)
create policy "Anyone can submit a response"
  on public.form_responses
  for insert
  with check (
    exists (
      select 1 from public.forms
      where id = form_id and is_active = true
    )
  );

-- ─── Trigger: atualiza updated_at automaticamente ─────────────────────────────
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on public.forms
  for each row execute function public.handle_updated_at();
