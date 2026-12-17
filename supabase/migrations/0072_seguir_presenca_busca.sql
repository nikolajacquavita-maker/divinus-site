-- Etapa 4: seguir perfis, confirmar presença em eventos e buscar igrejas, líderes e eventos.
-- Quem segue e quem confirma presença nunca aparece para outras pessoas: só os números.

create table public.perfil_seguidores (
  perfil_id uuid not null references public.perfis(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (perfil_id, member_id)
);
create index perfil_seguidores_member_idx on public.perfil_seguidores (member_id);

create table public.evento_presencas (
  item_id uuid not null references public.perfil_itens(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (item_id, member_id)
);
create index evento_presencas_member_idx on public.evento_presencas (member_id);

alter table public.perfil_seguidores enable row level security;
alter table public.evento_presencas enable row level security;

create policy "admin_select_perfil_seguidores" on public.perfil_seguidores
  for select to authenticated using (public.is_admin());
create policy "admin_delete_perfil_seguidores" on public.perfil_seguidores
  for delete to authenticated using (public.is_admin());
create policy "admin_select_evento_presencas" on public.evento_presencas
  for select to authenticated using (public.is_admin());
create policy "admin_delete_evento_presencas" on public.evento_presencas
  for delete to authenticated using (public.is_admin());

-- Texto sem acento e em minúsculas, para a busca.
create or replace function public.sem_acento(p_texto text)
returns text
language sql
immutable
set search_path = public
as $$
  select lower(translate(coalesce(p_texto, ''),
    'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ',
    'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn'));
$$;

-- Quantos seguem e se a pessoa já segue.
create or replace function public.seguidores_info(p_perfil_id uuid, p_member_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total', (select count(*) from perfil_seguidores where perfil_id = p_perfil_id),
    'seguindo', p_member_id is not null and exists (
      select 1 from perfil_seguidores where perfil_id = p_perfil_id and member_id = p_member_id)
  )
  where exists (select 1 from perfis where id = p_perfil_id and status = 'approved');
$$;

create or replace function public.seguir_perfil(p_member_id uuid, p_perfil_id uuid, p_seguir boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from members where id = p_member_id and status <> 'rejected') then
    raise exception 'Entre na sua conta para seguir.';
  end if;

  if not p_seguir then
    delete from perfil_seguidores where perfil_id = p_perfil_id and member_id = p_member_id;
    return;
  end if;

  if not exists (select 1 from perfis where id = p_perfil_id and status = 'approved') then
    raise exception 'Perfil não encontrado.';
  end if;
  if exists (select 1 from perfis where id = p_perfil_id and member_id = p_member_id) then
    raise exception 'Você não pode seguir o seu próprio perfil.';
  end if;
  if (select count(*) from perfil_seguidores where member_id = p_member_id) >= 200 then
    raise exception 'Você já segue perfis demais. Deixe de seguir algum antes.';
  end if;

  insert into perfil_seguidores (perfil_id, member_id) values (p_perfil_id, p_member_id)
  on conflict do nothing;
end;
$$;

-- Confirmações dos eventos de um perfil: { item_id: { total, eu_vou } }
create or replace function public.presencas_do_perfil(p_perfil_id uuid, p_member_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_object_agg(
    i.id,
    jsonb_build_object(
      'total', (select count(*) from evento_presencas e where e.item_id = i.id),
      'eu_vou', p_member_id is not null and exists (
        select 1 from evento_presencas e where e.item_id = i.id and e.member_id = p_member_id)
    )), '{}'::jsonb)
  from perfil_itens i
  join perfis p on p.id = i.perfil_id and p.status = 'approved'
  where i.perfil_id = p_perfil_id and i.tipo = 'evento';
$$;

create or replace function public.confirmar_presenca(p_member_id uuid, p_item_id uuid, p_vou boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_data date;
begin
  if not exists (select 1 from members where id = p_member_id and status <> 'rejected') then
    raise exception 'Entre na sua conta para confirmar presença.';
  end if;

  if not p_vou then
    delete from evento_presencas where item_id = p_item_id and member_id = p_member_id;
    return;
  end if;

  select i.data into v_data
  from perfil_itens i join perfis p on p.id = i.perfil_id
  where i.id = p_item_id and i.tipo = 'evento' and p.status = 'approved';
  if not found then
    raise exception 'Evento não encontrado.';
  end if;
  if v_data is not null and v_data < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'Esse evento já aconteceu.';
  end if;
  if (select count(*) from evento_presencas where member_id = p_member_id) >= 200 then
    raise exception 'Você já confirmou presença em eventos demais.';
  end if;

  insert into evento_presencas (item_id, member_id) values (p_item_id, p_member_id)
  on conflict do nothing;
end;
$$;

-- Tudo o que a pessoa segue (com os próximos eventos) e os eventos em que confirmou.
create or replace function public.minha_agenda(p_member_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with hoje as (select (now() at time zone 'America/Sao_Paulo')::date as d)
  select jsonb_build_object(
    'seguindo', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'tipo', p.tipo, 'nome', p.nome, 'cidade', p.cidade, 'uf', p.uf, 'foto_url', p.foto_url,
        'proximos', coalesce((
          select jsonb_agg(jsonb_build_object('id', i.id, 'titulo', i.titulo, 'data', i.data,
                                              'horario', i.horario, 'local', i.local) order by i.data, i.created_at)
          from (select * from perfil_itens
                where perfil_id = p.id and tipo = 'evento' and data >= (select d from hoje)
                order by data limit 3) i
        ), '[]'::jsonb)
      ) order by p.nome)
      from perfil_seguidores s
      join perfis p on p.id = s.perfil_id and p.status = 'approved'
      where s.member_id = p_member_id
    ), '[]'::jsonb),
    'eventos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'titulo', i.titulo, 'data', i.data, 'horario', i.horario, 'local', i.local,
        'perfil_id', p.id, 'perfil_tipo', p.tipo, 'perfil_nome', p.nome) order by i.data nulls last, i.created_at)
      from evento_presencas e
      join perfil_itens i on i.id = e.item_id
      join perfis p on p.id = i.perfil_id and p.status = 'approved'
      where e.member_id = p_member_id and (i.data is null or i.data >= (select d from hoje))
    ), '[]'::jsonb)
  );
