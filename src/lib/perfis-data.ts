import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";
import type { IgrejaOpcao, PerfilTipo } from "@/lib/types";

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
