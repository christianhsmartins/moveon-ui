import { useState } from 'react';
import { AppHeader, Badge, Breadcrumb, Button, Checklist, HeaderContent, Notifications, Pagination, Slides, Stepper, Summary, UserMenu, type ChecklistStep, type ThemeChoice } from '../../../../src/react';
import { componentPage, type Page } from '../model';

const etapas = [{ label: 'Perfil' }, { label: 'Time', description: 'Quem você lidera' }, { label: 'Metas' }, { label: 'Revisão' }];

function StepperDemo() {
  const [current, setCurrent] = useState(2);
  return (
    <div className="docs-stack">
      <Stepper steps={etapas} current={current} onStepClick={setCurrent} />
      <div className="docs-row">
        <Button variant="secondary" size="sm" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Voltar
        </Button>
        <Button size="sm" disabled={current === etapas.length - 1} onClick={() => setCurrent(current + 1)}>
          Avançar
        </Button>
      </div>
    </div>
  );
}

function ChecklistDemo() {
  const [steps, setSteps] = useState<ChecklistStep[]>([
    { id: 'perfil', title: 'Complete seu perfil', description: 'Foto, cargo e área ajudam o time a reconhecer você.', action: 'Completar perfil', done: true },
    { id: 'time', title: 'Convide seu time', description: 'Cada pessoa recebe um convite para a jornada.', action: 'Convidar pessoas' },
    { id: 'meta', title: 'Defina a primeira meta', description: 'Um combinado simples para os primeiros 30 dias.', action: 'Criar meta' },
  ]);
  return <Checklist heading="Primeiros passos" doneHeading="Tudo pronto" steps={steps} onStepAction={(step) => setSteps((value) => value.map((item) => (item.id === step.id ? { ...item, done: true } : item)))} />;
}

function PaginationDemo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(15);
  return <Pagination page={page} onPageChange={setPage} pageSize={size} onPageSizeChange={(value) => { setSize(value); setPage(1); }} pageSizes={[15, 30, 50]} total={340} type="pages" />;
}

function CursorDemo() {
  const [count, setCount] = useState(20);
  return <Pagination mode="cursor" page={1} onPageChange={() => undefined} count={count} total={64} hasMore={count < 64} onLoadMore={() => setCount(Math.min(count + 20, 64))} />;
}

function UserMenuDemo() {
  const [theme, setTheme] = useState<ThemeChoice>('system');
  return (
    <UserMenu
      name="Ana Lima"
      detail="Coordenadora de Operações"
      tag="Líder"
      theme={theme}
      onThemeChange={setTheme}
      groups={[[{ id: 'perfil', label: 'Meu perfil', icon: 'user' }, { id: 'preferencias', label: 'Preferências', icon: 'settings' }], [{ id: 'ajuda', label: 'Ajuda', icon: 'help' }]]}
      onSignOut={() => undefined}
    />
  );
}

const avisos = [
  { id: '1', title: 'Checkpoint amanhã', description: 'Revisão dos 30 dias com a liderança.', time: 'há 5 min', unread: true },
  { id: '2', title: 'Bruno concluiu um módulo', description: 'Feedback na prática.', time: 'há 2 h', unread: true },
  { id: '3', title: 'Nova trilha disponível', time: 'ontem' },
];

