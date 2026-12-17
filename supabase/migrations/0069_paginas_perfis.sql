-- Etapa 2: páginas públicas de igreja e de líder, editadas pelo dono.

alter table public.perfis
  add column foto_url text,
  add column capa_url text,
  add column contato_telefone text,
  add column instagram text,
  add column site text,
  add column formacao text,
  add column vinculo_status text not null default 'pending'
    check (vinculo_status in ('pending', 'confirmed', 'rejected'));

create table public.perfil_itens (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis(id) on delete cascade,
  tipo text not null check (tipo in ('ministerio', 'curso', 'evento')),
  titulo text not null,
  descricao text,
  data date,
  horario text,
  local text,
  created_at timestamptz not null default now()
);

alter table public.perfil_itens enable row level security;
create index perfil_itens_perfil_idx on public.perfil_itens (perfil_id);

create policy "admin_select_perfil_itens" on public.perfil_itens
  for select to authenticated using (public.is_admin());
create policy "admin_delete_perfil_itens" on public.perfil_itens
  for delete to authenticated using (public.is_admin());

-- Fotos dos perfis: leitura pública pela URL; só o servidor envia.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('perfis-fotos', 'perfis-fotos', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

create or replace function public.itens_do_perfil(p_perfil_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object('id', id, 'tipo', tipo, 'titulo', titulo, 'descricao', descricao,
                         'data', data, 'horario', horario, 'local', local)
      order by data nulls last, created_at
    ),
    '[]'::jsonb
  )
  from perfil_itens where perfil_id = p_perfil_id;
$$;

-- O que qualquer visitante vê: só perfis aprovados, sem CPF nem dados da conta.
create or replace function public.perfil_publico(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', p.id, 'tipo', p.tipo, 'nome', p.nome, 'resumo', p.resumo, 'uf', p.uf, 'cidade', p.cidade,
    'tradicao', p.tradicao, 'endereco', p.endereco, 'horarios', p.horarios, 'funcao', p.funcao,
    'formacao', p.formacao, 'foto_url', p.foto_url, 'capa_url', p.capa_url,
    'contato_telefone', p.contato_telefone, 'instagram', p.instagram, 'site', p.site,
    'itens', public.itens_do_perfil(p.id),
    'igreja', (
      select jsonb_build_object('id', c.id, 'nome', c.nome)
      from perfis c
      where c.id = p.igreja_id and c.status = 'approved'
        and (p.vinculo_status = 'confirmed' or c.member_id = p.member_id)
    ),
    'lideres', (
      select coalesce(jsonb_agg(
        jsonb_build_object('id', l.id, 'nome', l.nome, 'funcao', l.funcao, 'foto_url', l.foto_url)
        order by l.nome), '[]'::jsonb)
      from perfis l
      where l.igreja_id = p.id and l.tipo = 'lider' and l.status = 'approved'
        and (l.vinculo_status = 'confirmed' or l.member_id = p.member_id)
    )
  )
  from perfis p
  where p.id = p_id and p.status = 'approved';
$$;

create or replace function public.meus_perfis(p_member_id uuid)
returns table(id uuid, tipo text, nome text, status text, cidade text, uf text)
language sql
stable
security definer
set search_path = public
as $$
  select id, tipo, nome, status, cidade, uf from perfis
  where member_id = p_member_id order by created_at;
$$;

