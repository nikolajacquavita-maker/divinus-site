import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quem somos | Divinus",
  description:
    "A Divinus reúne quem chegou numa cidade nova e quer se conectar com pessoas da mesma fé, e abre a porta para quem tem curiosidade. Igrejas, grupos de oração e uma mensagem simples para o seu momento.",
};

const PARA_QUEM = [
  {
    titulo: "Para quem chegou e quer se conectar",
    texto:
      "Mudou de cidade? Chegou num lugar que não conhece e quer encontrar pessoas que compartilham a sua fé? Veja igrejas e líderes perto de você, os horários e eventos de cada uma, confirme presença e siga quem você quer acompanhar.",
  },
  {
    titulo: "Para quem tem curiosidade",
    texto:
      "Não acredita, ou ainda não sabe em que acreditar? A porta está aberta. Escolha o que você está sentindo e leia uma mensagem simples, sem pressão, sem linguagem difícil e sem compromisso.",
  },
  {
    titulo: "Para quem quer viver a fé no dia a dia",
    texto:
      "Na água que você bebe, na roupa que você veste, no esporte, na rotina. Todo produto Divinus tem um QR Code que leva à mensagem daquela peça, nunca à página inicial.",
  },
];

const CAMINHO = [
  { passo: "Produto", texto: "Uma lata de água, uma camiseta de corrida." },
  { passo: "Mensagem", texto: "Um versículo e uma frase para aquele momento." },
  { passo: "Reflexão", texto: "Um texto curto para pensar com calma." },
  { passo: "Comunidade", texto: "Igrejas, grupos de oração, desafios e encontros." },
  { passo: "Transformação", texto: "A fé vivida no corpo, na mente, no espírito e na ação." },
];

export default function QuemSomosPage() {
  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
          <p className="text-xs label-caps text-accent">Quem somos</p>
          <h1 className="font-display mt-4 text-4xl sm:text-5xl">
            Chegou numa cidade nova? Sua fé não precisa ficar sozinha.
          </h1>
          <p className="mt-8 text-lg text-muted-foreground">
            A Divinus nasceu para reunir quem é forasteiro: quem chegou num lugar que não conhece e quer se conectar com
            pessoas que compartilham a mesma fé.
          </p>
          <p className="mt-4 text-muted-foreground">
            E a porta também está aberta para quem não crê, mas tem curiosidade. Aqui ninguém precisa começar sozinho.
          </p>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <p className="text-xs label-caps text-muted-foreground">Para quem a Divinus existe</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {PARA_QUEM.map((p, i) => (
              <div key={p.titulo}>
                <p className="text-xs label-caps text-accent">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="font-display mt-2 text-2xl">{p.titulo}</h2>
                <p className="mt-3 text-sm text-muted-foreground">{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <p className="text-xs label-caps text-muted-foreground">Um movimento, não uma loja</p>
          <h2 className="font-display mt-2 text-3xl">Produto → mensagem → reflexão → comunidade → transformação</h2>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            O produto é apenas o meio. O verdadeiro produto é a mensagem: ela abre a porta, e a comunidade ajuda a
            caminhar.
          </p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {CAMINHO.map((c, i) => (
              <li key={c.passo}>
                <p className="text-xs label-caps text-accent">{String(i + 1).padStart(2, "0")}</p>
                <p className="font-display mt-2 text-xl">{c.passo}</p>
                <p className="mt-2 text-sm text-muted-foreground">{c.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
          <p className="text-xs label-caps text-muted-foreground">Sobre as Escrituras</p>
          <p className="mt-4 text-muted-foreground">
            Os versículos do site vêm da Bíblia Almeida Revista e Corrigida (ARC), que você também pode ler e marcar o
            seu progresso na página da Bíblia. A Divinus reúne pessoas de diferentes igrejas e tradições, e cada igreja,
            líder e grupo cadastrado passa por aprovação antes de aparecer no site.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
          <h2 className="font-display text-3xl">Comece por onde você está</h2>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/igrejas"
              className="border border-accent px-6 py-3 text-xs label-caps text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Encontrar uma igreja perto de mim
            </Link>
            <Link href="/sentimentos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              O que você está sentindo hoje?
            </Link>
            <Link href="/grupo-de-oracao" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Grupos de oração
            </Link>
            <Link href="/produtos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Conhecer os produtos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
