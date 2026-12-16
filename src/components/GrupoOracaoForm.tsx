import { submitGroup } from "@/app/(site)/grupo-de-oracao/actions";
import { GrupoCampos } from "@/components/cadastro/GrupoCampos";
import { BOTAO } from "@/components/cadastro/estilos";

export function GrupoOracaoForm({ error }: { error?: string }) {
  return (
    <form action={submitGroup} className="mt-8 space-y-5">
      <GrupoCampos />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button type="submit" className={BOTAO}>
        Enviar pra aprovação
      </button>
    </form>
  );
}
