"use client";

import { startTransition, useActionState } from "react";
import { BOTAO } from "./estilos";

export type EstadoCadastro = { erro: string | null; ok?: string };

/**
 * Envia o cadastro sem limpar o formulário quando há erro (o `action` direto do
 * React reseta os campos).
 */
export function FormularioCadastro({
  action,
  botao,
  children,
}: {
  action: (estado: EstadoCadastro, formData: FormData) => Promise<EstadoCadastro>;
  botao: string;
  children: React.ReactNode;
}) {
  const [estado, enviar, enviando] = useActionState(action, { erro: null });

  return (
    <form
      className="mt-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
    >
      {children}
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
      <button type="submit" disabled={enviando} className={BOTAO}>
        {enviando ? "Enviando..." : botao}
      </button>
    </form>
  );
}
