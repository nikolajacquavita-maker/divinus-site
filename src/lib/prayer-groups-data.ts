import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";
import type { GrupoListado, GrupoVisibilidade, MeuGrupo, PedidoGrupo } from "@/lib/types";

export async function submitPrayerGroup(
  memberId: string,
  input: {
    uf: string;
    cidade: string;
    endereco: string;
    horario: string;
    descricao: string;
    fotoUrl: string | null;
    visibilidade: GrupoVisibilidade;
  },
) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("submit_prayer_group", {
    p_member_id: memberId,
    p_uf: input.uf,
    p_cidade: input.cidade,
    p_endereco: input.endereco,
    p_horario: input.horario,
    p_descricao: input.descricao,
    p_foto_url: input.fotoUrl,
    p_visibilidade: input.visibilidade,
  });

  return { error: error?.message ?? null };
}

export async function listPrayerGroups(memberId: string, uf?: string, cidade?: string) {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("list_prayer_groups", {
    p_member_id: memberId,
    p_uf: uf ?? null,
    p_cidade: cidade ?? null,
  });

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as GrupoListado[];
}

export async function pedirAcessoGrupo(memberId: string, groupId: string) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("pedir_acesso_grupo", { p_member_id: memberId, p_group_id: groupId });
  if (error) console.error(error);
}

export async function listarMeusGrupos(memberId: string) {
  const supabase = await createMemberDbClient();
  const [grupos, pedidos] = await Promise.all([
    supabase.rpc("meus_grupos", { p_member_id: memberId }),
    supabase.rpc("pedidos_dos_meus_grupos", { p_member_id: memberId }),
  ]);
  if (grupos.error) console.error(grupos.error);
  if (pedidos.error) console.error(pedidos.error);
  return {
    grupos: (grupos.data ?? []) as MeuGrupo[],
    pedidos: (pedidos.data ?? []) as PedidoGrupo[],
  };
}

export async function responderPedidoGrupo(
  donoId: string,
  groupId: string,
  memberId: string,
  status: "approved" | "rejected",
) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("responder_pedido_grupo", {
    p_dono_id: donoId,
    p_group_id: groupId,
    p_member_id: memberId,
    p_status: status,
  });
  if (error) throw new Error(error.message);
}

export async function mudarVisibilidadeGrupo(donoId: string, groupId: string, visibilidade: GrupoVisibilidade) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("mudar_visibilidade_grupo", {
    p_dono_id: donoId,
    p_group_id: groupId,
    p_visibilidade: visibilidade,
  });
  if (error) throw new Error(error.message);
}
