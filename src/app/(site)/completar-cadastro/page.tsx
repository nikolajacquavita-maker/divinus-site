import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { completarCadastro, getCurrentMember } from "@/lib/members-data";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { AceiteCampo, CpfTelefoneCampos } from "@/components/cadastro/ContaCampos";
import { BOTAO } from "@/components/cadastro/estilos";

export const metadata: Metadata = {
  title: "Complete seu cadastro | Divinus",
  robots: { index: false },
};

export const revalidate = 0;

async function completar(formData: FormData) {
  "use server";
  const next = sanitizeNextPath(String(formData.get("next") ?? ""));
  const member = await getCurrentMember();
  if (!member) redirect(`/grupo-de-oracao/login?next=${encodeURIComponent(next)}`);

  const voltar = (erro: string): never =>
    redirect(`/completar-cadastro?next=${encodeURIComponent(next)}&error=${encodeURIComponent(erro)}`);
  if (!formData.get("aceite")) voltar("É preciso aceitar a Política de Privacidade.");

  const { error } = await completarCadastro(
    member.id,
    String(formData.get("cpf") ?? ""),
    String(formData.get("telefone") ?? ""),
  );
  if (error) voltar(error);
  redirect(next);
}

export default async function CompletarCadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next: rawNext, error } = await searchParams;
  const next = sanitizeNextPath(rawNext);
  const member = await getCurrentMember();

  if (!member) redirect(`/grupo-de-oracao/login?next=${encodeURIComponent(next)}`);
  if (member.cadastro_completo !== false) redirect(next);

  return (
    <div className="mx-auto max-w-sm px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Cadastro</p>
      <h1 className="font-display mt-2 text-3xl">Falta pouco</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        {member.name}, complete seus dados para continuar.
      </p>
      <form action={completar} className="mt-8 space-y-4">
        <input type="hidden" name="next" value={next} />
        <CpfTelefoneCampos />
        <AceiteCampo />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button type="submit" className={BOTAO}>
          Continuar
        </button>
      </form>
    </div>
  );
}
