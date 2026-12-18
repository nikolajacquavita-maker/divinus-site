import "server-only";
import { createMemberDbClient } from "@/lib/supabase/member-db";

/** Teto das fotos que chegam pelo formulário (o navegador já reduz antes de enviar). */
export const LIMITE_FOTO_BYTES = 900_000;

/**
 * Lê um arquivo de foto do formulário e confere se é mesmo um JPEG de tamanho
 * aceitável (pelos primeiros bytes, não pelo nome). Sem arquivo → `{ bytes: null }`.
 */
export async function lerFotoJpeg(formData: FormData, campo: string) {
  const arquivo = formData.get(campo);
  if (!(arquivo instanceof Blob) || arquivo.size === 0) return { bytes: null, erro: null };
  if (arquivo.size > LIMITE_FOTO_BYTES) return { bytes: null, erro: "A foto é grande demais." };

  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return { bytes: null, erro: "Envie uma foto em JPG ou PNG." };
  }
  return { bytes, erro: null };
}

/** Guarda a foto da fachada de um grupo (nome aleatório) e devolve o endereço público. */
export async function salvarFotoGrupo(bytes: Uint8Array) {
  const supabase = await createMemberDbClient();
  const caminho = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from("grupo-oracao-fotos")
    .upload(caminho, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) return { url: null, erro: "Não foi possível guardar a foto. Tente de novo." };

  const { data } = supabase.storage.from("grupo-oracao-fotos").getPublicUrl(caminho);
  return { url: data.publicUrl, erro: null };
}
