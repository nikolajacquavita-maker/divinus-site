import Link from "next/link";
import { getActiveProductsByUniverse, getRandomHeroMessage, getVisibleUniverses } from "@/lib/data";
import { UNIVERSES } from "@/lib/types";

export const revalidate = 0;

const UNIVERSE_COPY: Record<
  string,
  { tagline: string; description: string; features: string[]; image: string }
> = {
  water: {
    tagline: "Uma mensagem em cada lata.",
    description:
      "Água mineral com e sem gás em embalagens premium. Cada unidade carrega uma frase, um versículo e um QR Code que leva a uma reflexão específica — nunca à página inicial.",
    features: ["Com gás", "Sem gás", "Edições de campanha", "QR único por mensagem"],
    image: "/images/water-lata-cruz.jpg",
  },
  performance: {
    tagline: "Seu corpo corre. Seu espírito conduz.",
    description:
      "A linha que conecta desempenho e fé. Peças minimalistas, detalhes refletivos e frases posicionadas de forma estratégica.",
    features: ["Camisetas técnicas", "Manga longa", "Bonés e acessórios", "Eletrólitos e creatina em dose individual"],
    image: "/images/performance-corredor.jpg",
  },
  essentials: {
    tagline: "A mensagem na rotina.",
    description:
      "Peças para o dia comum. Cada produto tem uma história e um significado, não apenas uma descrição técnica.",
    features: ["Camisetas e moletons", "Garrafas", "Quadros e devocionais", "Edições especiais"],
    image: "/images/essentials-camiseta-garrafa.jpg",
  },
};

const PARA_QUEM = [
  {
    titulo: "Cheguei e quero me conectar",
    texto:
      "Mudou de cidade? Veja igrejas e líderes perto de você, os horários e eventos de cada uma, confirme presença e siga quem você quer acompanhar.",
    href: "/igrejas",
    chamada: "Encontrar uma igreja",
  },
  {
    titulo: "Tenho curiosidade",
    texto:
      "Não acredita, ou ainda não sabe em que acreditar? Escolha o que você está sentindo e leia uma mensagem simples, sem pressão e sem compromisso.",
    href: "/sentimentos",
    chamada: "Ler uma mensagem",
  },
  {
    titulo: "Quero viver a fé no dia a dia",
    texto:
      "Participe de grupos de oração, acompanhe a comunidade e leia a Bíblia com o seu progresso marcado.",
    href: "/grupo-de-oracao",
    chamada: "Ver grupos de oração",
  },
];

const PASSOS = [
  {
    titulo: "Encontre",
    texto: "Igrejas, líderes e grupos de oração aprovados, perto de onde você está agora.",
  },
  {
    titulo: "Conecte-se",
    texto: "Confirme presença nos encontros, siga quem você quer acompanhar e conheça a comunidade.",
  },
  {
    titulo: "Caminhe",
    texto: "Uma mensagem para cada momento, a Bíblia para ler com calma, e a fé vivida no dia a dia.",
  },
];

