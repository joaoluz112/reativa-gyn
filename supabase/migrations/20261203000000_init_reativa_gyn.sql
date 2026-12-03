-- Schema inicial do Reativa GYN no Supabase Postgres
-- Aplica-se a relatos colaborativos (reports), manifestações de interesse (interests)
-- e contagem agregada pública sem exposição de PII (property_interest_counts).

create schema if not exists internal;

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('imovel_ocioso', 'lote_vazio', 'apartamento_vazio', 'carencia', 'problema')),
  bairro text not null,
  polo text not null,
  lat double precision not null check (lat between -16.88 and -16.45),
  lon double precision not null check (lon between -49.50 and -49.05),
  titulo text not null check (char_length(btrim(titulo)) >= 3),
  descricao text not null check (char_length(btrim(descricao)) >= 5),
  estado_imovel text,
  autor text not null default 'Morador local',
  confirmacoes integer not null default 1 check (confirmacoes >= 1),
  status text not null default 'Não verificado' check (status in ('Não verificado', 'Verificado')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_created_at on public.reports (created_at desc);
create index if not exists idx_reports_polo_tipo on public.reports (polo, tipo);

create table if not exists public.interests (
  id bigint generated always as identity primary key,
  property_id text not null check (char_length(btrim(property_id)) >= 1),
  nome text not null check (char_length(btrim(nome)) >= 2),
  contato text not null check (char_length(btrim(contato)) >= 3),
  perfil text not null default 'empreender' check (perfil in ('morar', 'empreender', 'trabalhar', 'consumir', 'empresa', 'cidadao')),
  uso_compartilhado boolean not null default false,
  mensagem text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_interests_property_id on public.interests (property_id);

create table if not exists public.property_interest_counts (
  property_id text primary key,
  total_count bigint not null default 0 check (total_count >= 0),
  updated_at timestamptz not null default now()
);

create or replace function internal.increment_property_interest_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.property_interest_counts (property_id, total_count, updated_at)
  values (new.property_id, 1, now())
  on conflict (property_id)
  do update set
    total_count = public.property_interest_counts.total_count + 1,
    updated_at = now();
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'trg_increment_property_interest_count'
  ) then
    create trigger trg_increment_property_interest_count
    after insert on public.interests
    for each row
    execute function internal.increment_property_interest_count();
  end if;
end $$;

alter table public.reports enable row level security;
alter table public.interests enable row level security;
alter table public.property_interest_counts enable row level security;

create policy "reports_public_read"
  on public.reports for select
  to anon, authenticated
  using (true);

create policy "reports_public_insert"
  on public.reports for insert
  to anon, authenticated
  with check (
    tipo in ('imovel_ocioso', 'lote_vazio', 'apartamento_vazio', 'carencia', 'problema')
    and lat between -16.88 and -16.45
    and lon between -49.50 and -49.05
    and char_length(btrim(titulo)) >= 3
    and char_length(btrim(descricao)) >= 5
  );

create policy "reports_public_confirm_update"
  on public.reports for update
  to anon, authenticated
  using (status in ('Não verificado', 'Verificado'))
  with check (
    confirmacoes >= 1
    and status in ('Não verificado', 'Verificado')
    and char_length(btrim(titulo)) >= 3
  );

create policy "interests_public_insert_only"
  on public.interests for insert
  to anon, authenticated
  with check (
    char_length(btrim(property_id)) >= 1
    and char_length(btrim(nome)) >= 2
    and char_length(btrim(contato)) >= 3
  );

create policy "property_interest_counts_public_read"
  on public.property_interest_counts for select
  to anon, authenticated
  using (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.reports to anon, authenticated;
grant insert on public.interests to anon, authenticated;
grant select on public.property_interest_counts to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
