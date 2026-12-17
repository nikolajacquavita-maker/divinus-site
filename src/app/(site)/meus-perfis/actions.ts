"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/members-data";
import {
  adicionarItemPerfil,
  atualizarPerfil,
  removerItemPerfil,
  responderVinculo,
  salvarFotoPerfil,
} from "@/lib/perfis-data";
import type { EstadoCadastro } from "@/components/cadastro/FormularioCadastro";

const LIMITE_BYTES = 900_000;

async function dono() {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao/login?next=%2Fmeus-perfis");
  return member;
}

function campos(formData: FormData) {
  return Object.fromEntries(
    [...formData.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]),
  );
}

function atualizarPaginas() {
  revalidatePath("/meus-perfis", "layout");
  revalidatePath("/igreja/[id]", "page");
  revalidatePath("/lider/[id]", "page");
}

export async function salvarPerfil(id: string, _anterior: EstadoCadastro, formData: FormData): Promise<EstadoCadastro> {
  const member = await dono();
  const dados = campos(formData);
  dados.instagram = (dados.instagram ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");

  const { error } = await atualizarPerfil(member.id, id, dados);
  if (error) return { erro: error };
  atualizarPaginas();
  return { erro: null, ok: "Alterações salvas." };
}

export async function adicionarItem(id: string, formData: FormData) {
  const member = await dono();
  const { error } = await adicionarItemPerfil(member.id, id, campos(formData));
  if (error) throw new Error(error);
  atualizarPaginas();
}

export async function removerItem(itemId: string) {
  const member = await dono();
  await removerItemPerfil(member.id, itemId);
  atualizarPaginas();
}

export async function responder(liderId: string, status: "confirmed" | "rejected") {
  const member = await dono();
  await responderVinculo(member.id, liderId, status);
  atualizarPaginas();
}

export async function enviarFoto(id: string, campo: "foto" | "capa", formData: FormData) {
  const member = await dono();
  const arquivo = formData.get("arquivo");
  if (!(arquivo instanceof Blob) || arquivo.size > LIMITE_BYTES) return { erro: "Imagem inválida ou grande demais." };

  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return { erro: "Envie uma imagem JPG." };

  const { error } = await salvarFotoPerfil(member.id, id, campo, bytes);
  if (error) return { erro: error };
  atualizarPaginas();
  return { erro: null };
}
