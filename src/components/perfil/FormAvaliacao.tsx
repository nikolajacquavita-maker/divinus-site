"use client";

import { useState } from "react";
import { FormularioCadastro } from "@/components/cadastro/FormularioCadastro";
import { CAMPO, ROTULO } from "@/components/cadastro/estilos";
import { enviarAvaliacaoAcao } from "./acoes-avaliacao";

export function FormAvaliacao({
  perfilId,
  notaInicial,
  textoInicial,
}: {
  perfilId: string;
  notaInicial?: number;
  textoInicial?: string;
}) {
  const [nota, setNota] = useState(notaInicial ?? 0);

  return (
    <FormularioCadastro action={enviarAvaliacaoAcao.bind(null, perfilId)} botao="Enviar avaliação">
      <div>
        <p className={ROTULO}>Sua nota</p>
        <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Sua nota de 1 a 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={nota === n}
              aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
              onClick={() => setNota(n)}
              className={`text-3xl leading-none ${n <= nota ? "text-accent" : "text-border"}`}
            >
              ★
            </button>
          ))}
        </div>
        <input type="hidden" name="nota" value={nota} />
      </div>
      <div>
        <label htmlFor="texto-avaliacao" className={ROTULO}>
          Conte a sua experiência
        </label>
        <textarea
          id="texto-avaliacao"
          name="texto"
          rows={5}
          required
          minLength={10}
          maxLength={1000}
          defaultValue={textoInicial ?? ""}
          className={CAMPO}
        />
      </div>
    </FormularioCadastro>
  );
}
