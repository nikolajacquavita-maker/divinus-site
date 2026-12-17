import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPerfilPublico } from "@/lib/perfis-data";
import { PaginaPerfil } from "@/components/perfil/PaginaPerfil";
import { Avaliacoes } from "@/components/perfil/Avaliacoes";

export const revalidate = 0;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const perfil = await getPerfilPublico((await params).id);
  return { title: perfil ? `${perfil.nome} | Divinus` : "Perfil | Divinus" };
}

export default async function Pagina({ params }: Props) {
  const perfil = await getPerfilPublico((await params).id);
  if (!perfil || perfil.tipo !== "igreja") notFound();

  return (
    <>
      <PaginaPerfil perfil={perfil} />
      <Avaliacoes perfilId={perfil.id} caminho={`/igreja/${perfil.id}`} />
    </>
  );
}