export default async function HomePage() {
  const [water, performance, essentials, heroMessage, visibleUniverses] = await Promise.all([
    getActiveProductsByUniverse("water"),
    getActiveProductsByUniverse("performance"),
    getActiveProductsByUniverse("essentials"),
    getRandomHeroMessage(),
    getVisibleUniverses(),
  ]);

  const porUniverso = { water, performance, essentials };

  // "2 produtos disponíveis · 1 lançamento em breve": só o que é verdade para cada linha.
  function situacao(universo: keyof typeof porUniverso) {
    const lista = porUniverso[universo];
    const ativos = lista.filter((p) => p.status === "active").length;
    const embreve = lista.length - ativos;
    const partes: string[] = [];
    if (ativos > 0) partes.push(`${ativos} ${ativos === 1 ? "produto disponível" : "produtos disponíveis"}`);
    if (embreve > 0) partes.push(`${embreve} ${embreve === 1 ? "lançamento em breve" : "lançamentos em breve"}`);
    return partes.length > 0 ? partes.join(" · ") : "Em breve";
  }

  const universes = UNIVERSES.filter((u) => visibleUniverses.includes(u.value));

  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-dvh items-center overflow-hidden border-b border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-corredor-estrada.jpg"
          alt="Corredor solitário ao amanhecer em uma estrada litorânea"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(180deg, oklch(14.5% 0.004 60 / 0.55) 0%, oklch(14.5% 0.004 60 / 0.75) 55%, oklch(14.5% 0.004 60 / 0.95) 100%)",
          }}
        />
        <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-24 text-center text-deep-foreground sm:py-32">
          <h1 className="font-display label-caps text-2xl sm:text-3xl">Divinus</h1>
          {heroMessage ? (
            <Link href={`/leitura/${heroMessage.slug}`} className="group mt-10 max-w-3xl">
              <p className="text-xs label-caps text-sand/80">Uma mensagem para você hoje</p>
              <p className="font-display mt-5 text-3xl leading-snug transition-colors group-hover:text-sand sm:text-4xl md:text-5xl">
                {heroMessage.text}
              </p>
              <span className="mt-6 inline-block text-xs label-caps text-sand group-hover:underline">
                Ler a reflexão →
              </span>
            </Link>
          ) : (
            <p className="font-display mt-10 max-w-3xl text-3xl leading-snug sm:text-4xl md:text-5xl">
              Você não recebeu esta mensagem por acaso.
            </p>
          )}
        </div>
        <p className="absolute inset-x-0 bottom-10 text-center text-xs label-caps text-deep-foreground/60">
          Role para baixo ↓
        </p>
      </section>

      {/* FORASTEIRO */}
      <section className="flex min-h-dvh items-center justify-center border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
          <p className="text-xs label-caps text-accent">Bem-vindo à Divinus</p>
          <h2 className="font-display mt-4 text-4xl sm:text-5xl">
            Chegou numa cidade nova? Sua fé não precisa ficar sozinha.
          </h2>
          <p className="mt-8 text-lg text-muted-foreground">
            Encontre igrejas, líderes e grupos de oração de quem compartilha a sua fé. E se você só tem curiosidade, a
            porta também está aberta.
          </p>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            <Link
              href="/igrejas"
              className="border border-accent bg-accent px-6 py-3 text-xs label-caps text-accent-foreground transition-colors hover:bg-transparent hover:text-accent"
            >
              Encontrar uma igreja perto de mim
            </Link>
            <Link
              href="/sentimentos"
              className="border border-border px-6 py-3 text-xs label-caps transition-colors hover:border-accent"
            >
              Só estou curioso
            </Link>
          </div>
        </div>
      </section>

      {/* PARA QUEM */}
      <section className="flex min-h-dvh items-center border-b border-border">
        <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
          <p className="text-xs label-caps text-accent">Para quem a Divinus existe</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {PARA_QUEM.map((p, i) => (
              <div key={p.titulo} className="flex flex-col">
                <p className="text-xs label-caps text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="font-display mt-2 text-2xl">{p.titulo}</h2>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{p.texto}</p>
                <Link href={p.href} className="mt-5 text-xs label-caps text-accent hover:underline">
                  {p.chamada} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="flex min-h-dvh items-center border-b border-border bg-card">
        <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
          <p className="text-xs label-caps text-muted-foreground">Um movimento, não uma loja</p>
          <h2 className="font-display mt-4 max-w-3xl text-3xl md:text-4xl">
            Ninguém precisa começar sozinho. A gente caminha junto, um passo de cada vez.
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {PASSOS.map((c, i) => (
              <li key={c.titulo}>
                <p className="text-xs label-caps text-accent">{String(i + 1).padStart(2, "0")}</p>
                <p className="font-display mt-2 text-2xl">{c.titulo}</p>
                <p className="mt-3 text-sm text-muted-foreground">{c.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SENTIMENTOS */}
      <section className="flex min-h-dvh items-center justify-center border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
          <p className="text-xs label-caps text-accent">O que você está sentindo hoje?</p>
          <h2 className="font-display mt-4 text-3xl md:text-4xl">
            Ansiedade, luto, culpa, propósito. Escolha o que pesa de verdade, e leia algo pensado pro seu corpo, sua
            mente e seu espírito.
          </h2>
          <Link
            href="/sentimentos"
            className="mt-8 inline-block border border-accent px-6 py-3 text-xs label-caps text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Encontrar meu sentimento
          </Link>
        </div>
      </section>

      {/* UNIVERSOS */}
      {universes.length > 0 && (
      <section className="flex min-h-dvh flex-col justify-center border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-12 text-center sm:py-16">
          <p className="text-xs label-caps text-accent">A mensagem vai com você</p>
          <h2 className="font-display mt-4 text-3xl md:text-4xl">
            Na água que você bebe. Na roupa que você veste. No esporte. Na rotina.
          </h2>
          <p className="mt-6 text-muted-foreground">
            Todo produto Divinus tem um QR Code que leva à mensagem daquela peça. O produto é apenas o meio. O
            verdadeiro produto é a mensagem.
          </p>
        </div>
        <div
          className={`mx-auto grid w-full max-w-6xl gap-px bg-border ${
            universes.length === 1
              ? ""
              : universes.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-3"
          }`}
        >
          {universes.map((u, i) => {
            const copy = UNIVERSE_COPY[u.value];
            return (
              <Link
                key={u.value}
                href="/produtos"
                className="group block bg-background transition-colors hover:bg-card"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={copy.image}
                    alt={u.label}
                    className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="px-6 py-10 sm:px-8 sm:py-14">
                <p className="text-xs label-caps text-muted-foreground">
                  Universo {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-display mt-3 text-2xl">{u.label}</h3>
                <p className="mt-2 text-accent">{copy.tagline}</p>
                <p className="mt-4 text-sm text-muted-foreground">{copy.description}</p>
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                  {copy.features.map((f) => (
                    <li key={f}>— {f}</li>
                  ))}
                </ul>
                <p className="mt-6 text-xs text-muted-foreground">
                  {situacao(u.value)}
                </p>
                <span className="mt-6 inline-block text-xs label-caps text-accent group-hover:underline">
                  Ver a linha →
                </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      )}

      {/* FECHAMENTO */}
      <section className="flex min-h-dvh items-center justify-center bg-card">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
          <h2 className="font-display text-3xl sm:text-4xl">Comece por onde você está</h2>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/igrejas"
              className="border border-accent px-6 py-3 text-xs label-caps text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Encontrar uma igreja
            </Link>
            <Link href="/sentimentos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              O que você está sentindo hoje?
            </Link>
            <Link href="/produtos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Conhecer os produtos
            </Link>
            <Link href="/quem-somos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Quem somos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
