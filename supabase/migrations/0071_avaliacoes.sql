-- Etapa 3: avaliações de igrejas e líderes, aprovadas pelo admin antes de aparecer.

create table public.perfil_avaliacoes (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  nota smallint not null check (nota between 1 and 5),
  texto text not null check (char_length(texto) between 10 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  resposta text check (resposta is null or char_length(resposta) between 1 and 1000),
  resposta_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (perfil_id, member_id)
);

alter table public.perfil_avaliacoes enable row level security;
create index perfil_avaliacoes_perfil_idx on public.perfil_avaliacoes (perfil_id, status);

-- Só o admin lê e modera pelo painel; o resto passa pelas funções abaixo.
create policy "admin_select_perfil_avaliacoes" on public.perfil_avaliacoes
  for select to authenticated using (public.is_admin());
create policy "admin_update_perfil_avaliacoes" on public.perfil_avaliacoes
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_delete_perfil_avaliacoes" on public.perfil_avaliacoes
  for delete to authenticated using (public.is_admin());

-- "Maria Souza Lima" vira "Maria L."
create or replace function public.nome_curto(p_nome text)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when position(' ' in trim(p_nome)) > 0
      then split_part(trim(p_nome), ' ', 1) || ' ' || upper(left(regexp_replace(trim(p_nome), '^.*\s', ''), 1)) || '.'
    else trim(p_nome)
  end;
$$;

-- Avaliações aprovadas de um perfil aprovado, com a média.
create or replace function public.avaliacoes_do_perfil(p_perfil_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total', count(*),
    'media', coalesce(round(avg(a.nota)::numeric, 1), 0),
    'itens', coalesce(
      (jsonb_agg(
        jsonb_build_object('id', a.id, 'nome', public.nome_curto(m.name), 'nota', a.nota, 'texto', a.texto,
                           'resposta', a.resposta, 'resposta_em', a.resposta_em, 'data', a.created_at)
        order by a.created_at desc
      ) filter (where a.id is not null)),
      '[]'::jsonb)
  )
  from perfil_avaliacoes a
  join members m on m.id = a.member_id
  join perfis p on p.id = a.perfil_id and p.status = 'approved'
  where a.perfil_id = p_perfil_id and a.status = 'approved';
$$;

create or replace function public.minha_avaliacao(p_member_id uuid, p_perfil_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('id', id, 'nota', nota, 'texto', texto, 'status', status)
  from perfil_avaliacoes
  where member_id = p_member_id and perfil_id = p_perfil_id;
$$;

-- Cria ou edita a avaliação da pessoa. Toda mudança volta para aprovação.
create or replace function public.enviar_avaliacao(p_member_id uuid, p_perfil_id uuid, p_nota int, p_texto text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_texto text := trim(coalesce(p_texto, ''));
begin
  if not exists (
    select 1 from members
    where id = p_member_id and cpf is not null and telefone is not null and status <> 'rejected'
  ) then
    raise exception 'Complete o seu cadastro para avaliar.';
  end if;
  if not exists (select 1 from perfis where id = p_perfil_id and status = 'approved') then
    raise exception 'Perfil não encontrado.';
  end if;
  if exists (select 1 from perfis where id = p_perfil_id and member_id = p_member_id) then
    raise exception 'Você não pode avaliar o seu próprio perfil.';
  end if;
  if p_nota is null or p_nota not between 1 and 5 then
    raise exception 'Escolha uma nota de 1 a 5 estrelas.';
  end if;
  if char_length(v_texto) < 10 then
    raise exception 'Conte um pouco mais da sua experiência (mínimo de 10 letras).';
  end if;
  if char_length(v_texto) > 1000 then
    raise exception 'O texto pode ter até 1000 letras.';
  end if;
  if (select count(*) from perfil_avaliacoes where member_id = p_member_id and status = 'pending') >= 10
     and not exists (select 1 from perfil_avaliacoes where member_id = p_member_id and perfil_id = p_perfil_id) then
    raise exception 'Você já tem muitas avaliações aguardando aprovação. Tente de novo mais tarde.';
  end if;

  insert into perfil_avaliacoes (perfil_id, member_id, nota, texto)
  values (p_perfil_id, p_member_id, p_nota, v_texto)
  on conflict (perfil_id, member_id) do update
    set nota = excluded.nota, texto = excluded.texto, status = 'pending', updated_at = now();
end;
$$;

create or replace function public.apagar_minha_avaliacao(p_member_id uuid, p_perfil_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from perfil_avaliacoes where member_id = p_member_id and perfil_id = p_perfil_id;
$$;

-- Só o dono do perfil responde, e só a avaliações já aprovadas.
-- Texto vazio apaga a resposta.
create or replace function public.responder_avaliacao(p_member_id uuid, p_avaliacao_id uuid, p_texto text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_texto text := nullif(trim(coalesce(p_texto, '')), '');
begin
  if v_texto is not null and char_length(v_texto) > 1000 then
    raise exception 'A resposta pode ter até 1000 letras.';
  end if;

  update perfil_avaliacoes a
  set resposta = v_texto,
      resposta_em = case when v_texto is null then null else now() end
  from perfis p
  where a.id = p_avaliacao_id and p.id = a.perfil_id and p.member_id = p_member_id
    and a.status = 'approved';

  if not found then
    raise exception 'Avaliação não encontrada.';
  end if;
end;
$$;

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as assinatura
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('avaliacoes_do_perfil', 'minha_avaliacao', 'enviar_avaliacao',
                        'apagar_minha_avaliacao', 'responder_avaliacao', 'nome_curto')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
    execute format('grant execute on function %s to service_role', f.assinatura);
  end loop;
end;
$$;
