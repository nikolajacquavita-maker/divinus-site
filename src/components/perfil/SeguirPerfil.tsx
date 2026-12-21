import Link from "next/link";
import type { SeguidoresInfo } from "@/lib/types";
import { seguirAcao } from "./acoes-social";

export function SeguirPerfil({
  perfilId,
  info,
  logado,
  ehDono,
  caminho,
}: {
  perfilId: string;
  info: SeguidoresInfo | null;
  logado: boolean;
  ehDono: boolean;
  caminho: string;
}) {
  const total = info?.total ?? 0;
  const seguindo = info?.seguindo ?? false;
  const BTN = "border px-4 py-2 text-xs label-caps";

  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      {!ehDono &&
        (logado ? (
          <form action={seguirAcao.bind(null, perfilId, !seguindo, caminho)}>
            <button
              className={`${BTN} ${
                seguindo
                  ? "border-border text-muted-foreground hover:border-red-400 hover:text-red-400"
                  : "border-accent bg-accent text-accent-foreground hover:opacity-90"
              }`}
            >
              {seguindo ? "Seguindo · deixar de seguir" : "Seguir"}
            </button>
          </form>
        ) : (
          <Link
            href={`/grupo-de-oracao/login?next=${encodeURIComponent(caminho)}`} rel="nofollow"
            className={`${BTN} border-accent bg-accent text-accent-foreground hover:opacity-90`}
          >
            Entre para seguir
          </Link>
        ))}
      <span className="text-sm text-muted-foreground">
        {total} {total === 1 ? "seguidor" : "seguidores"}
      </span>
    </div>
  );
}
