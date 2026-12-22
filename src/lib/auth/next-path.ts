// Only ever redirect to a relative, same-site path — never trust a raw
// "next" value enough to redirect to it without checking (open redirect).
export function sanitizeNextPath(next: string | null | undefined, fallback = "/"): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.includes("://")) return fallback;
  // Voltar para /cadastro depois do login é legítimo (o cadastro retoma de onde parou),
  // mas cada página embutia o endereço da anterior dentro do próprio link
  // (next=...next=...next=...), uma armadilha infinita para robôs de busca.
  // Permitimos um único "next=" dentro do destino; mais que isso volta para o início.
  if ((next.match(/next(=|%3d)/gi) ?? []).length > 1) return fallback;
  if (next.startsWith("/api/") || next.length > 200) return fallback;
  return next;
}
