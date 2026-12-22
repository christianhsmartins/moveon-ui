// Modelos de tela: cada página mostra a tela funcionando, o código dela, quando usar, as partes e os estados.
import type { ComponentType } from 'react';
import { AppHeader, CardList, HeaderContent, Icon, Metric, NavItem, PageLayout, Section, SectionGroup, Toaster, UserMenu } from '../../../src/react';
import modelsJson from '../data/models.json';
import { href } from '../lib/router';
import { CodeBlock } from '../ui';
import { componentPage, section, tableSection, type Page, type SectionSpec } from './model';
import Agenda from './telas/agenda';
import agendaCode from './telas/agenda.tsx?raw';
import Assistente from './telas/assistente';
import assistenteCode from './telas/assistente.tsx?raw';
import Atendimento from './telas/atendimento';
import atendimentoCode from './telas/atendimento.tsx?raw';
import Calendario from './telas/calendario';
import calendarioCode from './telas/calendario.tsx?raw';
import CentralDeAjuda from './telas/central-de-ajuda';
import centralDeAjudaCode from './telas/central-de-ajuda.tsx?raw';
import Configuracoes from './telas/configuracoes';
import configuracoesCode from './telas/configuracoes.tsx?raw';
import Detalhe from './telas/detalhe';
import detalheCode from './telas/detalhe.tsx?raw';
import Erro from './telas/erro';
import erroCode from './telas/erro.tsx?raw';
import Formulario from './telas/formulario';
import formularioCode from './telas/formulario.tsx?raw';
import Listagem from './telas/listagem';
import listagemCode from './telas/listagem.tsx?raw';
import ListagemPainel from './telas/listagem-painel';
import listagemPainelCode from './telas/listagem-painel.tsx?raw';
import Login from './telas/login';
import loginCode from './telas/login.tsx?raw';
import Painel from './telas/painel';
import painelCode from './telas/painel.tsx?raw';
import PrimeiroUso from './telas/primeiro-uso';
import primeiroUsoCode from './telas/primeiro-uso.tsx?raw';
import Quadro from './telas/quadro';
import quadroCode from './telas/quadro.tsx?raw';
import Vitrine from './telas/vitrine';
import vitrineCode from './telas/vitrine.tsx?raw';

interface ModelRules {
  when: string[];
  avoid: string[];
  states: string[];
}
const MODELS = modelsJson as Record<string, ModelRules>;

interface ModelSpec {
  slug: string;
  title: string;
  description: string;
  Screen: ComponentType;
  code: string;
  /** [parte, como montar] */
  parts: [string, string][];
  /** [caminho, nome, para que serve na tela] */
  related: [string, string, string][];
}

// O código mostrado é o arquivo da tela, com o caminho do pacote no lugar do caminho do repositório.
const clean = (code: string) => code.replace(/'(\.\.\/)+src\/react'/g, "'@moveon/ui'").trim();
const pair = (text: string): [string, string] => {
  const at = text.indexOf(': ');
  return at > 0 && at < 60 ? [text.slice(0, at), text.slice(at + 2)] : ['', text];
};

