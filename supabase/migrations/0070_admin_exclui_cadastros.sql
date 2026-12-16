-- O painel passa a poder excluir um cadastro. Grupos, perfis, pedidos e
-- progresso de leitura saem junto (on delete cascade).
create policy "admin_delete_members" on public.members
  for delete to authenticated using (public.is_admin());
