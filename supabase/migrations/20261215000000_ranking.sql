-- Ranking global de recordes.
-- Rode no Supabase em SQL Editor → New query → cole tudo → Run.
-- O site usa só a chave anon: quem visita pode ler o ranking e enviar notas,
-- mas não pode editar nem apagar nada.

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  nickname text not null
    check (
      char_length(nickname) between 2 and 20
      and nickname = btrim(nickname)
      and nickname !~ '[[:cntrl:]<>]'
    ),
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  score smallint not null check (score >= 0 and score <= total),
  total smallint not null check (total = 10),
  created_at timestamptz not null default now()
);

create index if not exists scores_level_score_idx
  on public.scores (level, score desc, created_at asc);

-- Antiflood simples: o mesmo nickname só envia uma nota por nível a cada 30 s.
create or replace function public.scores_throttle()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.scores s
    where s.level = new.level
      and lower(s.nickname) = lower(new.nickname)
      and s.created_at > now() - interval '30 seconds'
  ) then
    raise exception 'Aguarde alguns segundos antes de enviar outra nota.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists scores_throttle on public.scores;
create trigger scores_throttle
  before insert on public.scores
  for each row execute function public.scores_throttle();

-- RLS: leitura pública e inserção pública; sem update nem delete.
alter table public.scores enable row level security;

drop policy if exists "ranking: leitura pública" on public.scores;
create policy "ranking: leitura pública"
  on public.scores for select
  to anon, authenticated
  using (true);

drop policy if exists "ranking: envio público" on public.scores;
create policy "ranking: envio público"
  on public.scores for insert
  to anon, authenticated
  with check (true);

-- Permissões por coluna: o cliente não escolhe id nem created_at.
revoke all on public.scores from anon, authenticated;
grant select on public.scores to anon, authenticated;
grant insert (nickname, level, score, total) on public.scores to anon, authenticated;

-- Melhor nota de cada nickname por nível (empate: quem chegou primeiro).
create or replace view public.leaderboard
with (security_invoker = true) as
select distinct on (level, lower(nickname))
  nickname, level, score, total, created_at
from public.scores
order by level, lower(nickname), score desc, created_at asc;

revoke all on public.leaderboard from anon, authenticated;
grant select on public.leaderboard to anon, authenticated;

-- Faz a API do Supabase enxergar as tabelas novas na hora.
notify pgrst, 'reload schema';