$$;

-- Busca por nome, cidade, endereço, resumo e títulos de eventos, ministérios e cursos.
create or replace function public.buscar_perfis(p_q text, p_uf text, p_tradicao text, p_tipo text)
returns table(id uuid, tipo text, nome text, cidade text, uf text, tradicao text, funcao text,
              foto_url text, encontrado_em text)
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select public.sem_acento(trim(coalesce(p_q, ''))) as q,
           (select (now() at time zone 'America/Sao_Paulo')::date) as hoje
  )
  select p.id, p.tipo, p.nome, p.cidade, p.uf, p.tradicao, p.funcao, p.foto_url,
         (select i.titulo
          from perfil_itens i, params
          where i.perfil_id = p.id and params.q <> ''
            and (i.tipo <> 'evento' or i.data is null or i.data >= params.hoje)
            and (public.sem_acento(i.titulo) like '%' || params.q || '%'
                 or public.sem_acento(coalesce(i.descricao, '')) like '%' || params.q || '%')
          order by i.data nulls last limit 1) as encontrado_em
  from perfis p, params
  where p.status = 'approved'
    and (nullif(trim(p_uf), '') is null or p.uf = upper(trim(p_uf)))
    and (nullif(trim(p_tipo), '') is null or p.tipo = trim(p_tipo))
    and (nullif(trim(p_tradicao), '') is null or p.tradicao = trim(p_tradicao))
    and (
      params.q = ''
      or public.sem_acento(p.nome) like '%' || params.q || '%'
      or public.sem_acento(p.cidade) like '%' || params.q || '%'
      or public.sem_acento(coalesce(p.endereco, '')) like '%' || params.q || '%'
      or public.sem_acento(coalesce(p.resumo, '')) like '%' || params.q || '%'
      or public.sem_acento(coalesce(p.funcao, '')) like '%' || params.q || '%'
      or exists (
        select 1 from perfil_itens i
        where i.perfil_id = p.id
          and (i.tipo <> 'evento' or i.data is null or i.data >= params.hoje)
          and (public.sem_acento(i.titulo) like '%' || params.q || '%'
               or public.sem_acento(coalesce(i.descricao, '')) like '%' || params.q || '%')
      )
    )
  order by p.nome
  limit 60;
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
      and p.proname in ('sem_acento', 'seguidores_info', 'seguir_perfil', 'presencas_do_perfil',
                        'confirmar_presenca', 'minha_agenda', 'buscar_perfis')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
    execute format('grant execute on function %s to service_role', f.assinatura);
  end loop;
end;
$$;
