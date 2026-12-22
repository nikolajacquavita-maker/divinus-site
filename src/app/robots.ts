import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Áreas privadas ou sem conteúdo para o Google.
      disallow: [
        "/admin",
        "/api/",
        "/minha-conta",
        "/meus-perfis",
        "/seguindo",
        "/conta-excluida",
        "/completar-cadastro",
        "/cadastro?",
        "/grupo-de-oracao/login",
        "/grupo-de-oracao/meus",
        "/grupo-de-oracao/novo",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
