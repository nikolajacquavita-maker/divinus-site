// Cache de memória de poucos segundos para o conteúdo público (produtos,
// sentimentos, frases da home...). Evita ir ao banco a cada visita: cada ida ao
// Supabase custa cerca de meio segundo. Vale por instância do servidor, então
// uma edição no admin aparece em até `ttlMs` (60 s) para todo mundo.
//
// Regras de segurança do cache:
//  - só para leituras públicas (iguais para qualquer visitante);
//  - resultados vazios ou nulos NÃO são guardados (podem ser falha do banco);
//  - leituras simultâneas da mesma chave dividem a mesma consulta.

type Entrada = { expira: number; valor: unknown };

const guardados = new Map<string, Entrada>();
const emAndamento = new Map<string, Promise<unknown>>();
const LIMITE_ENTRADAS = 200;

function vazio(valor: unknown) {
  return valor === null || valor === undefined || (Array.isArray(valor) && valor.length === 0);
}

export async function cacheCurto<T>(chave: string, ttlMs: number, ler: () => Promise<T>): Promise<T> {
  const agora = Date.now();
  const existente = guardados.get(chave);
  if (existente && existente.expira > agora) return existente.valor as T;

  const pendente = emAndamento.get(chave);
  if (pendente) return pendente as Promise<T>;

  const consulta = ler()
    .then((valor) => {
      if (!vazio(valor)) {
        if (guardados.size >= LIMITE_ENTRADAS) guardados.clear();
        guardados.set(chave, { expira: Date.now() + ttlMs, valor });
      }
      return valor;
    })
    .finally(() => emAndamento.delete(chave));
  emAndamento.set(chave, consulta);
  return consulta;
}
