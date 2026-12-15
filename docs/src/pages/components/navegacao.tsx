import { useState } from 'react';
import { NavItem, Tab, TabList, TabPanel, Tabs } from '../../../../src/react';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

const self = '#/navegacao';

function tabs(variant: 'pill' | 'underline' | 'block') {
  return (
    <Tabs defaultValue="hoje">
      <TabList variant={variant} aria-label={`Período (${variant})`}>
        <Tab value="hoje">Hoje</Tab>
        <Tab value="semana">Semana</Tab>
        <Tab value="jornada">Jornada</Tab>
      </TabList>
      <TabPanel value="hoje">
        <p className="mo-text-secondary">Prioridades de hoje.</p>
      </TabPanel>
      <TabPanel value="semana">
        <p className="mo-text-secondary">Agenda da semana.</p>
      </TabPanel>
      <TabPanel value="jornada">
        <p className="mo-text-secondary">Marcos dos 90 dias.</p>
      </TabPanel>
    </Tabs>
  );
}

function SegmentedDemo() {
  const [view, setView] = useState('Lista');
  return (
    <div className="mo-segmented" role="group" aria-label="Visualização">
      {['Lista', 'Quadro', 'Agenda'].map((label) => (
        <button key={label} type="button" className="mo-segmented__item" aria-pressed={view === label} onClick={() => setView(label)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function pagination(current: number) {
  return (
    <nav aria-label="Páginas">
      <ul className="mo-pagination">
        {[1, 2, 3, 4].map((page) => (
          <li key={page}>
            <a className="mo-pagination__item" href={`${self}/pagination`} aria-current={page === current ? 'page' : undefined} aria-label={`Página ${page}`}>
              {page}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const navegacao: Page[] = [
  componentPage({
    slug: 'navbar',
    title: 'Navbar',
    description: 'Navegação principal do app, na lateral.',
    icon: 'sitemap',
    blocks: ['mo-navbar', 'mo-nav-item'],
    components: ['NavItem'],
    parts: {
      logo: 'Marca no topo da barra.',
      'group-title': 'Título de um grupo de itens.',
      items: 'Lista dos itens de navegação.',
      footer: 'Área fixa no fim da barra (perfil, tema).',
      'mo-nav-item': 'Cada destino. A página atual recebe aria-current="page".',
      label: 'Texto do item. No modo rail fica só para leitor de tela.',
      count: 'Contador à direita do item.',
    },
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <nav className="mo-navbar" aria-label="Exemplo de navegação" style={{ height: 'auto' }}>
            <span className="mo-navbar__group-title">Plataforma</span>
            <ul className="mo-navbar__items">
              <li>
                <NavItem href={`${self}/navbar`} icon={<Icon name="home" />} current>
                  Início
                </NavItem>
              </li>
              <li>
                <NavItem href={`${self}/navbar`} icon={<Icon name="book" />} count={3}>
                  Jornada
                </NavItem>
              </li>
              <li>
                <NavItem href={`${self}/navbar`} icon={<Icon name="chat" />}>
                  1:1s
                </NavItem>
              </li>
            </ul>
          </nav>
        ),
      },
      {
        title: 'Recolhida',
        description: 'mo-navbar--rail deixa só os ícones. O texto continua disponível para leitor de tela.',
        layout: 'block',
        preview: (
          <nav className="mo-navbar mo-navbar--rail" aria-label="Exemplo de navegação recolhida" style={{ height: 'auto', width: 'fit-content' }}>
            <ul className="mo-navbar__items">
              <li>
                <NavItem href={`${self}/navbar`} icon={<Icon name="home" />} current rail>
                  Início
                </NavItem>
              </li>
              <li>
                <NavItem href={`${self}/navbar`} icon={<Icon name="book" />} rail>
                  Jornada
                </NavItem>
              </li>
            </ul>
          </nav>
        ),
      },
    ],
    usage: [
      ['Navegação principal entre áreas do app', 'Navbar.'],
      ['Trocar de visão dentro de uma página', 'Tabs.'],
      ['Mostrar onde a pessoa está na hierarquia', 'Breadcrumb.'],
    ],
    a11y: [
      ['Marco', 'Use <nav> com aria-label. Em uma página com mais de um <nav>, cada um tem um nome diferente.'],
      ['Página atual', 'aria-current="page" no item ativo. O CSS usa o mesmo atributo para o destaque.'],
      ['Recolhida', 'No modo rail o texto do item continua no HTML para leitor de tela.'],
      ['Teclado', 'Tab percorre os itens na ordem; Enter abre.'],
    ],
    related: [
      ['navegacao/tabs', 'Tabs', 'Visões dentro da mesma página.'],
      ['navegacao/breadcrumb', 'Breadcrumb', 'Caminho até a página atual.'],
    ],
  }),

  componentPage({
    slug: 'breadcrumb',
    title: 'Breadcrumb',
    description: 'Mostra o caminho até a página atual.',
    icon: 'chevron-right',
    blocks: ['mo-breadcrumb'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <nav aria-label="Você está em">
            <ol className="mo-breadcrumb">
              <li>
                <a href={`${self}/breadcrumb`}>Início</a>
              </li>
              <li>
                <a href={`${self}/breadcrumb`}>Projetos</a>
              </li>
              <li>
                <span aria-current="page">Pessoas do projeto</span>
              </li>
            </ol>
          </nav>
        ),
      },
    ],
    usage: [
      ['Páginas com dois ou mais níveis de hierarquia', 'Breadcrumb acima do título.'],
      ['Páginas de primeiro nível', 'Não use: a Navbar já mostra onde a pessoa está.'],
    ],
    a11y: [
      ['Marcação', '<nav aria-label> com uma lista ordenada (<ol>). Os separadores são do CSS e não são lidos.'],
      ['Página atual', 'O último item é texto, não link, com aria-current="page".'],
    ],
    related: [['navegacao/navbar', 'Navbar', 'Navegação principal.']],
  }),

  componentPage({
    slug: 'tabs',
    title: 'Tabs',
    description: 'Alterna entre visões do mesmo conteúdo.',
    icon: 'layout',
    blocks: ['mo-tabs', 'mo-segmented'],
    components: ['Tabs', 'TabList', 'Tab', 'TabPanel'],
    hooks: ['useTabs'],
    parts: { 'mo-tabs': 'A lista de abas (role="tablist").', tab: 'Cada aba. A ativa tem aria-selected="true".', panel: 'Conteúdo da aba ativa.', 'mo-segmented': 'Controle segmentado: botões com aria-pressed.', item: 'Cada opção do controle segmentado.' },
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: tabs('pill') },
      { title: 'Tipo underline', description: 'Para abas no topo de uma página ou seção.', layout: 'stack', preview: tabs('underline') },
      { title: 'Tipo block', description: 'Ocupa a largura toda, com as abas do mesmo tamanho.', layout: 'stack', preview: tabs('block') },
      {
        title: 'Estados',
        description: 'Abas desabilitadas são puladas pelas setas.',
        layout: 'stack',
        preview: (
          <Tabs defaultValue="ativa">
            <TabList aria-label="Estados das abas">
              <Tab value="ativa">Ativa</Tab>
              <Tab value="outra">Outra</Tab>
              <Tab value="off" disabled>
                Desabilitada
              </Tab>
            </TabList>
            <TabPanel value="ativa">Conteúdo da aba ativa.</TabPanel>
            <TabPanel value="outra">Conteúdo da outra aba.</TabPanel>
            <TabPanel value="off">Conteúdo indisponível.</TabPanel>
          </Tabs>
        ),
      },
      {
        title: 'Controle segmentado',
        description: 'Para trocar a visualização sem painéis: botões com aria-pressed.',
        preview: <SegmentedDemo />,
        code: `
const [view, setView] = useState('Lista');

<div className="mo-segmented" role="group" aria-label="Visualização">
  {['Lista', 'Quadro', 'Agenda'].map((label) => (
    <button key={label} type="button" className="mo-segmented__item" aria-pressed={view === label} onClick={() => setView(label)}>
      {label}
    </button>
  ))}
</div>`,
      },
      {
        title: 'Em uso: só o comportamento',
        description: 'useTabs devolve as props de ARIA e teclado para qualquer marcação. É o equivalente a uma diretiva.',
        layout: 'stack',
        preview: tabs('underline'),
        code: `
const tabs = useTabs({ defaultValue: 'hoje' });

<div className="mo-tabs mo-tabs--underline" aria-label="Período" {...tabs.getListProps()}>
  <button className="mo-tabs__tab" {...tabs.getTabProps('hoje')}>Hoje</button>
  <button className="mo-tabs__tab" {...tabs.getTabProps('semana')}>Semana</button>
</div>
<div className="mo-tabs__panel" {...tabs.getPanelProps('hoje')}>Prioridades de hoje.</div>
<div className="mo-tabs__panel" {...tabs.getPanelProps('semana')}>Agenda da semana.</div>`,
      },
    ],
    usage: [
      ['Visões diferentes do mesmo assunto, uma por vez', 'Tabs.'],
      ['Trocar o modo de visualização (lista, quadro)', 'Controle segmentado.'],
      ['Ir para outra página', 'Navbar ou Link.'],
      ['Mais de seis abas', 'Repense a divisão ou use um Select.'],
    ],
    a11y: [
      ['Padrão', 'WAI-ARIA Tabs: tablist, tab e tabpanel ligados por aria-controls e aria-labelledby.'],
      ['Teclado', 'Tab entra na lista e vai para o painel. Setas trocam de aba; Home e End vão para as pontas.'],
      ['Nome', 'A lista de abas precisa de aria-label ou aria-labelledby.'],
      ['Seleção', 'A aba ativa tem aria-selected="true", o mesmo atributo que o CSS usa.'],
    ],
    related: [
      ['navegacao/navbar', 'Navbar', 'Navegação entre páginas.'],
      ['acoes/chip', 'Chip', 'Filtros que ligam e desligam.'],
    ],
  }),

  componentPage({
    slug: 'pagination',
    title: 'Pagination',
    description: 'Navega entre páginas de uma lista longa.',
    icon: 'arrow-right',
    blocks: ['mo-pagination'],
    parts: { item: 'Cada página. A atual recebe aria-current="page".' },
    examples: [
      { title: 'Exemplo', layout: 'block', preview: pagination(1) },
    ],
    usage: [
      ['Listas e tabelas com muitas páginas', 'Pagination no rodapé.'],
      ['Poucos itens a mais', 'Um botão "Carregar mais".'],
    ],
    a11y: [
      ['Marcação', '<nav aria-label="Páginas"> com uma lista de links.'],
      ['Página atual', 'aria-current="page" no link da página atual.'],
      ['Nome dos links', 'Cada link tem aria-label ("Página 2"): só o número não diz o suficiente fora de contexto.'],
    ],
    related: [['conteudo/table', 'Table', 'Onde a paginação costuma aparecer.']],
  }),
];
