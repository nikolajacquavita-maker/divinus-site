"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/members-data";
import { confirmarPresenca, seguirPerfil } from "@/lib/perfis-data";

function atualizarPaginas() {
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
  revalidatePath("/seguindo");
}

async function membro(caminho: string) {
  const member = await getCurrentMember();
  if (!member) redirect(`/grupo-de-oracao/login?next=${encodeURIComponent(caminho)}`);
  return member;
}

export async function seguirAcao(perfilId: string, seguir: boolean, caminho: string) {
  const member = await membro(caminho);
  const { error } = await seguirPerfil(member.id, perfilId, seguir);
  if (error) throw new Error(error);
  atualizarPaginas();
}

export async function presencaAcao(itemId: string, vou: boolean, caminho: string) {
  const member = await membro(caminho);
  const { error } = await confirmarPresenca(member.id, itemId, vou);
  if (error) throw new Error(error);
  atualizarPaginas();
}
