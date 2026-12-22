// Porta de entrada do site no Cloudflare. Embrulha o worker gerado pelo OpenNext
// (.open-next/worker.js) e faz uma única checagem antes de qualquer coisa:
//
// Endereço com texto quebrado (ex.: /produtos/%E0%A4%A) faz o Next.js lançar
// "failed to decode param" ao casar a rota, e o visitante (ou o Google) recebia
// erro 500. Aqui isso vira um 404 limpo.
//
// Este arquivo fica fora do tsconfig e do lint: o módulo importado só existe
// depois do build.

// @ts-ignore - gerado pelo `opennextjs-cloudflare build`
import handler from "./.open-next/worker.js";
// @ts-ignore - gerado pelo `opennextjs-cloudflare build`
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

function enderecoQuebrado(url: string) {
  try {
    decodeURIComponent(new URL(url).pathname);
    return false;
  } catch {
    return true;
  }
}

// Endereços de login/cadastro com "next=" gigante (robôs presos numa cadeia de links
// que se repete e cresce). Respondemos barato, sem acordar o Next.js.
function armadilhaDeLogin(url: string) {
  const u = new URL(url);
  return (
    u.search.length > 300 &&
    /^\/(cadastro|completar-cadastro|api\/auth|grupo-de-oracao\/login)/.test(u.pathname)
  );
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    if (enderecoQuebrado(request.url) || armadilhaDeLogin(request.url)) {
      return new Response("Página não encontrada", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
      });
    }
    return handler.fetch(request, env, ctx);
  },
};
