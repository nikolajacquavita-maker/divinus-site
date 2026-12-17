import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";
import type {
  IgrejaCadastrada,
  IgrejaOpcao,
  MeuPerfil,
  PerfilEditavel,
  PerfilPublico,
  PerfilTipo,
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
