import { getCurrentMember } from "@/lib/members-data";
import { getPresencas, getSeguidores, listarMeusPerfis } from "@/lib/perfis-data";
import type { PerfilPublico } from "@/lib/types";
import { Avaliacoes } from "./Avaliacoes";
import { PaginaPerfil } from "./PaginaPerfil";
import { SeguirPerfil } from "./SeguirPerfil";

/** Página pública de um perfil, com seguir, presença em eventos e avaliações. */
export async function PerfilPublicoCompleto({ perfil, caminho }: { perfil: PerfilPublico; caminho: string }) {
  const member = await getCurrentMember();
  const [seguidores, presencas, meus] = await Promise.all([
    getSeguidores(perfil.id, member?.id ?? null),
    getPresencas(perfil.id, member?.id ?? null),
    member ? listarMeusPerfis(member.id) : Promise.resolve([]),
  ]);
  const ehDono = meus.some((p) => p.id === perfil.id);

  return (
    <>
      <PaginaPerfil
        perfil={perfil}
        acoes={
          <SeguirPerfil perfilId={perfil.id} info={seguidores} logado={!!member} ehDono={ehDono} caminho={caminho} />
        }
        presenca={{ mapa: presencas, logado: !!member, caminho }}
      />
      <Avaliacoes perfilId={perfil.id} caminho={caminho} />
    </>
  );
}
