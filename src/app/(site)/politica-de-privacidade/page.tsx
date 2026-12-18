import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade | Divinus",
};

const SECOES = [
  {
    titulo: "Quem somos",
    texto:
      "A Divinus é uma marca que produz conteúdo, produtos físicos e uma experiência digital voltada à reflexão espiritual. Este site é operado pela Divinus, e esta política explica quais dados coletamos de quem cria uma conta ou interage com o site, por que coletamos, como usamos e quais são os seus direitos sobre eles.",
  },
  {
    titulo: "Quais dados coletamos",
    texto:
      "Ao criar uma conta (por e-mail e senha, ou entrando com sua conta Google), coletamos nome, e-mail, CPF e telefone. Se você entra com o Google, recebemos apenas o nome, e-mail e um identificador da sua conta Google — nunca sua senha do Google. Ao cadastrar um grupo de oração, uma igreja ou um perfil de pastor, padre ou líder, coletamos o que você informar: nome do perfil, função, tradição religiosa, CNPJ, cidade, endereço, horários, descrição e, se enviada, a foto da fachada. Ao usar a Bíblia, registramos quais versículos você marcou como lidos. Informações ligadas à sua fé são dados sensíveis pela LGPD e só são tratadas com o seu consentimento.",
  },
  {
    titulo: "Por que coletamos cada dado",
    texto:
      "Nome, e-mail, CPF e telefone servem para identificar sua conta, coibir cadastros falsos e permitir contato. CPF e telefone da sua conta nunca são mostrados a outras pessoas. Os dados de igrejas e perfis de líderes, incluindo fotos, eventos, ministérios, cursos e o contato que o responsável decidir informar, são publicados no site depois de aprovados e podem ser vistos por qualquer visitante. Quem cadastra um grupo de oração escolhe se o endereço e a foto são mostrados a qualquer pessoa cadastrada ou só a quem ele aprovar. Ao pedir acesso a um grupo privado, seu nome e telefone são mostrados ao responsável por ele. O progresso de leitura da Bíblia é usado só para mostrar a sua própria porcentagem lida. Quando você segue um perfil ou confirma presença em um evento, isso fica visível só para você; os perfis veem apenas o número total de seguidores e de confirmações, nunca os nomes.",
  },
  {
    titulo: "Aprovação manual",
    texto:
      "A conta é criada na hora. A publicação de grupos, igrejas e perfis de líderes passa por revisão manual, para proteger a comunidade contra cadastros falsos ou conteúdo impróprio. O mesmo vale para as avaliações de igrejas e líderes: o texto e a nota ficam públicos depois de aprovados, junto com o seu primeiro nome e a inicial do sobrenome, e você pode apagar a sua avaliação quando quiser.",
  },
  {
    titulo: "Como protegemos seus dados",
    texto:
      "Senhas nunca são armazenadas em texto puro — usamos um algoritmo de hash (bcrypt) que torna a senha original irrecuperável, mesmo por nós. As tabelas que guardam seus dados de cadastro, grupos de oração e progresso de leitura não têm acesso público direto: toda leitura e escrita passa por funções específicas que verificam permissão antes de agir. Sua sessão de login é controlada por um cookie assinado digitalmente, que só o navegador que fez login consegue usar.",
  },
  {
    titulo: "Com quem compartilhamos dados",
    texto:
      "Não vendemos nem alugamos seus dados a terceiros. Usamos o Supabase (infraestrutura de banco de dados) para armazenar as informações, o Google como opção de login e um serviço de e-mail para avisar a equipe sobre pedidos de aprovação — cada um desses serviços tem suas próprias políticas de privacidade. Endereços e fotos de grupos de oração só ficam visíveis para pessoas cadastradas, conforme a escolha de quem organiza o grupo, nunca abertos na internet.",
  },
  {
    titulo: "Cookies",
    texto:
      "Usamos apenas um cookie essencial, necessário para manter você logado entre uma página e outra. Não usamos cookies de rastreamento publicitário ou de terceiros para monitorar sua navegação em outros sites.",
  },
  {
    titulo: "Seus direitos (LGPD)",
    texto:
      "Segundo a Lei Geral de Proteção de Dados (LGPD), você pode solicitar a qualquer momento: acesso aos dados que temos sobre você, correção de dados incorretos, exclusão da sua conta e dos dados associados, ou uma cópia dos seus dados em formato legível. A exclusão você faz sozinho, na hora, em Minha conta → Excluir minha conta (o link fica no rodapé do site). Para os demais direitos, entre em contato pelo e-mail abaixo.",
  },
  {
    titulo: "Por quanto tempo guardamos seus dados",
    texto:
      "Mantemos seus dados enquanto sua conta estiver ativa. Ao excluir a conta em Minha conta, apagamos na hora e sem volta seus dados pessoais e o conteúdo associado: grupos de oração, igrejas e perfis de líder (com as fotos), avaliações escritas e recebidas, quem você segue, presenças confirmadas e progresso de leitura da Bíblia. Cópias de segurança do nosso provedor de banco de dados podem levar alguns dias para ser renovadas, e a lei pode exigir a guarda de algum registro por período determinado.",
  },
  {
    titulo: "Crianças e adolescentes",
    texto:
      "O cadastro na Divinus é destinado a maiores de 18 anos, e não coletamos de propósito dados de crianças e adolescentes. Se você é responsável por um menor e acredita que ele criou uma conta, escreva para o e-mail de contato abaixo e a conta será excluída.",
  },
  {
    titulo: "Contato",
    texto:
      "Dúvidas sobre esta política ou pedidos relacionados aos seus dados podem ser enviados para nikolaj.acquavita@gmail.com. Esta política pode ser atualizada eventualmente — a data da última atualização aparece abaixo.",
  },
];

export default function PoliticaDePrivacidadePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-14 sm:py-20">
      <p className="text-xs label-caps text-accent">Divinus</p>
      <h1 className="font-display mt-2 text-3xl sm:text-4xl">Política de Privacidade</h1>
      <p className="mt-6 text-muted-foreground">
        Esta página explica, em linguagem direta, quais dados o site da
        Divinus coleta, por que coleta e como você pode controlá-los.
      </p>

      <div className="mt-4">
        {SECOES.map((s, i) => (
          <div
            key={s.titulo}
            className="grid gap-3 border-t border-border py-10 sm:grid-cols-[130px_1fr] sm:gap-8"
          >
            <div>
              <p className="text-xs label-caps text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
              <p className="font-display mt-1 text-lg">{s.titulo}</p>
            </div>
            <p className="text-muted-foreground">{s.texto}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
        Última atualização: 18 de dezembro de 2026.
      </p>
    </div>
  );
}
