import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";
import type {
  AvaliacoesPerfil,
  IgrejaCadastrada,
  IgrejaOpcao,
  MeuPerfil,
  MinhaAgenda,
  MinhaAvaliacao,
  PerfilEditavel,
  PerfilPublico,
  PerfilTipo,
  PresencasMap,
  ResultadoBusca,
  SeguidoresInfo,
} from "@/lib/types";

export interface NovoPerfil {
  tipo: PerfilTipo;
  nome: string;
  resumo: string;
  uf: string;
  cidade: string;
  tradicao?: string;
  cnpj?: string;
  endereco?: string;
  horarios?: string;
  funcao?: string;
  igreja_id?: string;
  igreja_nome?: string;
}

export async function criarPerfil(memberId: string, dados: NovoPerfil) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc("criar_perfil", { p_member_id: memberId, p_dados: dados });
  return { error: error?.message ?? null };
}

export async function listarIgrejasAprovadas(): Promise<IgrejaOpcao[]> {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc("listar_igrejas_aprovadas");
  if (error) {
    console.error(error);
    return [];
  }
  return (data ?? []) as IgrejaOpcao[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function chamar<T>(funcao: string, args: Record<string, unknown>, vazio: T): Promise<T> {
  const supabase = await createMemberDbClient();
  const { data, error } = await supabase.rpc(funcao, args);
  if (error) {
    console.error(funcao, error);
    return vazio;
  }
  return (data ?? vazio) as T;
}

/** Como `chamar`, para escritas: devolve a mensagem de erro. */
async function gravar(funcao: string, args: Record<string, unknown>) {
  const supabase = await createMemberDbClient();
  const { error } = await supabase.rpc(funcao, args);
  return { error: error?.message ?? null };
}

export const getPerfilPublico = async (id: string) =>
  UUID.test(id) ? chamar<PerfilPublico | null>("perfil_publico", { p_id: id }, null) : null;

export const getPerfilParaEditar = async (memberId: string, id: string) =>
  UUID.test(id)
    ? chamar<PerfilEditavel | null>("perfil_para_editar", { p_member_id: memberId, p_id: id }, null)
    : null;

export const listarMeusPerfis = (memberId: string) =>
  chamar<MeuPerfil[]>("meus_perfis", { p_member_id: memberId }, []);

export const listarIgrejasDaUf = (uf: string) =>
  chamar<IgrejaCadastrada[]>("igrejas_por_uf", { p_uf: uf }, []);

export const atualizarPerfil = (memberId: string, id: string, dados: Record<string, string>) =>
  gravar("atualizar_perfil", { p_member_id: memberId, p_id: id, p_dados: dados });

export const adicionarItemPerfil = (memberId: string, id: string, dados: Record<string, string>) =>
  gravar("adicionar_item_perfil", { p_member_id: memberId, p_perfil_id: id, p_dados: dados });

export const removerItemPerfil = (memberId: string, itemId: string) =>
  gravar("remover_item_perfil", { p_member_id: memberId, p_item_id: itemId });

export const responderVinculo = (memberId: string, liderId: string, status: "confirmed" | "rejected") =>
  gravar("responder_vinculo", { p_member_id: memberId, p_lider_id: liderId, p_status: status });

/** Envia a foto para o bucket e grava a URL no perfil do dono. */
export async function salvarFotoPerfil(memberId: string, id: string, campo: "foto" | "capa", bytes: Uint8Array) {
  const supabase = await createMemberDbClient();
  const caminho = `${id}/${campo}-${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from("perfis-fotos")
    .upload(caminho, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) return { error: error.message };

  const { data } = supabase.storage.from("perfis-fotos").getPublicUrl(caminho);
  return gravar("definir_foto_perfil", { p_member_id: memberId, p_id: id, p_campo: campo, p_url: data.publicUrl });
}

export const getAvaliacoes = async (perfilId: string) =>
  UUID.test(perfilId)
    ? chamar<AvaliacoesPerfil>("avaliacoes_do_perfil", { p_perfil_id: perfilId }, { total: 0, media: 0, itens: [] })
    : { total: 0, media: 0, itens: [] };

export const getMinhaAvaliacao = (memberId: string, perfilId: string) =>
  chamar<MinhaAvaliacao | null>("minha_avaliacao", { p_member_id: memberId, p_perfil_id: perfilId }, null);

export const enviarAvaliacao = (memberId: string, perfilId: string, nota: number, texto: string) =>
  gravar("enviar_avaliacao", { p_member_id: memberId, p_perfil_id: perfilId, p_nota: nota, p_texto: texto });

export const apagarMinhaAvaliacao = (memberId: string, perfilId: string) =>
  gravar("apagar_minha_avaliacao", { p_member_id: memberId, p_perfil_id: perfilId });

export const responderAvaliacao = (memberId: string, avaliacaoId: string, texto: string) =>
  gravar("responder_avaliacao", { p_member_id: memberId, p_avaliacao_id: avaliacaoId, p_texto: texto });

export const getSeguidores = async (perfilId: string, memberId: string | null) =>
  UUID.test(perfilId)
    ? chamar<SeguidoresInfo | null>("seguidores_info", { p_perfil_id: perfilId, p_member_id: memberId }, null)
    : null;

export const seguirPerfil = (memberId: string, perfilId: string, seguir: boolean) =>
  gravar("seguir_perfil", { p_member_id: memberId, p_perfil_id: perfilId, p_seguir: seguir });

export const getPresencas = async (perfilId: string, memberId: string | null) =>
  UUID.test(perfilId)
    ? chamar<PresencasMap>("presencas_do_perfil", { p_perfil_id: perfilId, p_member_id: memberId }, {})
    : {};

export const confirmarPresenca = (memberId: string, itemId: string, vou: boolean) =>
  gravar("confirmar_presenca", { p_member_id: memberId, p_item_id: itemId, p_vou: vou });

export const getMinhaAgenda = (memberId: string) =>
  chamar<MinhaAgenda>("minha_agenda", { p_member_id: memberId }, { seguindo: [], eventos: [] });

export const buscarPerfis = (q: string, uf: string, tradicao: string, tipo: string) =>
  chamar<ResultadoBusca[]>("buscar_perfis", { p_q: q, p_uf: uf, p_tradicao: tradicao, p_tipo: tipo }, []);
