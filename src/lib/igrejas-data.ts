import type { Igreja } from "./types";
import { slugCidade } from "./slug";

/**
 * Dados reais levantados via pesquisa (site da Diocese de Araçatuba, diretórios
 * locais e geocodificação OpenStreetMap/Nominatim). Cidade-piloto do mapa de
 * igrejas — outras cidades ainda não têm dados cadastrados.
 */
export const IGREJAS_POR_CIDADE: Record<string, Igreja[]> = {
  "sp/aracatuba": [
    {
      nome: "Catedral Diocesana Nossa Senhora Aparecida",
      denominacao: "catolica",
      endereco: "Praça Rui Barbosa, s/n — Centro, Araçatuba/SP, 16011-175",
      lat: -21.207057,
      lng: -50.438478,
      telefone: "(18) 3623-5245",
    },
    {
      nome: "Paróquia São Paulo Apóstolo",
      denominacao: "catolica",
      endereco: "Rua Francisco Cardassi, 319 — Planalto, Araçatuba/SP, 16072-390",
      lat: -21.200614,
      lng: -50.459739,
    },
    {
      nome: "Paróquia Santo Antônio de Pádua",
      denominacao: "catolica",
      endereco: "Rua Liberdade, 142 — Vila Bandeirantes, Araçatuba/SP, 16015-490",
      lat: -21.217133,
      lng: -50.440492,
      telefone: "(18) 3623-2435",
    },
    {
      nome: "Santuário São João Batista e São Judas Tadeu",
      denominacao: "catolica",
      endereco: "Praça São João, s/n — São João, Araçatuba/SP, 16010-970",
      lat: -21.210403,
      lng: -50.451633,
      telefone: "(18) 3623-7386",
    },
    {
      nome: "Paróquia Imaculado Coração de Maria",
      denominacao: "catolica",
      endereco: "Rua Saldanha Marinho, 1590 — São Joaquim, Araçatuba/SP, 16050-390",
      lat: -21.193651,
      lng: -50.450622,
      telefone: "(18) 3623-4929",
    },
    {
      nome: "Paróquia São Francisco e Santa Clara",
      denominacao: "catolica",
      endereco: "Rua Maria Gadioli Fardin, 390 — Cj. Hab. João Batista Botelho, Araçatuba/SP, 16012-190",
      lat: -21.209507,
      lng: -50.409426,
      telefone: "(18) 3301-9523",
    },
    {
      nome: "Paróquia São Sebastião",
      denominacao: "catolica",
      endereco: "Rua São Sebastião, 220 — Araçatuba/SP, 16075-080",
      lat: -21.1838,
      lng: -50.460231,
      telefone: "(18) 3622-2334",
    },
    {
      nome: "Paróquia Nossa Senhora de Fátima",
      denominacao: "catolica",
      endereco: "Rua Antônio Floriano Petia, 263 — Jussara, Araçatuba/SP, 16021-240",
      lat: -21.227449,
      lng: -50.455441,
      telefone: "(18) 3631-0397",
    },
    {
      nome: "Paróquia Sant'Ana",
      denominacao: "catolica",
      endereco: "Rua Tenente Alcides Theodoro dos Santos, s/n — Aviação, Araçatuba/SP, 16055-557",
      lat: -21.184576,
      lng: -50.427008,
    },
    {
      nome: "Paróquia Divino Espírito Santo",
      denominacao: "catolica",
      endereco: "Rua Araçatuba, 488 — Jardim Alvorada, Araçatuba/SP, 16016-010",
      lat: -21.228647,
      lng: -50.422896,
      telefone: "(18) 3622-3759",
    },
    {
      nome: "Paróquia Bom Jesus da Lapa",
      denominacao: "catolica",
      endereco: "Rua Mato Grosso, 416 — Vila Mendonça, Araçatuba/SP, 16015-140",
      lat: -21.203993,
      lng: -50.431054,
      telefone: "(18) 3623-6779",
    },
    {
      nome: "Igreja Evangélica Assembleia de Deus",
      denominacao: "evangelica",
      endereco: "Rua Porangaba, 119 — Vila Industrial, Araçatuba/SP, 16072-165",
      lat: -21.207356,
      lng: -50.450625,
    },
    {
      nome: "Quinta Igreja Batista de Araçatuba",
      denominacao: "evangelica",
      endereco: "Rua Bastos Cordeiro, 421 — Santana, Araçatuba/SP",
      lat: -21.197331,
      lng: -50.444993,
    },
    {
      nome: "Igreja Presbiteriana de Araçatuba",
      denominacao: "evangelica",
      endereco: "Rua Amador Bueno, 35 — Araçatuba/SP, 16072-335",
      lat: -21.203075,
      lng: -50.463173,
    },
    {
      nome: "Igreja Adventista do Sétimo Dia — Central Araçatuba",
      denominacao: "evangelica",
      endereco: "Rua Júlio Monteagudo Pinheiro, 296 — Araçatuba/SP, 16072-530",
      lat: -21.201582,
      lng: -50.466506,
    },
    {
      nome: "Igreja Universal do Reino de Deus",
      denominacao: "evangelica",
      endereco: "Rua Quinze de Novembro, 512 — Centro, Araçatuba/SP, 16010-030",
      lat: -21.204001,
      lng: -50.43828,
    },
    {
      nome: "Igreja do Evangelho Quadrangular",
      denominacao: "evangelica",
      endereco: "Rua João Batista Botelho, 273 — Araçatuba/SP, 16013-230",
      lat: -21.214864,
      lng: -50.417412,
    },
    {
      nome: "Congregação Cristã no Brasil",
      denominacao: "evangelica",
      endereco: "Rua Domingos Jorge Velho, 135 — Vila São Paulo, Araçatuba/SP, 16015-400",
      lat: -21.217665,
      lng: -50.435855,
    },
    {
      nome: "Primeira Igreja Batista de Araçatuba",
      denominacao: "evangelica",
      endereco: "Rua Floriano Peixoto, 53 — Centro, Araçatuba/SP, 16010-220",
      lat: -21.205455,
      lng: -50.431167,
    },
    {
      nome: "Igreja Metodista Central em Araçatuba",
      denominacao: "evangelica",
      endereco: "Rua General Osório, 229 — Centro, Araçatuba/SP, 16010-290",
      lat: -21.208071,
      lng: -50.442433,
      telefone: "(18) 3623-0266",
    },
    {
      nome: "Igreja Metodista Jardim Brasília",
      denominacao: "evangelica",
      endereco: "Rua Uruguai, 1190 — Jardim Brasília, Araçatuba/SP, 16025-605",
      lat: -21.223447,
      lng: -50.454052,
    },
    {
      nome: "Igreja Pentecostal Deus É Amor",
      denominacao: "evangelica",
      endereco: "Rua José Madrid de Martins, 542 — São Rafael, Araçatuba/SP, 16058-187",
      lat: -21.169857,
      lng: -50.456165,
    },
    {
      nome: "Igreja Mundial do Poder de Deus",
      denominacao: "evangelica",
      endereco: "Rua Carlos Gomes, 52 — Centro, Araçatuba/SP, 16010-310",
      lat: -21.209403,
      lng: -50.441766,
    },
    {
      nome: "Assembleia de Deus — Ministério no Ipiranga",
      denominacao: "evangelica",
      endereco: "Rua Farmacêutico Antônio de Souza Lima, 381 — Alvorada, Araçatuba/SP, 16016-070",
      lat: -21.231324,
      lng: -50.42536,
    },
    {
      nome: "Assembleia de Deus — Ministério Jerusalém",
      denominacao: "evangelica",
      endereco: "Rua Ouro Preto, 225 — Jussara, Araçatuba/SP, 16021-360",
      lat: -21.229595,
      lng: -50.453408,
    },
    {
      nome: "Assembleia de Deus — Ministério Raiz de Davi",
      denominacao: "evangelica",
      endereco: "Rua José Falcon, 98 — São José, Araçatuba/SP, 16070-127",
      lat: -21.195108,
      lng: -50.479201,
    },
    {
      nome: "Igreja Amor e Cuidado — Campus Bela Vista",
      denominacao: "evangelica",
      endereco: "Rod. Nametala Rezek, km 2 — em frente ao Residencial Villa Toscana, Araçatuba/SP",
      lat: -21.242634,
      lng: -50.453,
      telefone: "(18) 3624-3728",
    },
    {
      nome: "Igreja Cristã Maranata — ICM Novo Paraíso",
      denominacao: "evangelica",
      endereco: "Rua Santo Antônio Maria Claret, 416 — Novo Paraíso, Araçatuba/SP",
      lat: -21.196293,
      lng: -50.449133,
    },
    {
      nome: "Igreja do Nazareno",
      denominacao: "evangelica",
      endereco: "Rua Baguaçu, 2060 — Alvorada, Araçatuba/SP, 16016-000",
      lat: -21.228378,
      lng: -50.421329,
    },
    {
      nome: "Igreja Vida Nova",
      denominacao: "evangelica",
      endereco: "Rua Gonçalves Ledo, 653 — São Joaquim, Araçatuba/SP, 16050-300",
      lat: -21.202863,
      lng: -50.441379,
    },
    {
      nome: "Centro Espírita Caminho de Jesus",
      denominacao: "espirita",
      endereco: "Rua Marquês de Abrantes, 826 — Boa Vista, Araçatuba/SP, 16071-020",
      lat: -21.204048,
      lng: -50.465844,
      telefone: "(18) 3623-4708",
    },
    {
      nome: "Centro Espírita Dr. Bezerra de Menezes",
      denominacao: "espirita",
      endereco: "Rua Conselheiro Oscar Rodrigues Alves, 152 — Centro, Araçatuba/SP, 16010-330",
      lat: -21.207404,
      lng: -50.427437,
    },
    {
      nome: "Centro Espírita Discípulos de Jesus",
      denominacao: "espirita",
      endereco: "Avenida Prestes Maia — Boa Vista, Araçatuba/SP, 16045-100",
      lat: -21.189034,
      lng: -50.454885,
      telefone: "(18) 3622-8336",
    },
    {
      nome: "Centro Espírita Casa da Caridade",
      denominacao: "espirita",
      endereco: "Rua Péricles Pimentel Salgado, 1010 — Vila Mendonça, Araçatuba/SP, 16013-230",
      lat: -21.214927,
      lng: -50.41777,
      telefone: "(18) 3608-8286",
    },
    {
      nome: "Grupo Espírita Fraternidade",
      denominacao: "espirita",
      endereco: "Rua Rintaro Takahashi, 81 — Araçatuba/SP, 16010-620",
      lat: -21.210394,
      lng: -50.446378,
      telefone: "(18) 3621-0081",
    },
    {
      nome: "Comunidade Espírita Mesa Branca de Araçatuba",
      denominacao: "espirita",
      endereco: "Rua José Blaya Mendes — Esplanada, Araçatuba/SP, 16021-105",
      lat: -21.226149,
      lng: -50.455821,
    },
    {
      nome: "Núcleo de Estudos e Assistência Espírita Benedita Fernandes",
      denominacao: "espirita",
      endereco: "Rua Benedita Fernandes, 445 — Araçatuba/SP, 16050-480",
      lat: -21.195897,
      lng: -50.43624,
      telefone: "(18) 3624-8929",
    },
  ],
};