function modelPage({ slug, title, description, Screen, code, parts, related }: ModelSpec): Page {
  const rules = MODELS[slug];
  const sections: SectionSpec[] = [
    section(
      'Tela',
      'A tela funcionando, com dados de exemplo. Ela fica dentro da área de conteúdo da estrutura de página.',
      <div className="docs-screen">
        <div className="mo-page__content">
          <Screen />
        </div>
        {/* No app, o Toaster fica uma vez só, na raiz. */}
        <Toaster />
      </div>,
    ),
    section('Código', 'O arquivo desta tela. Troque os dados de exemplo pelas chamadas da sua API.', <CodeBlock samples={[{ label: 'React', code: clean(code) }]} />),
  ];
  const usage = [...(rules?.when ?? []).map((text) => ['Use quando', text]), ...(rules?.avoid ?? []).map((text) => ['Escolha outro', text])];
  if (usage.length) sections.push(tableSection('Quando usar', 'Quando este modelo resolve e quando outro resolve melhor.', ['Situação', 'Recomendação'], usage));
  sections.push(tableSection('Partes', 'As partes da tela e como montar cada uma.', ['Parte', 'Como montar'], parts));
  if (rules?.states.length) sections.push(tableSection('Estados', 'Como a tela aparece em cada resposta da API.', ['Estado', 'Como aparece'], rules.states.map(pair)));
  sections.push(
    tableSection(
      'Componentes usados',
      'A página de cada componente tem as propriedades, as regras de uso e a acessibilidade.',
      ['Componente', 'Papel na tela'],
      related.map(([path, name, role]) => [
        <a className="mo-link" href={href(path)}>
          {name}
        </a>,
        role,
      ]),
    ),
  );
  return { slug, title, description, icon: 'layout', meta: 'Modelo de tela', keywords: `modelo tela template ${related.map(([, name]) => name).join(' ')}`, sections };
}

const header: [string, string] = ['Topo do conteúdo', 'HeaderContent com o caminho, o h1 e a descrição. As ações da página ficam em `actions`.'];

