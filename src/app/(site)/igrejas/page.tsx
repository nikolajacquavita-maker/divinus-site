import type { Metadata } from "next";
import Link from "next/link";
import { IgrejasBrazilMap } from "@/components/IgrejasBrazilMap";

export const metadata: Metadata = {
  title: "Encontre uma igreja perto de você | Divinus",
};

export default function IgrejasPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14 text-center sm:py-20">
      <p className="text-xs label-caps text-accent">Encontre uma igreja</p>
      <h1 className="font-display mt-4 text-3xl sm:text-4xl">
        A igreja mais próxima de você
      </h1>
      <p className="mt-6 text-muted-foreground">
        Escolha um estado no mapa e depois um município para ver igrejas
        católicas, evangélicas e espíritas perto de você.
      </p>

      <form action="/buscar" className="mx-auto mt-8 flex max-w-md gap-2">
        <input
          name="q"
          aria-label="Buscar igrejas, pastores e eventos"
          placeholder="Buscar por nome, cidade ou evento"
          maxLength={80}
          className="w-full border border-border bg-transparent px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
        <button type="submit" className="border border-accent bg-accent px-5 text-xs label-caps text-accent-foreground">
          Buscar
        </button>
      </form>
      <p className="mt-3 text-xs text-muted-foreground">
        <Link href="/buscar" className="hover:text-accent">
          Busca avançada, com filtros →
        </Link>
      </p>

      <div className="mx-auto mt-12 w-full max-w-sm">
        <IgrejasBrazilMap />
      </div>
    </div>
  );
}
