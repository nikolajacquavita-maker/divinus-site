/**
 * Reduz uma imagem no navegador para JPEG antes de enviar.
 * Só roda no cliente (usa canvas). O servidor confere de novo o tipo e o tamanho.
 */
export async function reduzirImagem(arquivo: File, ladoMaximo: number, limiteBytes: number): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, ladoMaximo / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagem.width * escala);
  canvas.height = Math.round(imagem.height * escala);
  canvas.getContext("2d")!.drawImage(imagem, 0, 0, canvas.width, canvas.height);

  for (const qualidade of [0.85, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", qualidade));
    if (blob && blob.size <= limiteBytes) return blob;
  }
  throw new Error("A imagem é grande demais.");
}
