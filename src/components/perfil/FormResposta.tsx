"use client";

import { startTransition, useActionState } from "react";
import { CAMPO } from "@/components/cadastro/estilos";
import { responderAvaliacaoAcao } from "./acoes-avaliacao";

export function FormResposta({ avaliacaoId, respostaAtual }: { avaliacaoId: string; respostaAtual: string | null }) {
  const [estado, enviar, enviando] = useActionState(responderAvaliacaoAcao.bind(null, avaliacaoId), {
    erro: null as string | null,
    ok: undefined as string | undefined,
  });

  return (
    <form
      className="mt-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
    >
      <textarea
        name="resposta"
        rows={3}
        maxLength={1000}
        defaultValue={respostaAtual ?? ""}
        placeholder="Escreva uma resposta pública (deixe vazio e salve para remover)"
        className={CAMPO}
      />
      {estado.erro && (
        <p role="alert" className="text-sm text-red-500">
          {estado.erro}
        </p>
      )}
      {estado.ok && !enviando && (
        <p role="status" className="text-sm text-accent">
          {estado.ok}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="border border-border px-3 py-1.5 text-xs label-caps hover:border-accent disabled:opacity-60"
      >
        {enviando ? "Salvando..." : "Salvar resposta"}
      </button>
    </form>
  );
}
