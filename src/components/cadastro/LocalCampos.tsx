"use client";

import { useState } from "react";
import { UF_PATHS } from "@/lib/brazil-map-data";
import { CAMPO, ROTULO } from "./estilos";

/** Selects de estado e cidade (nomes dos campos: uf e cidade). */
export function LocalCampos() {
  const [uf, setUf] = useState("");
  const [cidades, setCidades] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(false);

  async function trocarUf(proxima: string) {
    setUf(proxima);
    setCidades([]);
    if (!proxima) return;

    setCarregando(true);
    try {
      const res = await fetch(`/data/municipios/${proxima.toLowerCase()}.json`);
      const data = await res.json();
      setCidades((data.m as { n: string }[]).map((m) => m.n).sort((a, b) => a.localeCompare(b, "pt-BR")));
    } catch {
      setCidades([]);
    } finally {
      setCarregando(false);
    }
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
        <select name="cidade" required disabled={!uf || carregando} className={CAMPO}>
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
