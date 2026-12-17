import Link from "next/link";
import type { IgrejaCadastrada } from "@/lib/types";
import { rotuloTradicao } from "./PaginaPerfil";

export function IgrejasCadastradas({ igrejas }: { igrejas: IgrejaCadastrada[] }) {
  if (igrejas.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="text-xs label-caps text-muted-foreground">Igrejas com página na Divinus</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {igrejas.map((i) => (
          <Link key={i.id} href={`/igreja/${i.id}`} className="flex gap-4 border border-border p-5 hover:border-accent">
            {i.foto_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={i.foto_url} alt="" className="h-14 w-14 shrink-0 object-cover" />
            )}
            <div>
              <p className="text-xs label-caps text-accent">{rotuloTradicao(i.tradicao) ?? "Igreja"}</p>
              <p className="font-display mt-1 text-lg">{i.nome}</p>
              {i.endereco && <p className="mt-1 text-sm text-muted-foreground">{i.endereco}</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
