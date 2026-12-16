-- Até aqui, qualquer usuário do Supabase Auth ("authenticated") tinha poderes
-- de admin. A partir de agora, só quem está em public.admins.
--
-- ANTES DE APLICAR, confira quem vai virar admin:
--   select id, email, created_at from auth.users order by created_at;
-- Apague de auth.users qualquer conta desconhecida.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

insert into public.admins (user_id)
select id from auth.users where email_confirmed_at is not null;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Acrescenta is_admin() a toda política exclusiva de "authenticated",
-- preservando a condição que ela já tinha.
do $$
declare
  p record;
  v_sql text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname in ('public', 'storage')
      and roles = array['authenticated']::name[]
  loop
    v_sql := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if p.qual is not null then
      v_sql := v_sql || format(' using ((%s) and public.is_admin())', p.qual);
    end if;
    if p.with_check is not null then
      v_sql := v_sql || format(' with check ((%s) and public.is_admin())', p.with_check);
    end if;
    execute v_sql;
  end loop;
end;
$$;
