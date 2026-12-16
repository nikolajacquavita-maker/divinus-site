import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