create or replace function public.perfil_para_editar(p_member_id uuid, p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select (to_jsonb(p) - 'member_id') || jsonb_build_object(
    'itens', public.itens_do_perfil(p.id),
    'pedidos_vinculo', (
      select coalesce(jsonb_agg(
        jsonb_build_object('id', l.id, 'nome', l.nome, 'funcao', l.funcao, 'vinculo_status', l.vinculo_status)
        order by l.created_at), '[]'::jsonb)
      from perfis l
      where l.igreja_id = p.id and l.tipo = 'lider' and l.status <> 'rejected'
        and l.member_id <> p.member_id
    )
  )
  from perfis p
  where p.id = p_id and p.member_id = p_member_id;
$$;

create or replace function public.atualizar_perfil(p_member_id uuid, p_id uuid, p_dados jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil perfis%rowtype;
  v_igreja uuid := nullif(p_dados->>'igreja_id', '')::uuid;
  v_site text := nullif(trim(coalesce(p_dados->>'site', '')), '');
  v_insta text := nullif(trim(coalesce(p_dados->>'instagram', '')), '');
begin
  select * into v_perfil from perfis where id = p_id and member_id = p_member_id;
  if not found then
    raise exception 'Perfil não encontrado.';
  end if;
  if trim(coalesce(p_dados->>'nome', '')) = '' or trim(coalesce(p_dados->>'resumo', '')) = ''
     or trim(coalesce(p_dados->>'uf', '')) = '' or trim(coalesce(p_dados->>'cidade', '')) = '' then
    raise exception 'Preencha nome, resumo, estado e cidade.';
  end if;
  if v_site is not null and v_site !~* '^https?://' then
    raise exception 'O site precisa começar com http:// ou https://';
  end if;
  if v_insta is not null and v_insta !~ '^[A-Za-z0-9._]{1,30}$' then
    raise exception 'No Instagram, informe só o nome de usuário.';
  end if;
  if v_perfil.tipo = 'lider' and v_igreja is not null and not exists (
    select 1 from perfis where id = v_igreja and tipo = 'igreja' and status = 'approved'
  ) then
    raise exception 'Igreja não encontrada.';
  end if;

  update perfis set
    nome = trim(p_dados->>'nome'),
    resumo = trim(p_dados->>'resumo'),
    uf = upper(trim(p_dados->>'uf')),
    cidade = trim(p_dados->>'cidade'),
    contato_telefone = nullif(trim(coalesce(p_dados->>'contato_telefone', '')), ''),
    instagram = v_insta,
    site = v_site,
    tradicao = case when tipo = 'igreja' then nullif(p_dados->>'tradicao', '') end,
    endereco = case when tipo = 'igreja' then nullif(trim(coalesce(p_dados->>'endereco', '')), '') end,
    horarios = case when tipo = 'igreja' then nullif(trim(coalesce(p_dados->>'horarios', '')), '') end,
    funcao = case when tipo = 'lider' then nullif(trim(coalesce(p_dados->>'funcao', '')), '') end,
    formacao = case when tipo = 'lider' then nullif(trim(coalesce(p_dados->>'formacao', '')), '') end,
    igreja_id = case when tipo = 'lider' then v_igreja end,
    igreja_nome_informado = case when tipo = 'lider' and v_igreja is null
      then nullif(trim(coalesce(p_dados->>'igreja_nome', '')), '') end,
    -- trocar de igreja exige nova confirmação
    vinculo_status = case when v_igreja is distinct from v_perfil.igreja_id then 'pending'
                          else vinculo_status end
  where id = p_id;
end;
$$;

create or replace function public.definir_foto_perfil(p_member_id uuid, p_id uuid, p_campo text, p_url text)
returns void
language sql
security definer
set search_path = public
as $$
  update perfis set
    foto_url = case when p_campo = 'foto' then p_url else foto_url end,
    capa_url = case when p_campo = 'capa' then p_url else capa_url end
  where id = p_id and member_id = p_member_id;
$$;

create or replace function public.adicionar_item_perfil(p_member_id uuid, p_perfil_id uuid, p_dados jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from perfis where id = p_perfil_id and member_id = p_member_id) then
    raise exception 'Perfil não encontrado.';
  end if;
  if trim(coalesce(p_dados->>'titulo', '')) = '' then
    raise exception 'Informe o título.';
  end if;
  if (select count(*) from perfil_itens where perfil_id = p_perfil_id) >= 60 then
    raise exception 'Limite de itens atingido. Remova algum antes de adicionar outro.';
  end if;

  insert into perfil_itens (perfil_id, tipo, titulo, descricao, data, horario, local)
  values (
    p_perfil_id, p_dados->>'tipo', trim(p_dados->>'titulo'),
    nullif(trim(coalesce(p_dados->>'descricao', '')), ''),
    nullif(p_dados->>'data', '')::date,
    nullif(trim(coalesce(p_dados->>'horario', '')), ''),
    nullif(trim(coalesce(p_dados->>'local', '')), '')
  );
end;
$$;

create or replace function public.remover_item_perfil(p_member_id uuid, p_item_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from perfil_itens i using perfis p
  where i.id = p_item_id and p.id = i.perfil_id and p.member_id = p_member_id;
$$;

-- Só o dono da igreja confirma ou recusa quem diz representá-la.
create or replace function public.responder_vinculo(p_member_id uuid, p_lider_id uuid, p_status text)
returns void
language sql
security definer
set search_path = public
as $$
  update perfis l set vinculo_status = p_status
  from perfis c
  where l.id = p_lider_id and c.id = l.igreja_id and c.member_id = p_member_id
    and p_status in ('confirmed', 'rejected');
$$;

create or replace function public.igrejas_por_uf(p_uf text)
returns table(id uuid, nome text, cidade text, endereco text, tradicao text, foto_url text, contato_telefone text)
language sql
stable
security definer
set search_path = public
as $$
  select id, nome, cidade, endereco, tradicao, foto_url, contato_telefone
  from perfis
  where tipo = 'igreja' and status = 'approved' and uf = upper(trim(p_uf))
  order by nome;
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
      and p.proname in ('itens_do_perfil', 'perfil_publico', 'meus_perfis', 'perfil_para_editar',
                        'atualizar_perfil', 'definir_foto_perfil', 'adicionar_item_perfil',
                        'remover_item_perfil', 'responder_vinculo', 'igrejas_por_uf')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
    execute format('grant execute on function %s to service_role', f.assinatura);
  end loop;
end;
$$;