export function getIgrejasByCidade(uf: string, municipioSlug: string): Igreja[] | null {
  return IGREJAS_POR_CIDADE[`${uf}/${municipioSlug}`] ?? null;
}

export interface IgrejaDoMapa extends Igreja {
  uf: string;
  cidade: string;
  /** Endereço da página da cidade, ex.: /igrejas/sp/aracatuba */
  href: string;
}

function semAcento(t: string) {
  return t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Busca nas igrejas levantadas para o mapa (as que ainda não foram cadastradas
 * por líderes). Ignora acento e maiúsculas; cada palavra da busca precisa
 * aparecer no nome, no endereço ou na cidade.
 */
export function buscarIgrejasDoMapa(q: string, uf: string, tradicao: string, tipo: string): IgrejaDoMapa[] {
  if (tipo === "lider" || tradicao === "outra") return [];
  const palavras = semAcento(q).split(/\s+/).filter(Boolean);
  const achadas: IgrejaDoMapa[] = [];
  for (const [chave, lista] of Object.entries(IGREJAS_POR_CIDADE)) {
    const [ufDaCidade, slug] = chave.split("/");
    if (uf && ufDaCidade.toUpperCase() !== uf) continue;
    for (const igreja of lista) {
      if (tradicao && igreja.denominacao !== tradicao) continue;
      const cidade = igreja.endereco.match(/([^,—\/]+)\/[A-Z]{2}/)?.[1]?.trim() ?? slug;
      const texto = semAcento(`${igreja.nome} ${igreja.endereco} ${cidade}`);
      if (!palavras.every((w) => texto.includes(w))) continue;
      achadas.push({ ...igreja, uf: ufDaCidade.toUpperCase(), cidade, href: `/igrejas/${ufDaCidade}/${slugCidade(slug)}` });
    }
  }
  return achadas;
}
