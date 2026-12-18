import Link from "next/link";
import { UNIVERSES } from "@/lib/types";
import { getVisibleUniverses } from "@/lib/data";
import {
  SITE_EMAIL,
  SITE_INSTAGRAM_URL,
  SITE_INSTAGRAM_USUARIO,
  SITE_WHATSAPP_TEXTO,
  SITE_WHATSAPP_URL,
} from "@/lib/site";

export async function Footer() {
  const visiveis = await getVisibleUniverses();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-4">
        <div>
          <p className="font-display text-lg label-caps">Divinus</p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Produto → mensagem → reflexão → comunidade → transformação.
          </p>
          <p className="mt-8 text-xs label-caps text-muted-foreground">Fale com a gente</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href={SITE_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                Instagram @{SITE_INSTAGRAM_USUARIO}
              </a>
            </li>
            <li>
              <a href={SITE_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                WhatsApp {SITE_WHATSAPP_TEXTO}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE_EMAIL}`} className="break-all hover:text-foreground">
                {SITE_EMAIL}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs label-caps text-muted-foreground">Universos</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {UNIVERSES.filter((u) => visiveis.includes(u.value)).map((u) => (
              <li key={u.value}>{u.label}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs label-caps text-muted-foreground">Navegar</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/" className="hover:text-foreground">Início</Link></li>
            <li><Link href="/produtos" className="hover:text-foreground">Produtos</Link></li>
            <li><Link href="/sentimentos" className="hover:text-foreground">Sentimentos</Link></li>
            <li><Link href="/igrejas" className="hover:text-foreground">Igrejas</Link></li>
            <li><Link href="/grupo-de-oracao" className="hover:text-foreground">Grupo de Oração</Link></li>
            <li><Link href="/leitura-dinamica" className="hover:text-foreground">Leitura Dinâmica</Link></li>
            <li><Link href="/comunidade" className="hover:text-foreground">Comunidade</Link></li>
            <li><Link href="/biblia" className="hover:text-foreground">Bíblia</Link></li>
            <li><Link href="/quem-somos" className="hover:text-foreground">Quem somos</Link></li>
            <li><Link href="/meus-perfis" className="hover:text-foreground">Meus perfis</Link></li>
            <li><Link href="/minha-conta" className="hover:text-foreground">Minha conta</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs label-caps text-muted-foreground">Do físico ao digital</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Todo produto Divinus tem um QR Code. Ele não leva à página inicial —
            leva à mensagem daquela peça.
          </p>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 pb-10 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} Divinus — A mensagem descomplicada de Deus para você.</p>
        <Link href="/politica-de-privacidade" className="hover:text-foreground">
          Política de Privacidade
        </Link>
      </div>
    </footer>
  );
}