export const navegacaoFluxo: Page[] = [
  componentPage({
    slug: 'stepper',
    title: 'Stepper',
    description: 'Progresso em um fluxo de etapas, em lista, segmentos, pontos ou anel.',
    icon: 'layers',
    blocks: ['mo-stepper'],
    components: ['Stepper'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <StepperDemo />,
        code: `const [current, setCurrent] = useState(2);

<Stepper steps={[{ label: 'Perfil' }, { label: 'Time', description: 'Quem você lidera' }, { label: 'Metas' }, { label: 'Revisão' }]} current={current} onStepClick={setCurrent} />`,
      },
      {
        title: 'Formatos compactos',
        description: 'Para espaços pequenos: celular, cabeçalho de cartão e fluxo dentro de diálogo.',
        layout: 'stack',
        preview: (
          <>
            <Stepper variant="segments" steps={etapas} current={1} />
            <Stepper variant="dots" steps={etapas} current={1} />
            <Stepper variant="ring" steps={etapas} current={1} />
          </>
        ),
      },
      { title: 'Vertical e com erro', layout: 'stack', preview: <Stepper orientation="vertical" current={2} steps={[{ label: 'Perfil' }, { label: 'Time', error: true, description: 'Faltam dois convites.' }, { label: 'Metas' }, { label: 'Revisão', disabled: true }]} /> },
    ],
    related: [['feedback/progress', 'Progress', 'Progresso contínuo, sem etapas.'], ['navegacao/tabs', 'Tabs', 'Seções sem ordem.']],
  }),
  componentPage({
    slug: 'checklist',
    title: 'Checklist',
    description: 'Lista curta de etapas para a pessoa completar, com o progresso no topo.',
    icon: 'check',
    blocks: ['mo-checklist'],
    components: ['Checklist'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <ChecklistDemo />,
        code: `<Checklist heading="Primeiros passos" doneHeading="Tudo pronto" steps={steps} onStepAction={(step) => concluir(step.id)} />`,
      },
    ],
  }),
  componentPage({
    slug: 'summary',
    title: 'Summary',
    description: '"Nesta página": lista as seções e marca a que está visível.',
    icon: 'menu',
    blocks: ['mo-summary'],
    components: ['Summary'],
    examples: [{ title: 'Exemplo', preview: <Summary items={[{ id: 'exemplo', label: 'Exemplo' }, { id: 'propriedades', label: 'Propriedades', children: [{ id: 'classes', label: 'Classes' }] }, { id: 'uso', label: 'Uso' }]} /> }],
  }),
  componentPage({
    slug: 'slides',
    title: 'Slides',
    description: 'Carrossel de conteúdo, um slide por vez, sem rotação automática.',
    icon: 'layers',
    blocks: ['mo-slides'],
    components: ['Slides'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Slides label="Dicas da semana">
            <div className="mo-card mo-card--subtle">
              <strong>Escute primeiro</strong>
              <p className="mo-text-secondary">Reserve a primeira semana para conversas individuais.</p>
            </div>
            <div className="mo-card mo-card--subtle">
              <strong>Combine o ritmo</strong>
              <p className="mo-text-secondary">Defina com o time quando e como vocês se encontram.</p>
            </div>
            <div className="mo-card mo-card--subtle">
              <strong>Feche um combinado</strong>
              <p className="mo-text-secondary">Uma meta simples para os primeiros 30 dias.</p>
            </div>
          </Slides>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'header',
    title: 'Header',
    description: 'Barra superior global do app, com o link de pular para o conteúdo.',
    icon: 'layout',
    blocks: ['mo-header'],
    components: ['AppHeader'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        minHeight: '20rem',
        preview: (
          <AppHeader
            skipTo="conteudo"
            style={{ position: 'static' }}
            start={<strong>Guia de bordo</strong>}
            end={
              <>
                <Notifications items={avisos} onMarkAllRead={() => undefined} />
                <UserMenuDemo />
              </>
            }
          />
        ),
        code: `<AppHeader
  skipTo="conteudo"
  start={<Logo />}
  end={
    <>
      <Notifications items={avisos} onMarkAllRead={marcarLidas} />
      <UserMenu name="Ana Lima" detail="Coordenadora de Operações" theme={theme} onThemeChange={setTheme} onSignOut={sair} />
    </>
  }
/>

<main id="conteudo">…</main>`,
      },
    ],
    related: [['navegacao/navbar', 'Navbar', 'A navegação lateral do app.'], ['navegacao/user-menu', 'User menu', 'O menu da conta.']],
  }),
  componentPage({
    slug: 'header-content',
    title: 'Header content',
    description: 'Topo do conteúdo de cada página: caminho, título, descrição, selos, ações e detalhes.',
    icon: 'layout',
    blocks: ['mo-header-content'],
    components: ['HeaderContent'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <HeaderContent
            breadcrumb={[{ label: 'Início', href: '#' }, { label: 'Turmas', href: '#' }, { label: 'Líderes de primeira viagem' }]}
            onBreadcrumbClick={(_, event) => event.preventDefault()}
            heading="Líderes de primeira viagem"
            description="Turma de 18 pessoas em jornada de 90 dias."
            tags={<Badge tone="success">Ativa</Badge>}
            actions={
              <>
                <Button variant="secondary">Exportar</Button>
                <Button>Convidar</Button>
              </>
            }
            details={[
              { term: 'Início', value: '05/10/2026' },
              { term: 'Líder', value: 'Ana Lima' },
              { term: 'Progresso', value: '72%' },
            ]}
          />
        ),
      },
    ],
  }),
  componentPage({
    slug: 'user-menu',
    title: 'User menu',
    description: 'Menu da conta: identidade, atalhos, tema e sair.',
    icon: 'user',
    blocks: ['mo-user-menu'],
    components: ['UserMenu'],
    examples: [
      {
        title: 'Exemplo',
        minHeight: '24rem',
        preview: <UserMenuDemo />,
        code: `const [theme, setTheme] = useState<ThemeChoice>('system');

<UserMenu
  name="Ana Lima"
  detail="Coordenadora de Operações"
  tag="Líder"
  theme={theme}
  onThemeChange={setTheme}
  groups={[[{ id: 'perfil', label: 'Meu perfil', icon: 'user' }], [{ id: 'ajuda', label: 'Ajuda', icon: 'help' }]]}
  onSignOut={sair}
/>`,
      },
    ],
  }),
  componentPage({
    slug: 'breadcrumb-react',
    title: 'Breadcrumb (React)',
    description: 'O caminho pronto: recolhe os níveis do meio e mostra o início como ícone.',
    icon: 'sitemap',
    blocks: ['mo-breadcrumb'],
    components: ['Breadcrumb'],
    rules: 'breadcrumb',
    examples: [
      {
        title: 'Exemplo',
        preview: <Breadcrumb onItemClick={(_, event) => event.preventDefault()} items={[{ label: 'Início', href: '#' }, { label: 'Turmas', href: '#' }, { label: 'Liderança', href: '#' }, { label: 'Módulos', href: '#' }, { label: 'Feedback na prática' }]} />,
      },
    ],
  }),
  componentPage({
    slug: 'pagination-react',
    title: 'Pagination (React)',
    description: 'Paginação completa: resumo, itens por página, páginas numeradas e o modo "Carregar mais".',
    icon: 'chevron-right',
    blocks: ['mo-pagination', 'mo-pagination-bar'],
    components: ['Pagination'],
    rules: 'pagination',
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <PaginationDemo />,
        code: `<Pagination page={page} onPageChange={setPage} pageSize={size} onPageSizeChange={trocarTamanho} pageSizes={[15, 30, 50]} total={340} type="pages" />`,
      },
      {
        title: 'Carregar mais',
        description: 'Para API que devolve só o ponteiro da próxima página.',
        layout: 'stack',
        preview: <CursorDemo />,
        code: `<Pagination mode="cursor" page={1} onPageChange={() => {}} count={itens.length} total={64} hasMore={temMais} loadingMore={buscando} onLoadMore={buscarMais} />`,
      },
    ],
  }),
];
