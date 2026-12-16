export const PERFIS_CADASTRO = [
  {
    id: "seguidor",
    titulo: "Quero acompanhar",
    descricao: "Ler a Bíblia, participar da comunidade e conhecer igrejas e grupos.",
  },
  {
    id: "grupo",
    titulo: "Tenho um grupo de oração",
    descricao: "Cadastre seu grupo, com endereço e horários.",
  },
  {
    id: "lider",
    titulo: "Sou pastor, padre ou líder",
    descricao: "Tenha seu perfil, ligado à igreja que você representa.",
  },
  {
    id: "igreja",
    titulo: "Quero cadastrar minha igreja",
    descricao: "Apresente a igreja, os cultos ou missas e o endereço.",
  },
] as const;

export type PerfilCadastro = (typeof PERFIS_CADASTRO)[number]["id"];

export function lerPerfilCadastro(valor: unknown): PerfilCadastro | null {
  return PERFIS_CADASTRO.find((p) => p.id === valor)?.id ?? null;
}
