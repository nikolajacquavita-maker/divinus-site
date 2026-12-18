"use client";

import { useRef, useState } from "react";
import { reduzirImagem } from "@/lib/reduzir-imagem";
import { LocalCampos } from "./LocalCampos";
import { CAMPO, ROTULO } from "./estilos";

const LIMITE_FOTO_BYTES = 800_000;

/**
 * Campos de um grupo de oração, usados no cadastro e em "cadastrar meu grupo".
 * A foto é reduzida aqui e vai junto com o formulário; o servidor confere e guarda.
 */
export function GrupoCampos() {
  const [previa, setPrevia] = useState<string | null>(null);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const campoFoto = useRef<HTMLInputElement>(null);

  async function escolherFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setProcessando(true);
    setErro(null);
    // Impede o envio do formulário enquanto a foto é preparada.
    input.setCustomValidity("Aguarde a foto ser preparada.");
    try {
      const reduzida = await reduzirImagem(file, 1280, LIMITE_FOTO_BYTES);
      const dados = new DataTransfer();
      dados.items.add(new File([reduzida], "fachada.jpg", { type: "image/jpeg" }));
      if (campoFoto.current) campoFoto.current.files = dados.files;
      setPrevia((anterior) => {
        if (anterior) URL.revokeObjectURL(anterior);
        return URL.createObjectURL(reduzida);
      });
    } catch {
      if (campoFoto.current) campoFoto.current.value = "";
      setPrevia(null);
      setErro("Não foi possível usar essa imagem. Tente outra, em JPG ou PNG.");
    } finally {
      // O seletor visível não tem nome: só a foto já reduzida segue no formulário.
      input.value = "";
      input.setCustomValidity("");
      setProcessando(false);
    }
  }

  return (
    <>
      <div>
        <label className={ROTULO}>Foto da fachada</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => escolherFoto(e.currentTarget)}
          className="mt-2 block w-full text-sm"
        />
        <input ref={campoFoto} type="file" name="foto" hidden tabIndex={-1} />
        {processando && <p className="mt-1 text-xs text-muted-foreground">Preparando a foto...</p>}
        {erro && <p className="mt-1 text-xs text-red-500">{erro}</p>}
        {previa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previa} alt="Prévia da fachada" className="mt-3 aspect-[4/3] w-40 object-cover" />
        )}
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
