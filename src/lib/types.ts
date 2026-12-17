export type ProductUniverse = "water" | "performance" | "essentials";
export type ProductStatus = "active" | "coming_soon" | "paused" | "cancelled";

export interface Product {
  id: string;
  slug: string;
  universe: ProductUniverse;
  name: string;
  short_description: string;
  full_description: string;
  price: number | null;
  images: string[];
  features: string[];
  lobway_url: string | null;
  status: ProductStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Challenge {
  id: string;
  days: number;
  title: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface HeroMessage {
  id: string;
  text: string;
  slug: string;
  reference: string;
  contexto: string;
  capitulo: string;
  aplicacao: string;
  conexao: string;
  desafio: string;
  versiculo_completo: string | null;
  teologia: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  category: string;
  verse_text: string;
  verse_reference: string;
  reflection: string;
  practical_action: string;
  is_daily: boolean;
  is_active: boolean;
  order_index: number;
  created_at: string;
}

export const UNIVERSES: { value: ProductUniverse; label: string; index: string }[] = [
  { value: "water", label: "Água Divinus", index: "01" },
  { value: "performance", label: "Divinus Performance", index: "02" },
  { value: "essentials", label: "Divinus Essentials", index: "03" },
];

export type FeelingCategory =
  | "ansiedade_medo"
  | "perdas"
  | "relacoes"
  | "proposito_acao"
  | "voce_consigo_mesmo";

export interface Feeling {
  id: string;
  slug: string;
  category: FeelingCategory;
  title: string;
  teaser: string;
  corpo_question: string;
  corpo_text: string;
  corpo_video_url: string | null;
  mente_question: string;
  mente_text: string;
  mente_video_url: string | null;
  espirito_question: string;
  espirito_text: string;
  espirito_video_url: string | null;
  verse_text: string;
  verse_reference: string;
  acao_question: string;
  acao_text: string;
  acao_video_url: string | null;
  acao_cta_label: string;
  biblico_nome: string;
  biblico_referencia: string;
  biblico_versiculo: string;
  biblico_teaser: string;
  biblico_contexto: string;
  biblico_capitulo: string;
  biblico_aplicacao: string;
  biblico_conexao: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export const FEELING_CATEGORIES: { value: FeelingCategory; label: string }[] = [
  { value: "ansiedade_medo", label: "Ansiedade e medo" },
  { value: "perdas", label: "Perdas" },
  { value: "relacoes", label: "Relações" },
  { value: "proposito_acao", label: "Propósito e ação" },
  { value: "voce_consigo_mesmo", label: "Você consigo mesmo" },
];

export const FEELING_STAGES = [
  { value: "corpo", label: "Corpo", index: "01" },
  { value: "mente", label: "Mente", index: "02" },
  { value: "espirito", label: "Espírito", index: "03" },
  { value: "acao", label: "Ação", index: "04" },
] as const;

export type FeelingStage = (typeof FEELING_STAGES)[number]["value"];

export const MESSAGE_CATEGORIES: { value: string; label: string }[] = [
  { value: "ansiedade", label: "Ansiedade" },
  { value: "medo", label: "Medo" },
  { value: "frustracao", label: "Frustração" },
  { value: "falta_de_direcao", label: "Falta de direção" },
  { value: "luto", label: "Luto" },
  { value: "solidao", label: "Solidão" },
  { value: "relacionamentos", label: "Relacionamentos" },
  { value: "proposito", label: "Propósito" },
  { value: "disciplina", label: "Disciplina" },
  { value: "recomeco", label: "Recomeço" },
];

export interface MunicipioPoint {
  c: string;
  n: string;
  s: string;
  d: string;
  x: number;
  y: number;
}

export interface MunicipiosFile {
  w: number;
  h: number;
  m: MunicipioPoint[];
}

export type IgrejaDenominacao = "catolica" | "evangelica" | "espirita";

export const DENOMINACAO_LABEL: Record<IgrejaDenominacao, string> = {
  catolica: "Católica",
  evangelica: "Evangélica",
  espirita: "Espírita",
};

export interface Igreja {
  nome: string;
  denominacao: IgrejaDenominacao;
  endereco: string;
  lat: number;
  lng: number;
  telefone?: string;
  observacao?: string;
}

export type MemberStatus = "pending" | "approved" | "rejected";

export interface Member {
  id: string;
  name: string;
  email: string;
  status: MemberStatus;
  grupo_oracao_status: MemberStatus;
  /** false quando falta CPF ou telefone (ex.: entrou pelo Google). */
  cadastro_completo?: boolean;
}

export type PerfilTipo = "igreja" | "lider";

export interface Perfil {
  id: string;
  member_id: string;
  tipo: PerfilTipo;
  status: MemberStatus;
  nome: string;
  resumo: string;
  uf: string;
  cidade: string;
  tradicao: string | null;
  cnpj: string | null;
  endereco: string | null;
  horarios: string | null;
  funcao: string | null;
  igreja_id: string | null;
  igreja_nome_informado: string | null;
  created_at: string;
}

export interface IgrejaOpcao {
  id: string;
  nome: string;
  cidade: string;
  uf: string;
}

export type PrayerGroupStatus = "pending" | "approved" | "rejected";

export interface PrayerGroup {
  id: string;
  member_id: string;
  uf: string;
  cidade: string;
  endereco: string;
  foto_url: string | null;
  horario: string;
  descricao: string;
  status: PrayerGroupStatus;
  visibilidade: GrupoVisibilidade;
  created_at: string;
}

export type GrupoVisibilidade = "publico" | "privado";

/** Como o grupo chega a quem navega: endereço e foto vêm nulos se não liberado. */
export interface GrupoListado {
  id: string;
  uf: string;
  cidade: string;
  endereco: string | null;
  foto_url: string | null;
  horario: string;
  descricao: string;
  visibilidade: GrupoVisibilidade;
  acesso: "liberado" | "nenhum" | "pending" | "rejected";
}

export type MeuGrupo = Pick<
  PrayerGroup,
  "id" | "uf" | "cidade" | "endereco" | "horario" | "status" | "visibilidade"
>;

export interface PedidoGrupo {
  group_id: string;
  member_id: string;
  nome: string;
  telefone: string | null;
  status: MemberStatus;
}

export type Testamento = "AT" | "NT";

export interface BibleBookIndexEntry {
  id: string;
  name: string;
  order: number;
  testamento: Testamento;
  chapters: number[];
}

export interface BibleBook {
  id: string;
  name: string;
  chapters: string[][];
}

export type ItemPerfilTipo = "ministerio" | "curso" | "evento";

export interface ItemPerfil {
  id: string;
  tipo: ItemPerfilTipo;
  titulo: string;
  descricao: string | null;
  data: string | null;
  horario: string | null;
  local: string | null;
}

interface PerfilComPagina {
  id: string;
  tipo: PerfilTipo;
  nome: string;
  resumo: string;
  uf: string;
  cidade: string;
  tradicao: string | null;
  endereco: string | null;
  horarios: string | null;
  funcao: string | null;
  formacao: string | null;
  foto_url: string | null;
  capa_url: string | null;
  contato_telefone: string | null;
  instagram: string | null;
  site: string | null;
  itens: ItemPerfil[];
}

export interface PerfilPublico extends PerfilComPagina {
  igreja: { id: string; nome: string } | null;
  lideres: { id: string; nome: string; funcao: string | null; foto_url: string | null }[];
}

export interface PerfilEditavel extends PerfilComPagina {
  status: MemberStatus;
  cnpj: string | null;
  igreja_id: string | null;
  igreja_nome_informado: string | null;
  vinculo_status: "pending" | "confirmed" | "rejected";
  pedidos_vinculo: {
    id: string;
    nome: string;
    funcao: string | null;
    vinculo_status: "pending" | "confirmed" | "rejected";
  }[];
}

export type MeuPerfil = Pick<Perfil, "id" | "tipo" | "nome" | "status" | "cidade" | "uf">;

export interface IgrejaCadastrada {
  id: string;
  nome: string;
  cidade: string;
  endereco: string | null;
  tradicao: string | null;
  foto_url: string | null;
  contato_telefone: string | null;
}

export interface Avaliacao {
  id: string;
  nome: string;
  nota: number;
  texto: string;
  resposta: string | null;
  resposta_em: string | null;
  data: string;
}

export interface AvaliacoesPerfil {
  total: number;
  media: number;
  itens: Avaliacao[];
}

export interface MinhaAvaliacao {
  id: string;
  nota: number;
  texto: string;
  status: "pending" | "approved" | "rejected";
}

export interface SeguidoresInfo {
  total: number;
  seguindo: boolean;
}

export type PresencasMap = Record<string, { total: number; eu_vou: boolean }>;

export interface AgendaEvento {
  id: string;
  titulo: string;
  data: string | null;
  horario: string | null;
  local: string | null;
}

export interface MinhaAgenda {
  seguindo: {
    id: string;
    tipo: PerfilTipo;
    nome: string;
    cidade: string;
    uf: string;
    foto_url: string | null;
    proximos: AgendaEvento[];
  }[];
  eventos: (AgendaEvento & { perfil_id: string; perfil_tipo: PerfilTipo; perfil_nome: string })[];
}

export interface ResultadoBusca {
  id: string;
  tipo: PerfilTipo;
  nome: string;
  cidade: string;
  uf: string;
  tradicao: string | null;
  funcao: string | null;
  foto_url: string | null;
  encontrado_em: string | null;
}
