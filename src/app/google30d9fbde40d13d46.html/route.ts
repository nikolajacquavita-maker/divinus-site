// Verificação de propriedade do site no Google Search Console.
// Fica como rota (e não como arquivo em public/) porque o Cloudflare redireciona
// arquivos .html estáticos para o endereço sem extensão, e o Google exige o .html.
export const dynamic = "force-static";

export function GET() {
  return new Response("google-site-verification: google30d9fbde40d13d46.html", {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
