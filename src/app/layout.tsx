import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { SITE_DESCRICAO, SITE_NOME, SITE_URL } from "@/lib/site";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["300", "400"],
});

const jost = Jost({
  variable: "--font-display-sans",
  subsets: ["latin"],
  weight: ["200", "300", "400"],
});

const TITULO = "Divinus — A mensagem descomplicada de Deus para você";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITULO,
  description: SITE_DESCRICAO,
  applicationName: SITE_NOME,
  // "./" = o endereço da própria página (evita o Google tratar variações do link como páginas diferentes).
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: SITE_NOME,
    locale: "pt_BR",
    url: "./",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf9f6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorantGaramond.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
