import "server-only";
import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/members-data";

/** Área de grupos: exige login, cadastro completo e não estar bloqueado. */
export async function exigirMembroDeGrupos(caminho: string) {
  const member = await getCurrentMember();
  if (!member) redirect("/grupo-de-oracao");
  if (member.cadastro_completo === false) {
    redirect(`/completar-cadastro?next=${encodeURIComponent(caminho)}`);
  }
  if (member.grupo_oracao_status === "rejected") redirect("/grupo-de-oracao");
  return member;
}
