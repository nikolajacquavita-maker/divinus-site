-- As funções abaixo confiam no id do membro recebido. Com a chave pública do
-- site, qualquer um podia chamá-las direto. Passam a ser só do servidor.
--
-- SÓ APLICAR depois que SUPABASE_SERVICE_ROLE_KEY estiver configurada no
-- Cloudflare e o código novo estiver no ar; antes disso o login para.

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as assinatura
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'member_signup', 'member_login', 'member_oauth_upsert', 'get_member',
        'submit_prayer_group', 'list_prayer_groups',
        'mark_verse_read', 'unmark_verse_read', 'mark_chapter_read',
        'get_chapter_progress', 'get_bible_progress_total', 'get_bible_progress_summary'
      )
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.assinatura);
    execute format('grant execute on function %s to service_role', f.assinatura);
  end loop;
end;
$$;
