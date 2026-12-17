"use server";

import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/members-data";
import { apagarMinhaAvaliacao, enviarAvaliacao, responderAvaliacao } from "@/lib/perfis-data";
import type { EstadoCadastro } from "@/components/cadastro/FormularioCadastro";

function atualizarPaginas() {
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
  revalidatePath("/meus-perfis", "layout");
  revalidatePath("/admin/avaliacoes");
}

export async function enviarAvaliacaoAcao(
  perfilId: string,
  _anterior: EstadoCadastro,
  formData: FormData,
): Promise<EstadoCadastro> {
  const member = await getCurrentMember();
  if (!member) return { erro: "Entre na sua conta para avaliar." };
  if (member.cadastro_completo === false) return { erro: "Complete o seu cadastro para avaliar." };

  const { error } = await enviarAvaliacao(
    member.id,
    perfilId,
    Number(formData.get("nota")),
    String(formData.get("texto") ?? ""),
  );
  if (error) return { erro: error };
  atualizarPaginas();
  return { erro: null, ok: "Avaliação enviada. Ela aparece no perfil depois de aprovada." };
}

export async function apagarAvaliacaoAcao(perfilId: string) {
  const member = await getCurrentMember();
  if (!member) return;
  await apagarMinhaAvaliacao(member.id, perfilId);
  atualizarPaginas();
}

export async function responderAvaliacaoAcao(
  avaliacaoId: string,
  _anterior: EstadoCadastro,
  formData: FormData,
): Promise<EstadoCadastro> {
  const member = await getCurrentMember();
  if (!member) return { erro: "Entre na sua conta." };

  const texto = String(formData.get("resposta") ?? "");
  const { error } = await responderAvaliacao(member.id, avaliacaoId, texto);
  if (error) return { erro: error };
  atualizarPaginas();
  return { erro: null, ok: texto.trim() ? "Resposta publicada." : "Resposta removida." };
}
