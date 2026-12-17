import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPerfilPublico } from "@/lib/perfis-data";
import { PerfilPublicoCompleto } from "@/components/perfil/PerfilPublicoCompleto";

export const revalidate = 0;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const perfil = await getPerfilPublico((await params).id);
  return { title: perfil ? `${perfil.nome} | Divinus` : "Perfil | Divinus" };
}

export default async function Pagina({ params }: Props) {
  const perfil = await getPerfilPublico((await params).id);
  if (!perfil || perfil.tipo !== "igreja") notFound();

  return <PerfilPublicoCompleto perfil={perfil} caminho={`/igreja/${perfil.id}`} />;
}
