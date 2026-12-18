"use server";

import { redirect } from "next/navigation";
import { completarCadastro, getCurrentMember, signupMember } from "@/lib/members-data";
import { submitPrayerGroup } from "@/lib/prayer-groups-data";
import { criarPerfil } from "@/lib/perfis-data";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { lerPerfilCadastro } from "@/lib/cadastro";
import { cpfValido } from "@/lib/cpf";
import { notificarAdmin } from "@/lib/notify";
import { lerFotoJpeg, salvarFotoGrupo } from "@/lib/foto-upload";
import type { EstadoCadastro } from "@/components/cadastro/FormularioCadastro";

export async function cadastrar(_anterior: EstadoCadastro, formData: FormData): Promise<EstadoCadastro> {
  const campo = (nome: string) => String(formData.get(nome) ?? "").trim();
  const perfil = lerPerfilCadastro(campo("perfil")) ?? "seguidor";
  const next = sanitizeNextPath(campo("next"));
  let member = await getCurrentMember();

  // Confere a foto do grupo antes de criar a conta, para não deixar cadastro pela metade.
  const foto = perfil === "grupo" ? await lerFotoJpeg(formData, "foto") : { bytes: null, erro: null };
  if (foto.erro) return { erro: foto.erro };

  if (!member) {
    const cpf = campo("cpf");
    const telefone = campo("telefone");
    if (!cpfValido(cpf)) return { erro: "CPF inválido." };
    if (!campo("aceite")) return { erro: "É preciso aceitar a Política de Privacidade." };

    const { error, memberId } = await signupMember(
      campo("name"),
      campo("email"),
      String(formData.get("password") ?? ""),
      cpf,
      telefone,
    );
    if (error || !memberId) {
      const jaExiste = error?.includes("já está cadastrado");
      return {
        erro: jaExiste
          ? "Esse e-mail ou CPF já tem conta. Use o link Entrar no alto da tela."
          : (error ?? "Não foi possível criar a conta."),
      };
    }

    const aceite = await completarCadastro(memberId, cpf, telefone);
    if (aceite.error) console.error("Falha ao registrar aceite:", aceite.error);
    member = { id: memberId, name: campo("name"), email: campo("email"), status: "approved", grupo_oracao_status: "pending" };
  }

  if (perfil === "seguidor") redirect(next);

  const uf = campo("uf");
  const cidade = campo("cidade");
  let erro: string | null;

  if (perfil === "grupo") {
    let fotoUrl: string | null = null;
    if (foto.bytes) {
      const guardada = await salvarFotoGrupo(foto.bytes);
      if (guardada.erro) return { erro: guardada.erro };
      fotoUrl = guardada.url;
    }
    ({ error: erro } = await submitPrayerGroup(member.id, {
      uf,
      cidade,
      endereco: campo("endereco"),
      horario: campo("horario"),
      descricao: campo("descricao"),
      fotoUrl,
      visibilidade: campo("visibilidade") === "publico" ? "publico" : "privado",
    }));
  } else {
    ({ error: erro } = await criarPerfil(member.id, {
      tipo: perfil,
      nome: campo("nome_perfil"),
      resumo: campo("resumo"),
      uf,
      cidade,
      tradicao: campo("tradicao"),
      cnpj: campo("cnpj"),
      endereco: campo("endereco"),
      horarios: campo("horarios"),
      funcao: campo("funcao"),
      igreja_id: campo("igreja_id"),
      igreja_nome: campo("igreja_nome"),
    }));
  }
  if (erro) return { erro };

  const rotulo = { grupo: "grupo de oração", igreja: "igreja", lider: "pastor/padre/líder" }[perfil];
  await notificarAdmin(`Divinus: novo cadastro de ${rotulo} para aprovar`, [
    `${member.name} enviou um cadastro de ${rotulo} em ${cidade}/${uf}.`,
  ]);
  redirect("/cadastro?enviado=1");
}
