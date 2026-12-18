import type { MetadataRoute } from "next";
import { SITE_DESCRICAO } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Divinus — A mensagem descomplicada de Deus para você",
    short_name: "Divinus",
    description: SITE_DESCRICAO,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#faf9f6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