export const modelos: Page[] = [
  componentPage({
    slug: 'page-structure',
    title: 'Estrutura de página',
    description: 'O esqueleto de toda tela do app: navegação à esquerda e a coluna principal com a barra superior, o topo do conteúdo e o conteúdo.',
    icon: 'layout',
    blocks: ['mo-page', 'mo-stack', 'mo-cluster'],
    components: ['PageLayout'],
    examples: [
      {
        title: 'Exemplo',
        description: 'A navegação e a barra superior são as mesmas em todas as telas. O que muda é o que vai dentro da área de conteúdo.',
        layout: 'block',
        preview: (
          <div className="docs-screen docs-screen--page">
            <PageLayout
              mainId="conteudo-exemplo"
              nav={
                <nav className="mo-navbar" aria-label="Exemplo de navegação" style={{ height: '100%' }}>
                  <ul className="mo-navbar__items">
                    <li>
                      <NavItem href="#" icon={<Icon name="home" />} current onClick={(event) => event.preventDefault()}>
                        Início
                      </NavItem>
                    </li>
                    <li>
                      <NavItem href="#" icon={<Icon name="users" />} onClick={(event) => event.preventDefault()}>
                        Turmas
                      </NavItem>
                    </li>
                    <li>
                      <NavItem href="#" icon={<Icon name="calendar" />} onClick={(event) => event.preventDefault()}>
                        Agenda
                      </NavItem>
                    </li>
                  </ul>
                </nav>
              }
              header={<AppHeader skipTo="conteudo-exemplo" style={{ position: 'static' }} start={<strong>Guia de bordo</strong>} end={<UserMenu name="Ana Lima" detail="Coordenadora" compact groups={[[{ id: 'conta', label: 'Minha conta', icon: 'user' }]]} onSignOut={() => undefined} />} />}
              headerContent={<HeaderContent heading="Início" description="Como as jornadas andaram no período." />}
            >
              <CardList min="12rem">
                <li className="mo-card mo-card--subtle">
                  <Metric label="Turmas ativas" value={12} />
                </li>
                <li className="mo-card mo-card--subtle">
                  <Metric label="Presença média" value={87} unit="%" />
                </li>
              </CardList>
              <Section title="Próximos encontros">
                <p className="mo-text-secondary">O conteúdo da tela entra aqui, em seções.</p>
              </Section>
            </PageLayout>
          </div>
        ),
        code: `<PageLayout
  nav={<nav className="mo-navbar" aria-label="Principal">…</nav>}
  header={<AppHeader skipTo="conteudo" start={<Logo />} end={<UserMenu name="Ana Lima" />} />}
  headerContent={<HeaderContent heading="Início" description="Como as jornadas andaram no período." />}
>
  <CardList>…</CardList>
  <Section title="Próximos encontros">…</Section>
</PageLayout>`,
      },
    ],
    related: [['navegacao/navbar', 'Navbar', 'A navegação lateral.'], ['navegacao/header', 'Header', 'A barra superior global.'], ['navegacao/header-content', 'Header content', 'O topo do conteúdo de cada tela.'], ['conteudo/section', 'Section', 'Cada bloco do conteúdo.']],
  }),
  componentPage({
    slug: 'section-group',
    title: 'Section group',
    description: 'Põe duas ou mais seções lado a lado, com a mesma altura, e empilha no tablet e no celular.',
    icon: 'layout',
    blocks: ['mo-section-group'],
    components: ['SectionGroup'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <SectionGroup>
            <Section title="Andamento">
              <p className="mo-text-secondary">Partes iguais quando não há proporção.</p>
            </Section>
            <Section title="Avisos">
              <p className="mo-text-secondary">As duas seções ficam com a mesma altura.</p>
            </Section>
          </SectionGroup>
        ),
      },
      {
        title: 'Com proporção',
        description: 'O conteúdo principal ganha mais espaço e o apoio fica ao lado.',
        layout: 'block',
        preview: (
          <SectionGroup columns="2fr 1fr">
            <Section title="Conteúdo principal">
              <p className="mo-text-secondary">Dois terços da largura.</p>
            </Section>
            <Section title="Apoio" variant="subtle">
              <p className="mo-text-secondary">Um terço.</p>
            </Section>
          </SectionGroup>
        ),
      },
    ],
    related: [['conteudo/section', 'Section', 'O bloco que vai dentro do grupo.'], ['modelos/card-list', 'Card list', 'Vários cards do mesmo tipo, em grade.']],
  }),
  componentPage({
    slug: 'card-list',
    title: 'Card list',
    description: 'Grade responsiva de cards: uma lista em que cada item recebe um card, com quantas colunas couberem.',
    icon: 'layout',
    blocks: ['mo-card-list'],
    components: ['CardList'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <CardList min="12rem">
            <li className="mo-card mo-card--subtle">
              <Metric label="Jornadas concluídas" value={128} />
            </li>
            <li className="mo-card mo-card--subtle">
              <Metric label="Presença média" value={87} unit="%" />
            </li>
            <li className="mo-card mo-card--subtle">
              <Metric label="Turmas ativas" value={12} />
            </li>
          </CardList>
        ),
      },
    ],
    related: [['modelos/section-group', 'Section group', 'Seções diferentes lado a lado.'], ['conteudo/card', 'Card', 'O card de cada item.']],
  }),
  modelPage({
    slug: 'listagem',
    title: 'Modelo: listagem',
    description: 'Lista de itens do mesmo tipo, com busca, filtros, ordenação, ações por linha e paginação.',
    Screen: Listagem,
    code: listagemCode,
    parts: [
      header,
      ['Barra da tabela', 'TableToolbar no `toolbar` da tabela: busca com pausa na digitação, filtros e a contagem do que foi encontrado.'],
      ['Tabela', 'DataTable com as colunas tipadas, `sort` controlado e `rowActions`. `state` troca as linhas por carregando, vazio, nada encontrado ou erro.'],
      ['Paginação', 'Pagination no `footer` da tabela. Busca, filtro e ordenação voltam para a página 1.'],
    ],
    related: [['conteudo/data-table', 'Data table', 'A tabela com estados, ordenação e ações.'], ['navegacao/pagination-react', 'Pagination', 'Troca de página.'], ['navegacao/header-content', 'Header content', 'Título e ação de criar.'], ['formularios/filter-bar', 'Filter bar', 'A busca e os filtros.']],
  }),
  modelPage({
    slug: 'detalhe',
    title: 'Modelo: detalhe',
    description: 'Página de um registro: situação, detalhes e ações no topo e um assunto por aba.',
    Screen: Detalhe,
    code: detalheCode,
    parts: [
      ['Topo do conteúdo', 'HeaderContent com o caminho, o nome do registro no h1, a situação em `tags`, os pares de `details` e as ações. As abas entram em `tabs`.'],
      ['Ações', 'A ação mais usada vira botão; as demais vão para o ActionMenu, com a destrutiva por último.'],
      ['Abas', 'Tabs em volta da tela: o TabList fica no topo e cada TabPanel traz um assunto.'],
      ['Visão geral', 'SectionGroup com o gráfico em ChartCard e, ao lado, medidores e DescriptionList.'],
      ['Histórico', 'Timeline com o que aconteceu, do mais antigo para o mais novo.'],
    ],
    related: [['navegacao/header-content', 'Header content', 'Título, situação, detalhes e abas.'], ['navegacao/tabs', 'Tabs', 'Um assunto por aba.'], ['graficos/chart-card', 'Chart card', 'A moldura do gráfico.'], ['conteudo/description-list', 'Description list', 'Pares de rótulo e valor.'], ['conteudo/timeline', 'Timeline', 'O histórico.']],
  }),
  modelPage({
    slug: 'formulario',
    title: 'Modelo: formulário',
    description: 'Criar ou editar um registro: campos em seções, resumo ao lado e as ações no fim.',
    Screen: Formulario,
    code: formularioCode,
    parts: [
      header,
      ['Seções', 'Uma Section por assunto, com os campos em Field. O rótulo fica sempre visível e a ajuda vai em `helper`.'],
      ['Escolhas', 'ChoiceCard para poucas opções que precisam de explicação; Switch para liga e desliga com efeito ao salvar.'],
      ['Resumo', 'Section ao lado, em SectionGroup, repetindo o que a pessoa escolheu. No celular vai para baixo dos campos.'],
      ['Ações', 'Cancelar e o botão principal no fim do formulário. Enquanto grava, o botão recebe `loading`.'],
      ['Validação', 'O erro aparece ao enviar, no `error` do Field, e o foco vai para o primeiro campo com erro.'],
    ],
    related: [['formularios/input', 'Input', 'Campos de texto com Field.'], ['formularios/choice-card', 'Choice card', 'Escolha com explicação.'], ['formularios/date-field', 'Date field', 'Data com calendário.'], ['modelos/section-group', 'Section group', 'Campos e resumo lado a lado.']],
  }),
  modelPage({
    slug: 'painel',
    title: 'Modelo: painel',
    description: 'Página inicial ou de acompanhamento: números do período com variação, gráficos lado a lado, uso do plano e avisos.',
    Screen: Painel,
    code: painelCode,
    parts: [
      ['Topo do conteúdo', 'HeaderContent com o Segmented do período em `actions`. Trocar o período refaz todas as buscas.'],
      ['Números', 'CardList com um Metric por número: valor, variação e a comparação escrita ("vs. período anterior").'],
      ['Gráficos', 'SectionGroup com um ChartCard por pergunta. Cada gráfico tem o próprio estado e a visão em tabela.'],
      ['Uso e avisos', 'Meter para o que tem limite e uma lista de Status com o que pede atenção.'],
    ],
    related: [['conteudo/metric', 'Metric', 'Número com variação.'], ['graficos/bar-chart', 'Bar chart', 'Comparar categorias.'], ['graficos/donut', 'Donut', 'Partes de um todo.'], ['conteudo/meter', 'Meter', 'Uso contra um limite.'], ['modelos/card-list', 'Card list', 'A grade dos números.']],
  }),
  modelPage({
    slug: 'configuracoes',
    title: 'Modelo: configurações',
    description: 'Preferências agrupadas por assunto em abas verticais, cada grupo com o próprio formulário e o próprio botão de salvar.',
    Screen: Configuracoes,
    code: configuracoesCode,
    parts: [
      header,
      ['Grupos', 'Tabs com `orientation="vertical"` e o TabList em bloco, ao lado do painel. No celular as abas vão para cima.'],
      ['Formulário do grupo', 'Uma Section por grupo, com os campos e o botão de salvar no fim. Cada grupo salva sozinho.'],
      ['Senha', 'PasswordInput com PasswordStrength na troca de senha.'],
      ['Confirmação', 'Ao salvar, `toast.show` confirma. O Toaster fica uma vez só, na raiz do app. Erro de campo volta para o campo, não para o toast.'],
    ],
    related: [['navegacao/tabs', 'Tabs', 'Os grupos.'], ['formularios/switch', 'Switch', 'Liga e desliga.'], ['formularios/password', 'Password', 'Senha com mostrar e gerar.'], ['feedback/toaster', 'Toaster', 'A confirmação de que salvou.']],
  }),
  modelPage({
    slug: 'assistente',
    title: 'Modelo: assistente',
    description: 'Criar um registro em etapas: o stepper em cima, os campos da etapa aberta e Continuar validando só aquela etapa.',
    Screen: Assistente,
    code: assistenteCode,
    parts: [
      header,
      ['Etapas', 'Stepper com `current` e `onStepClick`: a pessoa volta para uma etapa já feita, mas só avança por Continuar.'],
      ['Etapa aberta', 'Uma Section com os campos da etapa. Ao trocar de etapa, o foco vai para o topo dela.'],
      ['Revisão', 'A última etapa repete as escolhas em DescriptionList, antes de criar.'],
      ['Ações', 'Voltar e Continuar no fim. Na revisão, o botão principal vira o verbo da tela ("Criar turma").'],
    ],
    related: [['navegacao/stepper', 'Stepper', 'O andamento das etapas.'], ['formularios/choice-card', 'Choice card', 'Escolha com explicação.'], ['conteudo/description-list', 'Description list', 'A revisão.'], ['modelos/formulario', 'Modelo: formulário', 'Quando tudo cabe em uma página.']],
  }),
  modelPage({
    slug: 'primeiro-uso',
    title: 'Modelo: primeiro uso',
    description: 'O início de uma conta nova: a lista de primeiros passos, os atalhos de ajuda e o lugar vazio que chama para criar.',
    Screen: PrimeiroUso,
    code: primeiroUsoCode,
    parts: [
      header,
      ['Primeiros passos', 'Checklist com os passos, o progresso e o botão de cada um. A tela marca o passo como feito quando a ação termina.'],
      ['Ajuda', 'Section ao lado com poucos links para os artigos que resolvem o começo.'],
      ['Lugar vazio', 'EmptyState onde a lista vai aparecer, dizendo o que vem ali e com o botão de criar.'],
    ],
    related: [['navegacao/checklist', 'Checklist', 'Os primeiros passos.'], ['feedback/empty-state', 'Empty state', 'O lugar vazio com a ação.'], ['modelos/section-group', 'Section group', 'Passos e ajuda lado a lado.']],
  }),
  modelPage({
    slug: 'erro',
    title: 'Modelo: erro e acesso',
    description: 'Página não encontrada, sem acesso e serviço indisponível, dentro do layout do app: o que aconteceu e por onde sair.',
    Screen: Erro,
    code: erroCode,
    parts: [
      ['Topo do conteúdo', 'HeaderContent com o h1 dizendo o caso. A navegação do app continua à vista.'],
      ['Mensagem', 'EmptyState com o que aconteceu em uma frase, o que fazer e no máximo dois botões.'],
      ['Código do erro', 'Em falha do serviço, CopyText com o código para a pessoa enviar ao suporte.'],
      ['Foco', 'Ao chegar na página, o foco vai para o conteúdo principal, para o leitor de tela começar pelo título.'],
    ],
    related: [['feedback/empty-state', 'Empty state', 'A mensagem com as saídas.'], ['conteudo/copy-text', 'Copy text', 'O código do erro.'], ['navegacao/header-content', 'Header content', 'O título do caso.']],
  }),
  modelPage({
    slug: 'login',
    title: 'Modelo: login',
    description: 'Entrada no produto: a marca e o formulário, cada um com metade da tela. Entrar e recuperar o acesso.',
    Screen: Login,
    code: loginCode,
    parts: [
      ['Metades', 'SectionGroup com a marca de um lado e o formulário do outro. No celular, a marca vai para cima.'],
      ['Entrar', 'E-mail e senha em Field, com `autoComplete` certo em cada um, "Manter conectado" e o link de recuperar.'],
      ['Erro', 'Alert acima dos campos com o motivo. A mensagem não diz qual dos dois campos está errado.'],
      ['Recuperar', 'A mesma área troca para o pedido do link, com o caminho de volta para entrar.'],
      ['Título', 'O h1 da tela é o nome da tarefa ("Entrar"), não o nome do produto.'],
    ],
    related: [['formularios/password', 'Password', 'Senha com mostrar.'], ['feedback/alert', 'Alert', 'O erro de entrada.'], ['modelos/section-group', 'Section group', 'As duas metades.']],
  }),
  modelPage({
    slug: 'listagem-painel',
    title: 'Modelo: listagem com painel',
    description: 'Lista que abre cada item num painel ao lado, sem sair da lista. Para conferir itens um a um.',
    Screen: ListagemPainel,
    code: listagemPainelCode,
    parts: [
      header,
      ['Lista', 'DataTable com poucas colunas e uma ação por linha que abre o item ao lado.'],
      ['Painel', 'Section ao lado, em SectionGroup, com `aria-live="polite"`: ao trocar de item, o leitor de tela ouve o novo título.'],
      ['Detalhe', 'DescriptionList e medidores do item, e o botão que leva à página inteira dele.'],
    ],
    related: [['conteudo/data-table', 'Data table', 'A lista.'], ['conteudo/description-list', 'Description list', 'O detalhe do item.'], ['modelos/listagem', 'Modelo: listagem', 'Quando cada item abre em outra página.']],
  }),
  modelPage({
    slug: 'quadro',
    title: 'Modelo: quadro',
    description: 'Itens em colunas por etapa: a pessoa move o cartão, a tela grava e desfaz se a API recusar.',
    Screen: Quadro,
    code: quadroCode,
    parts: [
      header,
      ['Filtros', 'FilterBar acima do quadro, na mesma seção. As colunas continuam à mostra mesmo vazias.'],
      ['Quadro', 'Board com as etapas em `columns` (com `limit` quando houver) e os cartões numa lista só.'],
      ['Mover', '`onCardMove` traz o cartão, a origem e o destino. A tela mostra o cartão na etapa nova, grava e, se a API recusar, devolve só esse cartão e avisa com um toast.'],
    ],
    related: [['blocos/board', 'Board', 'O quadro e o cartão.'], ['formularios/filter-bar', 'Filter bar', 'Busca e filtros.'], ['feedback/toaster', 'Toaster', 'O aviso de que mover falhou.']],
  }),
  modelPage({
    slug: 'calendario',
    title: 'Modelo: calendário',
    description: 'O mês com os eventos de cada dia: a tela busca o período à mostra e abre o evento num painel ao lado.',
    Screen: Calendario,
    code: calendarioCode,
    parts: [
      header,
      ['Calendário', 'EventCalendar com os eventos do período. `onRangeChange` diz o que buscar a cada troca de mês.'],
      ['Painel do evento', 'Section ao lado com `aria-live="polite"`, mostrando o evento aberto e a ação de editar.'],
      ['Novo evento', '`onEventCreate` traz o dia escolhido para abrir o formulário já com a data.'],
    ],
    related: [['blocos/event-calendar', 'Event calendar', 'O mês com os eventos.'], ['blocos/event', 'Event', 'A linha e a etiqueta do evento.'], ['conteudo/description-list', 'Description list', 'Os dados do evento.']],
  }),
  modelPage({
    slug: 'agenda',
    title: 'Modelo: agenda',
    description: 'Os recursos em linhas e o tempo na horizontal: a tela busca o período à mostra, abre o item e agenda num horário livre.',
    Screen: Agenda,
    code: agendaCode,
    parts: [
      header,
      ['Agenda', 'Schedule com os recursos e os itens do período. A pessoa troca entre dia, semana e mês.'],
      ['Abrir e agendar', '`onItemOpen` abre o item; `onSlotSelect` traz o recurso e o horário clicado para criar um item novo.'],
      ['Erro', 'Alert acima da agenda. A agenda continua, para a pessoa poder trocar de período.'],
    ],
    related: [['blocos/schedule', 'Schedule', 'A agenda.'], ['blocos/schedule-bar', 'Schedule bar', 'A faixa de cada item.'], ['feedback/alert', 'Alert', 'O aviso acima da agenda.']],
  }),
  modelPage({
    slug: 'atendimento',
    title: 'Modelo: atendimento',
    description: 'A conversa do chamado na coluna principal e os dados do solicitante e do chamado ao lado: responder, anotar e resolver.',
    Screen: Atendimento,
    code: atendimentoCode,
    parts: [
      ['Topo do conteúdo', 'HeaderContent com o assunto no h1 e a situação do chamado em `tags`.'],
      ['Conversa', 'Conversation com `userId` de quem atende, `internalNotes` para a nota interna e `onResolve` para enviar e resolver.'],
      ['Dados ao lado', 'Duas Section com DescriptionList: quem pediu e os dados do chamado.'],
      ['Resolvido', 'Depois de resolver, a conversa recebe `closed` e o campo dá lugar ao aviso.'],
    ],
    related: [['blocos/conversation', 'Conversation', 'As mensagens e o campo de resposta.'], ['blocos/message', 'Message', 'Cada mensagem.'], ['conteudo/description-list', 'Description list', 'Os dados ao lado.']],
  }),
  modelPage({
    slug: 'central-de-ajuda',
    title: 'Modelo: central de ajuda',
    description: 'A busca de artigos no topo, os mais lidos abaixo e a página do artigo com a avaliação no fim.',
    Screen: CentralDeAjuda,
    code: centralDeAjudaCode,
    parts: [
      header,
      ['Busca', 'HelpSearch com as sugestões e as categorias. Sem resultado ou com falha, ele mostra o caminho para abrir um chamado.'],
      ['Mais lidos', 'CardList com um card por artigo, enquanto a pessoa ainda não buscou.'],
      ['Artigo', 'Markdown com `headingStart={2}`, abaixo do h1 da tela.'],
      ['Avaliação', 'ArticleFeedback no fim do artigo. A tela grava o voto e, no Não, os motivos.'],
    ],
    related: [['blocos/help-search', 'Help search', 'A busca.'], ['blocos/markdown', 'Markdown', 'O texto do artigo.'], ['blocos/article-feedback', 'Article feedback', 'A avaliação.'], ['modelos/card-list', 'Card list', 'A grade dos mais lidos.']],
  }),
  modelPage({
    slug: 'vitrine',
    title: 'Modelo: vitrine',
    description: 'As ofertas em cards, com busca e filtros, e a oferta aberta com a contratação ao lado.',
    Screen: Vitrine,
    code: vitrineCode,
    parts: [
      header,
      ['Busca e filtros', 'FilterBar acima dos cards. Sem resultado, EmptyState com "Limpar filtros".'],
      ['Ofertas', 'CardList com um OfferCard por oferta. Enquanto carrega, `offer={null}` desenha o card de carregamento.'],
      ['Oferta aberta', 'Section ao lado com Price, o que a oferta é e o botão de contratar. O card escolhido recebe `selected`.'],
      ['Contratação', 'Depois de contratar, o botão dá lugar ao Alert de sucesso.'],
    ],
    related: [['blocos/offer-card', 'Offer card', 'O card da oferta.'], ['conteudo/price', 'Price', 'O preço.'], ['formularios/filter-bar', 'Filter bar', 'Busca e filtros.'], ['feedback/empty-state', 'Empty state', 'Nada encontrado.']],
  }),
];
