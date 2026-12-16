-- Etapa 1 dos perfis: CPF para todos, cadastro de igreja e de líder
-- (pastor/padre), e grupo de oração com uma única aprovação.

create or replace function public.cpf_valido(p_cpf text)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  d text := regexp_replace(coalesce(p_cpf, ''), '\D', '', 'g');
  s int;
  r int;
begin
  if length(d) <> 11 or d = repeat(substr(d, 1, 1), 11) then
    return false;
  end if;
  for j in 9..10 loop
    s := 0;
    for i in 1..j loop
      s := s + substr(d, i, 1)::int * (j + 2 - i);
    end loop;
    r := (s * 10) % 11;
    if r = 10 then r := 0; end if;
    if r <> substr(d, j + 1, 1)::int then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

alter table public.members add column aceite_privacidade_em timestamptz;

create or replace function public.member_signup(
  p_name text,
  p_email text,
  p_password text,
  p_cpf text default null,
  p_telefone text default null
)
returns table(id uuid, status text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
begin
  if length(trim(p_name)) < 2 then
    raise exception 'Informe seu nome.';
  end if;
  if p_password is null or length(p_password) < 8 then
    raise exception 'A senha precisa ter pelo menos 8 caracteres.';
  end if;
  if not public.cpf_valido(p_cpf) then
    raise exception 'CPF inválido.';
  end if;
  if trim(coalesce(p_telefone, '')) = '' then
    raise exception 'Informe seu telefone.';
  end if;

  begin
    insert into members (name, email, password_hash, cpf, telefone, status, grupo_oracao_status)
    values (trim(p_name), lower(trim(p_email)), crypt(p_password, gen_salt('bf')),
            regexp_replace(p_cpf, '\D', '', 'g'), trim(p_telefone), 'approved', 'pending')
    returning members.id into v_id;
  exception when unique_violation then
    raise exception 'Esse e-mail ou CPF já está cadastrado.';
  end;

  return query select v_id, 'approved'::text;
end;
$$;

-- Registra o aceite da política e, para quem entrou pelo Google (ou tem
-- cadastro antigo), preenche CPF e telefone que faltam.
create or replace function public.member_completar(p_id uuid, p_cpf text, p_telefone text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_atual text;
begin
  select cpf into v_atual from members where id = p_id;
  if v_atual is null and not public.cpf_valido(p_cpf) then
    raise exception 'CPF inválido.';
  end if;
  if trim(coalesce(p_telefone, '')) = '' then
    raise exception 'Informe seu telefone.';
  end if;

  begin
    update members
    set cpf = coalesce(cpf, regexp_replace(p_cpf, '\D', '', 'g')),
        telefone = trim(p_telefone),
        aceite_privacidade_em = coalesce(aceite_privacidade_em, now())
    where id = p_id;
  exception when unique_violation then
    raise exception 'Esse CPF já está cadastrado em outra conta.';
  end;
end;
$$;

revoke all on function public.member_completar(uuid, text, text) from public, anon, authenticated;
grant execute on function public.member_completar(uuid, text, text) to service_role;

drop function if exists public.get_member(uuid);
create function public.get_member(p_id uuid)
returns table(id uuid, name text, email text, status text, grupo_oracao_status text, cadastro_completo boolean)
language sql
security definer
set search_path = public
as $$
  select id, name, email, status, grupo_oracao_status,
         (cpf is not null and telefone is not null)
  from members where id = p_id;
$$;

revoke all on function public.get_member(uuid) from public;
grant execute on function public.get_member(uuid) to anon, authenticated, service_role;

-- Grupos de oração: a Divinus aprova a publicação; quem cadastrou decide se o
-- endereço é público (qualquer cadastrado) ou privado (só quem ele aprovar).
-- Não há mais aprovação de cada visitante pelo admin; grupo_oracao_status
-- = 'rejected' continua valendo como bloqueio.
alter table public.prayer_groups
  add column visibilidade text not null default 'privado'
  check (visibilidade in ('publico', 'privado'));

create table public.grupo_pedidos (
  group_id uuid not null references public.prayer_groups(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  primary key (group_id, member_id)
);

alter table public.grupo_pedidos enable row level security;

create or replace function public.pode_ver_grupos(p_member_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from members
    where id = p_member_id and cpf is not null and grupo_oracao_status <> 'rejected'
  );
$$;

drop function if exists public.submit_prayer_group(uuid, text, text, text, text, text, text);
create function public.submit_prayer_group(
  p_member_id uuid,
  p_uf text,
  p_cidade text,
  p_endereco text,
  p_horario text,
  p_descricao text,
  p_foto_url text,
  p_visibilidade text default 'privado'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.pode_ver_grupos(p_member_id) then
    raise exception 'Complete seu cadastro antes de enviar um grupo.';
  end if;
  if (select count(*) from prayer_groups where member_id = p_member_id and status = 'pending') >= 3 then
    raise exception 'Você já tem grupos aguardando aprovação.';
  end if;

  insert into prayer_groups (member_id, uf, cidade, endereco, horario, descricao, foto_url, visibilidade)
  values (p_member_id, upper(trim(p_uf)), trim(p_cidade), trim(p_endereco), trim(p_horario),
          trim(p_descricao), p_foto_url, p_visibilidade)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_prayer_group(uuid, text, text, text, text, text, text, text) from public;
grant execute on function public.submit_prayer_group(uuid, text, text, text, text, text, text, text)
  to anon, authenticated, service_role;

-- Endereço e foto de grupo privado só saem daqui para o dono e para quem ele aprovou.
drop function if exists public.list_prayer_groups(uuid, text, text);
create function public.list_prayer_groups(p_member_id uuid, p_uf text default null, p_cidade text default null)
returns table(
  id uuid, uf text, cidade text, endereco text, foto_url text, horario text,
  descricao text, visibilidade text, acesso text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.pode_ver_grupos(p_member_id) then
    raise exception 'Acesso ao Grupo de Oração restrito a cadastros completos.';
  end if;

  return query
    select g.id, g.uf, g.cidade,
           case when v.liberado then g.endereco end,
           case when v.liberado then g.foto_url end,
           g.horario, g.descricao, g.visibilidade,
           case when v.liberado then 'liberado' else coalesce(p.status, 'nenhum') end
    from prayer_groups g
    left join grupo_pedidos p on p.group_id = g.id and p.member_id = p_member_id
    cross join lateral (
      select g.visibilidade = 'publico'
             or g.member_id = p_member_id
             or coalesce(p.status = 'approved', false) as liberado
    ) v
    where g.status = 'approved'
      and (p_uf is null or g.uf = upper(trim(p_uf)))
      and (p_cidade is null or g.cidade = trim(p_cidade));
end;
$$;

revoke all on function public.list_prayer_groups(uuid, text, text) from public;
grant execute on function public.list_prayer_groups(uuid, text, text) to anon, authenticated, service_role;

create or replace function public.pedir_acesso_grupo(p_member_id uuid, p_group_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.pode_ver_grupos(p_member_id) then
    raise exception 'Complete seu cadastro antes de pedir acesso.';
  end if;
  insert into grupo_pedidos (group_id, member_id)
  select g.id, p_member_id from prayer_groups g
  where g.id = p_group_id and g.status = 'approved'
    and g.visibilidade = 'privado' and g.member_id <> p_member_id
  on conflict do nothing;
end;
$$;

create or replace function public.meus_grupos(p_member_id uuid)
returns table(id uuid, uf text, cidade text, endereco text, horario text, status text, visibilidade text)
language sql
security definer
set search_path = public
as $$
  select id, uf, cidade, endereco, horario, status, visibilidade
  from prayer_groups where member_id = p_member_id
  order by created_at desc;
$$;

-- Só o dono do grupo enxerga nome e telefone de quem pediu.
create or replace function public.pedidos_dos_meus_grupos(p_member_id uuid)
returns table(group_id uuid, member_id uuid, nome text, telefone text, status text)
language sql
security definer
set search_path = public
as $$
  select p.group_id, p.member_id, m.name, m.telefone, p.status
  from grupo_pedidos p
  join prayer_groups g on g.id = p.group_id
  join members m on m.id = p.member_id
  where g.member_id = p_member_id
  order by p.created_at;
$$;

create or replace function public.responder_pedido_grupo(
  p_dono_id uuid, p_group_id uuid, p_member_id uuid, p_status text
)
returns void
language sql
security definer
set search_path = public
as $$
  update grupo_pedidos p set status = p_status
  from prayer_groups g
  where p.group_id = p_group_id and p.member_id = p_member_id
    and g.id = p.group_id and g.member_id = p_dono_id
    and p_status in ('approved', 'rejected');
$$;

create or replace function public.mudar_visibilidade_grupo(p_dono_id uuid, p_group_id uuid, p_visibilidade text)
returns void
language sql
security definer
set search_path = public
as $$
  update prayer_groups set visibilidade = p_visibilidade
  where id = p_group_id and member_id = p_dono_id;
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
      and p.proname in ('pode_ver_grupos', 'pedir_acesso_grupo', 'meus_grupos',
                        'pedidos_dos_meus_grupos', 'responder_pedido_grupo', 'mudar_visibilidade_grupo')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
    execute format('grant execute on function %s to service_role', f.assinatura);
  end loop;
end;
$$;

-- Perfis públicos: igreja e líder (vinculado a uma igreja).
create table public.perfis (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  tipo text not null check (tipo in ('igreja', 'lider')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  nome text not null,
  resumo text not null,
  uf text not null,
  cidade text not null,
  -- igreja
  tradicao text check (tradicao in ('catolica', 'evangelica', 'espirita', 'outra')),
  cnpj text,
  endereco text,
  horarios text,
  -- líder
  funcao text,
  igreja_id uuid references public.perfis(id) on delete set null,
  igreja_nome_informado text,
  created_at timestamptz not null default now()
);

alter table public.perfis enable row level security;

create unique index perfis_um_lider_por_conta on public.perfis (member_id) where tipo = 'lider';
create index perfis_tipo_status_idx on public.perfis (tipo, status);
create index perfis_igreja_idx on public.perfis (igreja_id);

create policy "admin_select_perfis" on public.perfis
  for select to authenticated using (public.is_admin());
create policy "admin_update_perfis" on public.perfis
  for update to authenticated using (public.is_admin());
create policy "admin_delete_perfis" on public.perfis
  for delete to authenticated using (public.is_admin());

create or replace function public.criar_perfil(p_member_id uuid, p_dados jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tipo text := p_dados->>'tipo';
  v_igreja uuid := nullif(p_dados->>'igreja_id', '')::uuid;
  v_id uuid;
begin
  if not exists (select 1 from members where id = p_member_id and cpf is not null) then
    raise exception 'Complete seu cadastro antes de criar um perfil.';
  end if;
  if (select count(*) from perfis where member_id = p_member_id and status = 'pending') >= 3 then
    raise exception 'Você já tem perfis aguardando aprovação.';
  end if;
  if trim(coalesce(p_dados->>'nome', '')) = '' or trim(coalesce(p_dados->>'resumo', '')) = ''
     or trim(coalesce(p_dados->>'uf', '')) = '' or trim(coalesce(p_dados->>'cidade', '')) = '' then
    raise exception 'Preencha todos os campos obrigatórios.';
  end if;
  if v_igreja is not null and not exists (
    select 1 from perfis where id = v_igreja and tipo = 'igreja' and status = 'approved'
  ) then
    raise exception 'Igreja não encontrada.';
  end if;

  begin
    insert into perfis (member_id, tipo, nome, resumo, uf, cidade, tradicao, cnpj, endereco,
                        horarios, funcao, igreja_id, igreja_nome_informado)
    values (
      p_member_id, v_tipo,
      trim(p_dados->>'nome'), trim(p_dados->>'resumo'),
      upper(trim(p_dados->>'uf')), trim(p_dados->>'cidade'),
      nullif(p_dados->>'tradicao', ''),
      nullif(regexp_replace(coalesce(p_dados->>'cnpj', ''), '\D', '', 'g'), ''),
      nullif(trim(coalesce(p_dados->>'endereco', '')), ''),
      nullif(trim(coalesce(p_dados->>'horarios', '')), ''),
      nullif(trim(coalesce(p_dados->>'funcao', '')), ''),
      v_igreja,
      nullif(trim(coalesce(p_dados->>'igreja_nome', '')), '')
    )
    returning id into v_id;
  exception when unique_violation then
    raise exception 'Você já tem um perfil de líder.';
  end;

  return v_id;
end;
$$;

create or replace function public.listar_igrejas_aprovadas()
returns table(id uuid, nome text, cidade text, uf text)
language sql
security definer
set search_path = public
as $$
  select id, nome, cidade, uf from perfis
  where tipo = 'igreja' and status = 'approved'
  order by nome;
$$;

revoke all on function public.criar_perfil(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.criar_perfil(uuid, jsonb) to service_role;
revoke all on function public.listar_igrejas_aprovadas() from public, anon, authenticated;
grant execute on function public.listar_igrejas_aprovadas() to service_role;
