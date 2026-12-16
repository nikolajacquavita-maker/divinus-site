"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LocalCampos } from "./LocalCampos";
import { CAMPO, ROTULO } from "./estilos";

/** Campos de um grupo de oração, usados no cadastro e em "cadastrar meu grupo". */
export function GrupoCampos() {
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviarFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setEnviando(true);
    setErro(null);
    // Impede o envio do formulário enquanto a foto sobe.
    input.setCustomValidity("Aguarde o envio da foto.");
    const supabase = createClient();

    try {
      const path = `${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage
        .from("grupo-oracao-fotos")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (error) throw error;

      const { data } = supabase.storage.from("grupo-oracao-fotos").getPublicUrl(path);
      setFotoUrl(data.publicUrl);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao enviar a foto.");
    } finally {
      input.setCustomValidity("");
      setEnviando(false);
    }
  }

  return (
    <>
      <div>
        <label className={ROTULO}>Foto da fachada</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => enviarFoto(e.currentTarget)}
          className="mt-2 block w-full text-sm"
        />
        {enviando && <p className="mt-1 text-xs text-muted-foreground">Enviando...</p>}
        {erro && <p className="mt-1 text-xs text-red-500">{erro}</p>}
        {fotoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fotoUrl} alt="Prévia da fachada" className="mt-3 aspect-[4/3] w-40 object-cover" />
        )}
        <input type="hidden" name="foto_url" value={fotoUrl ?? ""} />
      </div>

      <LocalCampos />

      <fieldset className="space-y-3">
        <legend className={ROTULO}>Quem pode ver o endereço e a foto?</legend>
        <label className="flex items-start gap-3 text-sm">
          <input type="radio" name="visibilidade" value="privado" defaultChecked className="mt-1" />
          <span>Privado: só quem você aprovar</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="radio" name="visibilidade" value="publico" className="mt-1" />
          <span>Público: qualquer pessoa cadastrada na Divinus</span>
        </label>
      </fieldset>

      <div>
        <label className={ROTULO}>Endereço completo</label>
        <input type="text" name="endereco" required placeholder="Rua, número, bairro, CEP" className={CAMPO} />
      </div>

      <div>
        <label className={ROTULO}>Horário</label>
        <input
          type="text"
          name="horario"
          required
          placeholder="Ex: Quintas às 20h — oração e estudo bíblico"
          className={CAMPO}
        />
      </div>

      <div>
        <label className={ROTULO}>Como funciona e princípios do grupo</label>
        <textarea
          name="descricao"
          required
          rows={5}
          placeholder="Conte como o grupo funciona, o que esperar do encontro e os princípios que vocês seguem."
          className={CAMPO}
        />
      </div>
    </>
  );
}
