"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROTULO } from "@/components/cadastro/estilos";

const LIMITE_BYTES = 900_000;

/** Reduz a imagem no navegador antes de enviar (o servidor aceita até ~900 KB). */
async function reduzir(arquivo: File, ladoMaximo: number) {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, ladoMaximo / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagem.width * escala);
  canvas.height = Math.round(imagem.height * escala);
  canvas.getContext("2d")!.drawImage(imagem, 0, 0, canvas.width, canvas.height);

  for (const qualidade of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualidade));
    if (blob && blob.size <= LIMITE_BYTES) return blob;
  }
  throw new Error("A imagem é grande demais.");
}

export function EnviarFoto({
  rotulo,
  atual,
  ladoMaximo,
  action,
}: {
  rotulo: string;
  atual: string | null;
  ladoMaximo: number;
  action: (formData: FormData) => Promise<{ erro: string | null }>;
}) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function escolher(input: HTMLInputElement) {
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    setEnviando(true);
    setErro(null);
    try {
      const dados = new FormData();
      dados.set("arquivo", await reduzir(arquivo, ladoMaximo), "foto.jpg");
      const resultado = await action(dados);
      if (resultado.erro) setErro(resultado.erro);
      else router.refresh();
    } catch {
      setErro("Não foi possível enviar essa imagem. Tente outra, em JPG ou PNG.");
    } finally {
      input.value = "";
      setEnviando(false);
    }
  }

  return (
    <div>
      <label className={ROTULO}>{rotulo}</label>
      {atual && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={atual} alt="" className="mt-2 max-h-32 object-cover" />
      )}
      <input
        type="file"
        accept="image/*"
        disabled={enviando}
        onChange={(e) => escolher(e.currentTarget)}
        className="mt-2 block w-full text-sm"
      />
      {enviando && <p className="mt-1 text-xs text-muted-foreground">Enviando...</p>}
      {erro && <p className="mt-1 text-xs text-red-500">{erro}</p>}
    </div>
  );
}
