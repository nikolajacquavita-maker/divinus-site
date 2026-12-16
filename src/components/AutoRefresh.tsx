"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// Páginas que sorteiam o conteúdo a cada busca. A mensagem só pode mudar quando
// a pessoa recarrega ou abre o site de novo, nunca enquanto ela lê.
function temConteudoSorteado(pathname: string) {
  return pathname === "/" || pathname.startsWith("/sentimentos/");
}

/**
 * Mantém as páginas públicas atualizadas sem o visitante precisar dar F5:
 * busca o conteúdo mais recente do servidor periodicamente, e também assim
 * que a aba volta a ficar visível (ex.: usuário trocou de aba e voltou).
 * `router.refresh()` só re-busca os dados dos Server Components — não
 * recarrega a página nem perde a posição do scroll.
 */
export function AutoRefresh({ intervalMs = 45_000 }: { intervalMs?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const skip = temConteudoSorteado(pathname);

  useEffect(() => {
    if (skip) return;

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, intervalMs);

    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [router, intervalMs, skip]);

  return null;
}
