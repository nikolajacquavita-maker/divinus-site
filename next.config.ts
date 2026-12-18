import type { NextConfig } from "next";

// Cabeçalhos de segurança em todas as páginas.
// (Sem Content-Security-Policy por enquanto: o mapa e os scripts do site
// precisariam de uma lista de exceções testada com calma.)
const CABECALHOS_SEGURANCA = [
  // Obriga o navegador a usar sempre https neste domínio.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  // Impede o navegador de "adivinhar" o tipo de um arquivo.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Impede que outro site coloque o Divinus dentro de uma moldura (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Não vaza o endereço completo das páginas para outros sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // O site não usa câmera, microfone nem pagamento do navegador.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: CABECALHOS_SEGURANCA }];
  },
  async redirects() {
    return [
      {
        source: "/mensagem",
        destination: "/sentimentos",
        permanent: false,
      },
      {
        source: "/grupo-de-oracao/cadastro",
        destination: "/cadastro",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
