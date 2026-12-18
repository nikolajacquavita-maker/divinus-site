"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loginMember, logoutMember } from "@/lib/members-data";
import {
  mudarVisibilidadeGrupo,
  pedirAcessoGrupo,
  responderPedidoGrupo,
  submitPrayerGroup,
} from "@/lib/prayer-groups-data";
import { exigirMembroDeGrupos } from "@/lib/exigir-membro";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { notificarAdmin } from "@/lib/notify";
import { lerFotoJpeg, salvarFotoGrupo } from "@/lib/foto-upload";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = sanitizeNextPath(String(formData.get("next") ?? ""));

  const { error } = await loginMember(email, password);
  if (error) {
    redirect(`/grupo-de-oracao/login?error=${encodeURIComponent(error)}&next=${encodeURIComponent(next)}`);
  }
  redirect(next);
}

export async function logout() {
  await logoutMember();
  redirect("/grupo-de-oracao");
}

export async function submitGroup(formData: FormData) {
  const member = await exigirMembroDeGrupos("/grupo-de-oracao/novo");

  const uf = String(formData.get("uf") ?? "").trim();
  const cidade = String(formData.get("cidade") ?? "").trim();
  const endereco = String(formData.get("endereco") ?? "").trim();
  const horario = String(formData.get("horario") ?? "").trim();
  const descricao = String(formData.get("descricao") ?? "").trim();

  if (!uf || !cidade || !endereco || !horario || !descricao) {
    redirect("/grupo-de-oracao/novo?error=Preencha todos os campos.");
  }

  const foto = await lerFotoJpeg(formData, "foto");
  if (foto.erro) redirect(`/grupo-de-oracao/novo?error=${encodeURIComponent(foto.erro)}`);
  let fotoUrl: string | null = null;
  if (foto.bytes) {
    const guardada = await salvarFotoGrupo(foto.bytes);
    if (guardada.erro) redirect(`/grupo-de-oracao/novo?error=${encodeURIComponent(guardada.erro)}`);
    fotoUrl = guardada.url;
  }

  const visibilidade = formData.get("visibilidade") === "publico" ? "publico" : "privado";
  const { error } = await submitPrayerGroup(member.id, {
    uf,
    cidade,
    endereco,
    horario,
    descricao,
    fotoUrl,
    visibilidade,
  });
  if (error) {
    redirect(`/grupo-de-oracao/novo?error=${encodeURIComponent(error)}`);
  }

  await notificarAdmin("Divinus: novo grupo de oração para aprovar", [
    `${member.name} enviou um grupo em ${cidade}/${uf}.`,
  ]);
  redirect("/grupo-de-oracao/novo?enviado=1");
}

export async function pedirAcesso(groupId: string) {
  const member = await exigirMembroDeGrupos("/grupo-de-oracao");
  await pedirAcessoGrupo(member.id, groupId);
  revalidatePath("/grupo-de-oracao", "layout");
}

export async function responderPedido(groupId: string, memberId: string, status: "approved" | "rejected") {
  const dono = await exigirMembroDeGrupos("/grupo-de-oracao/meus");
  await responderPedidoGrupo(dono.id, groupId, memberId, status);
  revalidatePath("/grupo-de-oracao", "layout");
}

export async function mudarVisibilidade(groupId: string, visibilidade: "publico" | "privado") {
  const dono = await exigirMembroDeGrupos("/grupo-de-oracao/meus");
  await mudarVisibilidadeGrupo(dono.id, groupId, visibilidade);
  revalidatePath("/grupo-de-oracao", "layout");
}
