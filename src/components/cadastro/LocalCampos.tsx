"use client";

import { useEffect, useState } from "react";
import { UF_PATHS } from "@/lib/brazil-map-data";
import { CAMPO, ROTULO } from "./estilos";

/** Selects de estado e cidade (nomes dos campos: uf e cidade). */
export function LocalCampos({ ufInicial = "", cidadeInicial = "" }: { ufInicial?: string; cidadeInicial?: string }) {
  const [uf, setUf] = useState(ufInicial);
  const [cidade, setCidade] = useState(cidadeInicial);
  const [cidades, setCidades] = useState<string[]>([]);

  useEffect(() => {
    if (!uf) return;
    let cancelado = false;
    fetch(`/data/municipios/${uf.toLowerCase()}.json`)
      .then((res) => res.json())
      .then((data: { m: { n: string }[] }) => {
        if (!cancelado) setCidades(data.m.map((m) => m.n).sort((a, b) => a.localeCompare(b, "pt-BR")));
      })
      .catch(() => {
        if (!cancelado) setCidades([]);
      });
    return () => {
      cancelado = true;
    };
  }, [uf]);

  const carregando = !!uf && cidades.length === 0;

  function trocarUf(proxima: string) {
    setUf(proxima);
    setCidade("");
    setCidades([]);
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label className={ROTULO}>Estado</label>
        <select name="uf" required value={uf} onChange={(e) => trocarUf(e.target.value)} className={CAMPO}>
          <option value="">Selecione</option>
          {UF_PATHS.map(({ uf: sigla, nome }) => (
            <option key={sigla} value={sigla}>
              {nome}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={ROTULO}>Cidade</label>
        <select
          name="cidade"
          required
          disabled={!uf || carregando}
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          className={CAMPO}
        >
          <option value="">{carregando ? "Carregando..." : "Selecione"}</option>
          {cidades.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
