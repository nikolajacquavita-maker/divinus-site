import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quem somos | Divinus",
  description:
    "A Divinus é um movimento, não uma loja: produtos que carregam uma mensagem, reflexões, igrejas, grupos de oração e uma comunidade para ninguém correr sozinho.",
};

const PRINCIPIOS = [
  {
    titulo: "A mensagem descomplicada",
    texto:
      "Deus fala de um jeito simples. Aqui cada versículo vem com uma reflexão curta e uma ação prática, pensados para o momento que você está vivendo, sem linguagem difícil e sem peso.",
  },
  {
    titulo: "Do físico ao digital",
    texto:
      "Na água que você bebe, na roupa que você veste, no esporte, na rotina. Todo produto Divinus tem um QR Code que leva à mensagem daquela peça, nunca à página inicial.",
  },
  {
    titulo: "Ninguém corre sozinho",
    texto:
      "Igrejas e líderes para conhecer perto de você, grupos de oração, desafios e encontros. A fé é vivida junto, e é isso que a comunidade Divinus quer ajudar a acontecer.",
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
          <h1 className="font-display mt-4 text-4xl sm:text-5xl">Um movimento, não uma loja</h1>
          <p className="mt-8 text-lg text-muted-foreground">
            A Divinus nasceu com um propósito: levar sua mensagem espiritual além das fronteiras, alcançando lugares e
            corações inatingidos.
          </p>
          <p className="mt-4 text-muted-foreground">
            O produto é apenas o meio. O verdadeiro produto é a mensagem.
          </p>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <p className="text-xs label-caps text-muted-foreground">O que nos move</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {PRINCIPIOS.map((p, i) => (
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
          <p className="text-xs label-caps text-muted-foreground">O caminho</p>
          <h2 className="font-display mt-2 text-3xl">Produto → mensagem → reflexão → comunidade → transformação</h2>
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
              href="/sentimentos"
              className="border border-accent px-6 py-3 text-xs label-caps text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              O que você está sentindo hoje?
            </Link>
            <Link href="/produtos" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Conhecer os produtos
            </Link>
            <Link href="/igrejas" className="border border-border px-6 py-3 text-xs label-caps hover:border-accent">
              Encontrar uma igreja
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
