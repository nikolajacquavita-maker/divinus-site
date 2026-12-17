"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { MemberStatus } from "@/lib/types";

export async function setPerfilStatus(id: string, status: MemberStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("perfis").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/perfis");
}

export async function deletePerfil(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("perfis").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/perfis");
}

export async function setAvaliacaoStatus(id: string, status: MemberStatus) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("perfil_avaliacoes").update({ status }).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("A avaliação não foi atualizada.");

  revalidatePath("/admin/avaliacoes");
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
}

export async function removerRespostaAvaliacao(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perfil_avaliacoes")
    .update({ resposta: null, resposta_em: null })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("A resposta não foi removida.");

  revalidatePath("/admin/avaliacoes");
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
}

export async function deleteAvaliacao(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("perfil_avaliacoes").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("A avaliação não foi excluída.");

  revalidatePath("/admin/avaliacoes");
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
}
