"use server";

import { redirect } from "next/navigation";
import { getCurrentMember, logoutMember } from "@/lib/members-data";
import { excluirContaMembro } from "@/lib/conta-data";

export async function excluirMinhaConta(formData: FormData) {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao/login?next=%2Fminha-conta");

  const confirmacao = String(formData.get("confirmacao") ?? "").trim().toUpperCase();
  if (confirmacao !== "EXCLUIR") {
    redirect("/minha-conta?erro=" + encodeURIComponent('Para excluir, digite a palavra EXCLUIR no campo.'));
  }

  const { error } = await excluirContaMembro(member.id);
  if (error) redirect("/minha-conta?erro=" + encodeURIComponent(error));

  await logoutMember();
  redirect("/conta-excluida");
}
