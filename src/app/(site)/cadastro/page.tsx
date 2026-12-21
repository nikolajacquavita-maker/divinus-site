import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentMember } from "@/lib/members-data";
import { listarIgrejasAprovadas } from "@/lib/perfis-data";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { lerPerfilCadastro, PERFIS_CADASTRO } from "@/lib/cadastro";
import { AceiteCampo, ContaCampos } from "@/components/cadastro/ContaCampos";
import { IgrejaCampos, LiderCampos } from "@/components/cadastro/PerfilCampos";
import { GrupoCampos } from "@/components/cadastro/GrupoCampos";
import { FormularioCadastro } from "@/components/cadastro/FormularioCadastro";
import { cadastrar } from "./actions";

export const metadata: Metadata = {
  title: "Cadastro | Divinus",
};

export const revalidate = 0;

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ perfil?: string; next?: string; enviado?: string }>;
}) {
  const { perfil: rawPerfil, next: rawNext, enviado } = await searchParams;
  const next = sanitizeNextPath(rawNext);
  const perfil = lerPerfilCadastro(rawPerfil);
  const nextParam = encodeURIComponent(next);

  if (enviado) {
    return (
      <div className="mx-auto max-w-md px-6 py-14 text-center sm:py-20">
        <p className="text-xs label-caps text-accent">Cadastro</p>
        <h1 className="font-display mt-4 text-3xl">Pedido enviado</h1>
        <p className="mt-6 text-sm text-muted-foreground">
          Sua conta já está ativa. O que você cadastrou passa por aprovação antes de ser publicado.
        </p>
        <Link
          href="/meus-perfis"
          className="mt-8 block border border-accent bg-accent px-6 py-3 text-xs label-caps text-accent-foreground"
        >
          Montar meu perfil
        </Link>
        <Link href="/" className="mt-3 inline-block border border-border px-6 py-3 text-xs label-caps hover:border-accent">
          Voltar ao início
        </Link>
      </div>
    );
  }

  const member = await getCurrentMember();
  const destino = perfil ? `/cadastro?perfil=${perfil}&next=${nextParam}` : `/cadastro?next=${nextParam}`;

  if (member?.cadastro_completo === false) {
    redirect(`/completar-cadastro?next=${encodeURIComponent(destino)}`);
  }

  if (!perfil) {
    return (
      <div className="mx-auto max-w-xl px-6 py-14 sm:py-20">
        <p className="text-xs label-caps text-accent">Cadastro</p>
        <h1 className="font-display mt-2 text-3xl">Como você quer participar?</h1>
        <div className="mt-8 space-y-3">
          {PERFIS_CADASTRO.map((p) => (
            <Link
              key={p.id}
              href={`/cadastro?perfil=${p.id}&next=${nextParam}`}
              className="block border border-border p-5 transition-colors hover:border-accent"
            >
              <p className="font-display text-xl">{p.titulo}</p>
              <p className="mt-1 text-sm text-muted-foreground">{p.descricao}</p>
            </Link>
          ))}
        </div>
        {!member && (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Já tem conta?{" "}
            <Link href={`/grupo-de-oracao/login?next=${nextParam}`} rel="nofollow" className="text-accent hover:underline">
              Entrar
            </Link>
          </p>
        )}
      </div>
    );
  }

  if (member && perfil === "seguidor") {
    redirect(next);
  }

  const escolhido = PERFIS_CADASTRO.find((p) => p.id === perfil)!;
  const igrejas = perfil === "lider" ? await listarIgrejasAprovadas() : [];
  // Depois do Google, volta para cá (quem só acompanha volta para onde estava).
  const nextGoogle = perfil === "seguidor" ? next : destino;

  return (
    <div className="mx-auto max-w-md px-6 py-14 sm:py-20">
      <Link href={`/cadastro?next=${nextParam}`} className="text-xs label-caps text-muted-foreground hover:text-accent">
        ← Trocar tipo de cadastro
      </Link>
      <h1 className="font-display mt-6 text-3xl">{escolhido.titulo}</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        {perfil === "seguidor"
          ? "Seu acesso é liberado na hora."
          : "Sua conta é criada na hora. O que você cadastrar passa por aprovação antes de ser publicado."}
      </p>

      {!member && (
        <>
          <p className="mt-4 text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link
              href={`/grupo-de-oracao/login?next=${encodeURIComponent(nextGoogle)}`} rel="nofollow"
              className="text-accent underline"
            >
              Entrar
            </Link>
          </p>
          <a
            href={`/api/auth/google/login?next=${encodeURIComponent(nextGoogle)}`} rel="nofollow"
            className="mt-8 flex w-full items-center justify-center border border-border py-3 text-xs label-caps transition-colors hover:border-accent"
          >
            Cadastrar com Google
          </a>
          <div className="mt-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">ou</span>
            <div className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <FormularioCadastro
        action={cadastrar}
        botao={perfil === "seguidor" ? "Cadastrar" : "Enviar pra aprovação"}
      >
        <input type="hidden" name="perfil" value={perfil} />
        <input type="hidden" name="next" value={next} />

        {!member && <ContaCampos />}

        {perfil !== "seguidor" && (
          <>
            {!member && (
              <p className="border-t border-border pt-5 text-xs label-caps text-accent">
                {perfil === "grupo" ? "Seu grupo" : perfil === "igreja" ? "Sua igreja" : "Seu perfil"}
              </p>
            )}
            {perfil === "grupo" && <GrupoCampos />}
            {perfil === "igreja" && <IgrejaCampos />}
            {perfil === "lider" && <LiderCampos igrejas={igrejas} />}
          </>
        )}

        {!member && <AceiteCampo />}
      </FormularioCadastro>
    </div>
  );
}
