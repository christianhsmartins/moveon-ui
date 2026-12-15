import { useEffect, useState, type ReactNode } from 'react';
import tokens from '../../src/styles/generated/tokens.json';
import {
  AiPrompt,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ChatMessage,
  Checkbox,
  Chip,
  Dialog,
  EmptyState,
  Field,
  Input,
  Link,
  Menu,
  NavItem,
  Progress,
  Radio,
  Section,
  Select,
  Skeleton,
  Spinner,
  StatCard,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  Tile,
  Tooltip,
  useTheme,
} from '../../src/react';

const NAV = [
  ['comecando', 'Começando'],
  ['tokens', 'Tokens'],
  ['acoes', 'Ações'],
  ['formularios', 'Formulários'],
  ['navegacao', 'Navegação'],
  ['feedback', 'Feedback'],
  ['dados', 'Dados e conteúdo'],
  ['ia', 'IA'],
  ['comportamento', 'Comportamento'],
] as const;

const cssVar = (name: string) => `--mo-${name.replace(/\//g, '-')}`;

function Example({ title, description, code, children }: { title: string; description?: ReactNode; code: string; children: ReactNode }) {
  return (
    <Section title={title} description={description} headingLevel={3}>
      <div className="docs__demo">{children}</div>
      <pre className="docs__code" tabIndex={0}>
        <code>{code.trim()}</code>
      </pre>
    </Section>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const icons = {
  home: 'M3 9l7-6 7 6v8H3z',
  book: 'M4 4h9a3 3 0 013 3v9H7a3 3 0 01-3-3z',
  chat: 'M4 5h12v8H9l-4 3v-3H4z',
  spark: 'M10 3v4M10 13v4M3 10h4M13 10h4',
  plus: 'M10 4v12M4 10h12',
  inbox: 'M3 11l2-7h10l2 7v5H3zM3 11h4l1 2h4l1-2h4',
  arrow: 'M6 14l8-8M7 6h7v7',
};

function Swatches({ entries }: { entries: [string, string][] }) {
  return (
    <div className="docs__swatches">
      {entries.map(([name]) => (
        <div className="docs__swatch" key={name}>
          <span style={{ background: `var(${cssVar(name)})` }} />
          <code>{cssVar(name)}</code>
        </div>
      ))}
    </div>
  );
}

export function App() {
  // ?theme=dark abre direto no tema escuro (útil para compartilhar e para capturas de tela).
  const { theme, toggle } = useTheme(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light');
  const [hash, setHash] = useState(location.hash || '#comecando');
  useEffect(() => {
    const onHashChange = () => setHash(location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [chips, setChips] = useState<Record<string, boolean>>({ Hoje: true });
  const [loading, setLoading] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);

  const primitives = Object.entries(tokens.primitives);
  const group = (prefix: string) => primitives.filter(([name]) => name.startsWith(prefix));
  const themeEntries = Object.entries(tokens.themes).map(([name]) => [name, ''] as [string, string]);

  return (
    <div className="docs">
      <a className="mo-skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className="docs__sidebar">
        <nav className="mo-navbar" aria-label="Seções da documentação">
          <span className="mo-navbar__logo" aria-hidden="true">
            mo
          </span>
          <ul className="mo-navbar__items">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <NavItem href={`#${id}`} current={hash === `#${id}`}>
                  {label}
                </NavItem>
              </li>
            ))}
          </ul>
          <div className="mo-navbar__footer">
            <Switch label="Tema escuro" checked={theme === 'dark'} onChange={toggle} />
          </div>
        </nav>
      </div>

      <main className="docs__main" id="conteudo">
        <section className="docs__group" id="comecando">
          <h1 className="mo-text-display-small">Moveon UI</h1>
          <p className="docs__lead">
            Design system da plataforma Moveon. A maior parte vive em CSS: tokens como custom properties e uma classe por componente. O React
            entra como uma camada fina, e o comportamento fica em hooks que você pode usar com a sua própria marcação.
          </p>
          <Example
            title="Instalar e importar"
            description="Um CSS com tudo, ou só os tokens e os componentes que a tela usa."
            code={`
npm install @moveon/ui

// Tudo de uma vez
import '@moveon/ui/styles.css';

// Ou só o necessário
import '@moveon/ui/tokens.css';
import '@moveon/ui/base.css';
import '@moveon/ui/css/button.css';

import { Button } from '@moveon/ui';

// Em Sass, com mixins e tokens
@use '@moveon/ui/scss' as mo;
.minha-tela { padding: mo.token('space/24'); @include mo.down(mobile) { padding: mo.token('space/16'); } }
`}
          >
            <div className="docs__row">
              <Button>Com React</Button>
              <button className="mo-button mo-button--secondary">Só com a classe</button>
              <a className="mo-button mo-button--ghost" href="#tokens">
                Também em links
              </a>
            </div>
          </Example>
          <Example
            title="Temas"
            description="O tema é um atributo. Vale para a página inteira ou só para um trecho."
            code={`
<html data-theme="light">   <!-- light | dark | auto (segue o sistema) -->
<div data-theme="dark">…</div>

const { theme, toggle } = useTheme('light');
`}
          >
            <div className="docs__row">
              <div data-theme="light" className="mo-card" style={{ background: 'var(--mo-bg-surface)' }}>
                <span className="mo-card__title">Claro</span>
                <Button size="sm">Ação</Button>
              </div>
              <div data-theme="dark" className="mo-card" style={{ background: 'var(--mo-bg-surface)', color: 'var(--mo-text-primary)' }}>
                <span className="mo-card__title">Escuro</span>
                <Button size="sm">Ação</Button>
              </div>
            </div>
          </Example>
        </section>

        <section className="docs__group" id="tokens">
          <h2 className="mo-text-h1">Tokens</h2>
          <p className="docs__lead">
            Gerados das variáveis do Figma em três camadas: primitivos, tema (claro e escuro) e componente (desktop, tablet e mobile). Use
            sempre os de tema e de componente; os primitivos existem para compor os outros.
          </p>
          <Section title="Cores de tema" description={`${themeEntries.length} tokens. Mudam com o tema; troque o tema na lateral para ver.`} headingLevel={3}>
            <Swatches entries={themeEntries} />
          </Section>
          <Section title="Paleta primitiva" headingLevel={3}>
            <Swatches entries={group('color/')} />
          </Section>
          <Section title="Ajustes de acessibilidade" description="Onde o código diverge do Figma para passar em WCAG AA. Corrigindo no Figma, a linha sai de tokens/overrides.tokens." headingLevel={3}>
            <div className="mo-table-container">
              <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label="Ajustes de acessibilidade">
                <table className="mo-table mo-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Token</th>
                      <th scope="col">Figma (claro | escuro)</th>
                      <th scope="col">Código (claro | escuro)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(tokens.overrides).map(([name, value]) => (
                      <tr key={name}>
                        <td>
                          <code>{name}</code>
                        </td>
                        <td>{value.figma}</td>
                        <td>{value.code}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Section>
          <Section title="Tipografia" description="Inter. No mobile os estilos display diminuem." headingLevel={3}>
            {Object.keys(tokens.typography).map((name) => (
              <p key={name} className={`mo-text-${name}`}>
                {name} <span className="mo-text-muted">.mo-text-{name}</span>
              </p>
            ))}
          </Section>
          <Section title="Espaçamento e raio" headingLevel={3}>
            <div className="docs__scale">
              {group('space/')
                .filter(([, v]) => v !== '0')
                .map(([name, value]) => (
                  <div key={name} style={{ display: 'contents' }}>
                    <code>
                      {cssVar(name)} · {value}px
                    </code>
                    <span style={{ width: `var(${cssVar(name)})` }} />
                  </div>
                ))}
            </div>
            <div className="docs__row">
              {group('radius/')
                .filter(([, v]) => v !== '0')
                .map(([name, value]) => (
                  <div className="docs__swatch" key={name}>
                    <span style={{ width: 'var(--mo-size-64)', height: 'var(--mo-size-64)', borderRadius: `var(${cssVar(name)})`, background: 'var(--mo-brand-subtle)' }} />
                    <code>radius/{value}</code>
                  </div>
                ))}
            </div>
          </Section>
          <Section title="Elevação e vidro" headingLevel={3}>
            <div className="docs__row">
              {['shadow-2', 'shadow-8', 'elevation-floating', 'elevation-overlay', 'glass-md', 'glow-primary'].map((name) => (
                <div key={name} className="docs__swatch">
                  <span style={{ width: '9rem', height: 'var(--mo-size-64)', background: 'var(--mo-bg-surface)', boxShadow: `var(--mo-effect-${name})` }} />
                  <code>--mo-effect-{name}</code>
                </div>
              ))}
            </div>
          </Section>
        </section>

        <section className="docs__group" id="acoes">
          <h2 className="mo-text-h1">Ações</h2>
          <Example
            title="Button"
            description="Uma ação primária por tela. O gradiente (ai) fica reservado para ações da IA."
            code={`
<Button>Salvar</Button>
<Button variant="secondary" size="sm">Cancelar</Button>
<Button variant="ai" iconStart={<Icone />}>Falar com o agente</Button>
<Button loading>Enviando</Button>
<Button variant="ghost" iconOnly aria-label="Adicionar"><Icone /></Button>

<!-- sem React -->
<button class="mo-button mo-button--primary mo-button--lg">Salvar</button>
`}
          >
            <div className="docs__row">
              {(['primary', 'secondary', 'ghost', 'ai', 'black', 'white', 'danger', 'success'] as const).map((variant) => (
                <Button key={variant} variant={variant}>
                  {variant}
                </Button>
              ))}
            </div>
            <div className="docs__row">
              <Button size="sm">Pequeno</Button>
              <Button>Regular</Button>
              <Button size="lg">Grande</Button>
              <Button iconStart={<Icon d={icons.plus} />}>Com ícone</Button>
              <Button variant="secondary" iconOnly aria-label="Adicionar">
                <Icon d={icons.plus} />
              </Button>
              <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>
                {loading ? 'Enviando' : 'Clique para carregar'}
              </Button>
              <Button disabled>Desabilitado</Button>
            </div>
            <div className="mo-button-group mo-button-group--attached" role="group" aria-label="Período">
              <button className="mo-button mo-button--secondary">Dia</button>
              <button className="mo-button mo-button--secondary">Semana</button>
              <button className="mo-button mo-button--secondary">Mês</button>
            </div>
          </Example>
          <Example title="Link" code={`<Link href="/jornada">Ver jornada</Link>\n<Link tone="neutral" size="sm" href="#">Saiba mais</Link>`}>
            <div className="docs__row">
              <Link href="#acoes">Ver jornada</Link>
              <Link tone="neutral" size="sm" href="#acoes">
                Saiba mais
              </Link>
            </div>
          </Example>
        </section>

        <section className="docs__group" id="formularios">
          <h2 className="mo-text-h1">Formulários</h2>
          <Example
            title="Field, Input, Textarea e Select"
            description="Field liga rótulo, ajuda e erro ao controle. O erro é anunciado por leitores de tela."
            code={`
<Field label="E-mail" helper="Usamos só para avisos da jornada." required>
  <Input type="email" placeholder="voce@empresa.com" />
</Field>
<Field label="CPF" error="Digite os 11 números do CPF.">
  <Input defaultValue="123" />
</Field>
`}
          >
            <div className="docs__stack">
              <Field label="E-mail" helper="Usamos só para avisos da jornada." required>
                <Input type="email" placeholder="voce@empresa.com" autoComplete="email" />
              </Field>
              <Field label="CPF" error="Digite os 11 números do CPF.">
                <Input defaultValue="123" inputMode="numeric" />
              </Field>
              <Field label="Área">
                <Select defaultValue="">
                  <option value="" disabled>
                    Escolha uma área
                  </option>
                  <option>Produto</option>
                  <option>Operações</option>
                </Select>
              </Field>
              <Field label="Observações">
                <Textarea placeholder="Conte o que ficou combinado" />
              </Field>
              <Field label="Somente leitura">
                <Input readOnly defaultValue="Head de Produto" />
              </Field>
              <Field label="Desabilitado">
                <Input disabled defaultValue="Indisponível" />
              </Field>
            </div>
          </Example>
          <Example
            title="Checkbox, Radio e Switch"
            description="Inputs nativos estilizados: o estado vem do próprio navegador, sem JavaScript."
            code={`
<Checkbox label="Assistir ao vídeo de boas-vindas" defaultChecked />
<Radio name="ritmo" label="Semanal" />
<Switch label="Receber lembretes" />

<label class="mo-switch"><input type="checkbox" role="switch" /> Receber lembretes</label>
`}
          >
            <div className="docs__row">
              <Checkbox label="Marcado" defaultChecked />
              <Checkbox label="Parcial" indeterminate />
              <Checkbox label="Com erro" invalid />
              <Checkbox label="Desabilitado" disabled />
            </div>
            <fieldset className="mo-fieldset">
              <legend>Ritmo dos 1:1s</legend>
              <div className="mo-fieldset__options mo-fieldset__options--horizontal">
                <Radio name="ritmo" label="Semanal" defaultChecked />
                <Radio name="ritmo" label="Quinzenal" />
                <Radio name="ritmo" label="Mensal" />
              </div>
            </fieldset>
            <div className="docs__row">
              <Switch label="Receber lembretes" defaultChecked />
              <Switch label="Pequeno" size="sm" />
              <Switch label="Desabilitado" disabled />
            </div>
          </Example>
          <Example title="Chip" description="Filtro que liga e desliga (aria-pressed)." code={`<Chip selected={ativo} onSelectedChange={setAtivo}>Hoje</Chip>`}>
            <div className="docs__row">
              {['Hoje', 'Esta semana', 'Atrasadas'].map((label) => (
                <Chip key={label} selected={Boolean(chips[label])} onSelectedChange={(value) => setChips((all) => ({ ...all, [label]: value }))}>
                  {label}
                </Chip>
              ))}
            </div>
          </Example>
        </section>

        <section className="docs__group" id="navegacao">
          <h2 className="mo-text-h1">Navegação</h2>
          <Example
            title="Tabs"
            description="Setas trocam de aba, Home e End vão para as pontas. Três visuais: pill, underline e block."
            code={`
<Tabs defaultValue="hoje">
  <TabList aria-label="Período">
    <Tab value="hoje">Hoje</Tab>
    <Tab value="semana">Semana</Tab>
  </TabList>
  <TabPanel value="hoje">…</TabPanel>
  <TabPanel value="semana">…</TabPanel>
</Tabs>
`}
          >
            {(['pill', 'underline', 'block'] as const).map((variant) => (
              <Tabs key={variant} defaultValue="hoje">
                <TabList variant={variant} aria-label={`Período (${variant})`}>
                  <Tab value="hoje">Hoje</Tab>
                  <Tab value="semana">Semana</Tab>
                  <Tab value="jornada">Jornada</Tab>
                  <Tab value="off" disabled>
                    Desabilitada
                  </Tab>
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
            ))}
          </Example>
          <Example
            title="Navbar e NavItem"
            description="A página atual recebe aria-current. No modo rail o texto continua disponível para leitor de tela."
            code={`
<nav class="mo-navbar" aria-label="Principal">
  <ul class="mo-navbar__items">
    <li><NavItem href="/" icon={<Icone />} current>Início</NavItem></li>
    <li><NavItem href="/jornada" icon={<Icone />} count={3}>Jornada</NavItem></li>
  </ul>
</nav>
`}
          >
            <div className="docs__row" style={{ alignItems: 'stretch' }}>
              <nav className="mo-navbar" aria-label="Exemplo de navegação" style={{ height: 'auto' }}>
                <ul className="mo-navbar__items">
                  <li>
                    <NavItem href="#navegacao" icon={<Icon d={icons.home} />} current>
                      Início
                    </NavItem>
                  </li>
                  <li>
                    <NavItem href="#navegacao" icon={<Icon d={icons.book} />} count={3}>
                      Jornada
                    </NavItem>
                  </li>
                  <li>
                    <NavItem href="#navegacao" icon={<Icon d={icons.chat} />}>
                      1:1s
                    </NavItem>
                  </li>
                </ul>
              </nav>
              <nav className="mo-navbar mo-navbar--rail" aria-label="Exemplo de navegação recolhida" style={{ height: 'auto' }}>
                <ul className="mo-navbar__items">
                  <li>
                    <NavItem href="#navegacao" icon={<Icon d={icons.home} />} current rail>
                      Início
                    </NavItem>
                  </li>
                  <li>
                    <NavItem href="#navegacao" icon={<Icon d={icons.book} />} rail>
                      Jornada
                    </NavItem>
                  </li>
                </ul>
              </nav>
            </div>
          </Example>
          <Example
            title="Breadcrumb, Pagination e Accordion"
            description="Só CSS sobre HTML semântico. O acordeão usa details e summary."
            code={`
<nav aria-label="Você está em"><ol class="mo-breadcrumb">
  <li><a href="/">Início</a></li><li><span aria-current="page">Jornada</span></li>
</ol></nav>

<details class="mo-accordion__item" name="faq">
  <summary class="mo-accordion__header">Pergunta</summary>
  <div class="mo-accordion__content">Resposta</div>
</details>
`}
          >
            <nav aria-label="Você está em">
              <ol className="mo-breadcrumb">
                <li>
                  <a href="#navegacao">Início</a>
                </li>
                <li>
                  <a href="#navegacao">Projetos</a>
                </li>
                <li>
                  <span aria-current="page">Pessoas do projeto</span>
                </li>
              </ol>
            </nav>
            <nav aria-label="Páginas">
              <ul className="mo-pagination">
                {[1, 2, 3].map((page) => (
                  <li key={page}>
                    <a className="mo-pagination__item" href="#navegacao" aria-current={page === 1 ? 'page' : undefined} aria-label={`Página ${page}`}>
                      {page}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mo-accordion">
              {['O que é o Guia de Bordo?', 'Como funcionam os marcos?'].map((question) => (
                <details className="mo-accordion__item" name="faq" key={question}>
                  <summary className="mo-accordion__header">{question}</summary>
                  <div className="mo-accordion__content">Texto de exemplo para a resposta.</div>
                </details>
              ))}
            </div>
          </Example>
          <Example
            title="Menu"
            description="Abre com clique ou seta para baixo, fecha no Esc e no clique fora, e devolve o foco ao gatilho."
            code={`<Menu label="Ações" items={[{ id: 'editar', label: 'Editar', onSelect: editar }]} />`}
          >
            <div className="docs__row" style={{ minHeight: '9rem', alignItems: 'flex-start' }}>
              <Menu
                label="Ações"
                items={[
                  { id: 'editar', label: 'Editar' },
                  { id: 'duplicar', label: 'Duplicar' },
                  { id: 'arquivar', label: 'Arquivar', disabled: true },
                ]}
              />
            </div>
          </Example>
        </section>

        <section className="docs__group" id="feedback">
          <h2 className="mo-text-h1">Feedback</h2>
          <Example
            title="Alert"
            description="Perigo e atenção interrompem o leitor de tela (role alert); os outros esperam a vez (role status)."
            code={`<Alert tone="success" title="Semana confirmada">Seus 1:1s já estão na agenda.</Alert>`}
          >
            {(['info', 'success', 'warning', 'danger', 'ai'] as const).map((tone) => (
              <Alert key={tone} tone={tone} title={`Tom ${tone}`} role="note" onClose={tone === 'info' ? () => undefined : undefined}>
                Mensagem curta que explica o que aconteceu e o que fazer.
              </Alert>
            ))}
          </Example>
          <Example
            title="Progress, Spinner e Skeleton"
            code={`
<Progress value={60} aria-label="Jornada concluída" />
<Spinner label="Carregando" />
<Skeleton shape="title" />
`}
          >
            <div className="docs__stack">
              <Progress value={60} aria-label="Jornada concluída" />
              <Progress value={25} tone="accent" size="sm" aria-label="Marcos concluídos" />
              <div className="docs__row">
                <Spinner size="sm" label="Carregando" />
                <Spinner />
                <Spinner size="lg" tone="neutral" />
              </div>
              <Skeleton shape="title" style={{ width: '10rem' }} />
              <Skeleton />
              <Skeleton style={{ width: '70%' }} />
            </div>
          </Example>
          <Example
            title="Tooltip e Badge"
            description="A dica aparece no hover e no foco, e some com Esc."
            code={`
<Tooltip content="Cria uma tarefa nova"><Button iconOnly aria-label="Adicionar">+</Button></Tooltip>
<Badge tone="success" dot>Ativo</Badge>
`}
          >
            <div className="docs__row" style={{ paddingTop: 'var(--mo-space-32)' }}>
              <Tooltip content="Cria uma tarefa nova">
                <Button variant="secondary" iconOnly aria-label="Adicionar">
                  <Icon d={icons.plus} />
                </Button>
              </Tooltip>
              {(['neutral', 'brand', 'success', 'warning', 'danger', 'info', 'ai'] as const).map((tone) => (
                <Badge key={tone} tone={tone} dot>
                  {tone}
                </Badge>
              ))}
            </div>
            <div className="docs__row">
              {(['neutral', 'brand', 'success', 'warning', 'danger', 'info', 'ai'] as const).map((tone) => (
                <Badge key={tone} tone={tone} solid size="sm">
                  {tone}
                </Badge>
              ))}
            </div>
          </Example>
          <Example
            title="Dialog"
            description="Usa o dialog nativo: foco preso, Esc fecha e o foco volta para quem abriu."
            code={`
<Dialog open={aberto} onClose={fechar} title="Remover pessoa?" description="Essa ação não pode ser desfeita."
  footer={<><Button variant="secondary" onClick={fechar}>Cancelar</Button><Button variant="danger">Remover</Button></>}>
  …
</Dialog>
`}
          >
            <div className="docs__row">
              <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                Abrir diálogo
              </Button>
            </div>
            <Dialog
              open={dialogOpen}
              onClose={() => setDialogOpen(false)}
              title="Remover pessoa do projeto?"
              description="Ela perde o acesso à jornada. Essa ação não pode ser desfeita."
              size="sm"
              footer={
                <>
                  <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button variant="danger" onClick={() => setDialogOpen(false)}>
                    Remover
                  </Button>
                </>
              }
            />
          </Example>
          <Example title="Empty state" code={`<EmptyState title="Nada por aqui ainda" description="…" actions={<Button>Adicionar</Button>} />`}>
            <EmptyState
              icon={<Icon d={icons.inbox} />}
              title="Nenhuma prioridade para hoje"
              description="Quando o assistente sugerir algo, aparece aqui."
              actions={<Button variant="secondary">Ver a semana</Button>}
            />
          </Example>
        </section>

        <section className="docs__group" id="dados">
          <h2 className="mo-text-h1">Dados e conteúdo</h2>
          <Example
            title="Card, Tile e StatCard"
            description="O tile lilás usa texto escuro: no Figma o número é branco sobre lilás (2,3:1) e não passa em contraste."
            code={`
<Card variant="glass">…</Card>
<Tile label="Jornada" value="26" status="dia de 90" />
<Tile tone="lilac" label="Marcos" value="3" status="de 6 concluídos" />
<StatCard label="Progresso" value="72%" delta="+8%" />
`}
          >
            <div className="docs__grid">
              <Tile label="Jornada" value="26" status="dia de 90" icon={<Icon d={icons.arrow} />} />
              <Tile tone="lilac" label="Marcos" value="3" status="de 6 concluídos" icon={<Icon d={icons.arrow} />} />
              <Tile tone="inverse" label="1:1s" value="2" status="esta semana" />
              <Tile tone="surface" label="Tarefas" value="5" status="para hoje" />
            </div>
            <div className="docs__grid">
              <StatCard label="Progresso" value="72%" delta="+8% na semana" icon={<Icon d={icons.spark} />} />
              <StatCard label="Atrasos" value="4" delta="-2 na semana" deltaDirection="down" compact />
            </div>
            <div className="docs__grid">
              {(['glass', 'subtle', 'inverse', 'accent'] as const).map((variant) => (
                <Card key={variant} variant={variant}>
                  <span className="mo-card__title">Card {variant}</span>
                  <span className="mo-card__description">Texto de apoio do card.</span>
                </Card>
              ))}
              <button className="mo-card mo-card--interactive" aria-pressed="false">
                <span className="mo-card__title">Card clicável</span>
                <span className="mo-card__description">Passe o mouse ou use o Tab.</span>
              </button>
            </div>
          </Example>
          <Example
            title="Section e List"
            code={`
<Section title="Prioridades de hoje" description="3 de 5" actions={<Button size="sm">Adicionar</Button>}>
  <ul class="mo-list"><li class="mo-list__item">…</li></ul>
</Section>
`}
          >
            <Section title="Prioridades de hoje" description="Escolhidas pelo seu agente" headingLevel={4} actions={<Button size="sm">Adicionar</Button>}>
              <ul className="mo-list">
                {[
                  ['Assistir ao vídeo de boas-vindas', 'Marco · até D5', 'Agora', 'brand'],
                  ['Ouvir: o que muda quando você vira líder', 'Áudio do dia · 4 min', 'Ouvir', 'warning'],
                ].map(([title, meta, tag, tone]) => (
                  <li className="mo-list__item" key={title}>
                    <div className="mo-list__content">
                      <span className="mo-list__title">{title}</span>
                      <span className="mo-list__description">{meta}</span>
                    </div>
                    <div className="mo-list__trailing">
                      <Badge tone={tone as 'brand'} size="sm" dot>
                        {tag}
                      </Badge>
                      <Button variant="secondary" size="sm">
                        Abrir
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          </Example>
          <Example
            title="Table e Avatar"
            description="Tabela nativa. Em telas estreitas o miolo rola na horizontal e é alcançável pelo teclado."
            code={`
<div class="mo-table-container">
  <div class="mo-table-container__scroll" tabindex="0" role="region" aria-label="Pessoas do projeto">
    <table class="mo-table">…</table>
  </div>
</div>
`}
          >
            <div className="mo-table-container">
              <div className="mo-table-container__toolbar">
                <Input size="sm" placeholder="Buscar pessoa" aria-label="Buscar pessoa" style={{ maxWidth: '16rem' }} />
                <Button size="sm">Adicionar pessoa</Button>
              </div>
              <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label="Pessoas do projeto">
                <table className="mo-table">
                  <thead>
                    <tr>
                      <th scope="col">Nome</th>
                      <th scope="col">Cargo</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="mo-table__num">
                        Progresso
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Ana Souza', 'Head de Produto', 72],
                      ['Bruno Lima', 'Designer', 45],
                      ['Carla Dias', 'Engenheira', 90],
                    ].map(([name, role, progress], index) => (
                      <tr key={name} aria-selected={index === 1 || undefined}>
                        <td>
                          <span className="mo-table__cell-content">
                            <Avatar name={String(name)} size="sm" /> {name}
                          </span>
                        </td>
                        <td>{role}</td>
                        <td>
                          <Badge tone="success" size="sm" dot>
                            Ativo
                          </Badge>
                        </td>
                        <td className="mo-table__num">{progress}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mo-table-container__footer">Mostrando 1 a 3 de 48</div>
            </div>
            <div className="docs__row">
              {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
                <Avatar key={size} name="Ana Souza" size={size} />
              ))}
            </div>
          </Example>
        </section>

        <section className="docs__group" id="ia">
          <h2 className="mo-text-h1">IA</h2>
          <Example
            title="AiPrompt e ChatMessage"
            description="Enter envia, Shift+Enter quebra linha. Enquanto gera, o campo fica com aria-busy."
            code={`
<ul class="mo-chat__messages">
  <ChatMessage author="agent" authorLabel="Assistente">Bom dia, Ana.</ChatMessage>
  <ChatMessage author="user" authorLabel="Você">O que tenho hoje?</ChatMessage>
</ul>
<AiPrompt label="Pergunte ao seu agente" placeholder="Pergunte ao seu agente…" onSubmit={enviar} />
`}
          >
            <div className="mo-chat">
              <ul className="mo-chat__messages" aria-live="polite">
                <ChatMessage author="system">Hoje</ChatMessage>
                <ChatMessage author="agent" authorLabel="Assistente" avatar={<Icon d={icons.spark} />} meta="07:30">
                  Bom dia, Ana. Cinco coisas precisam de você hoje.
                </ChatMessage>
                {asked.map((text, index) => (
                  <ChatMessage key={index} author="user" authorLabel="Você">
                    {text}
                  </ChatMessage>
                ))}
              </ul>
              <AiPrompt label="Pergunte ao seu agente" placeholder="Pergunte ao seu agente…" onSubmit={(value) => setAsked((all) => [...all, value])} />
            </div>
          </Example>
        </section>

        <section className="docs__group" id="comportamento">
          <h2 className="mo-text-h1">Comportamento</h2>
          <p className="docs__lead">
            O equivalente às diretivas em React: hooks que devolvem props (ARIA, teclado, foco) para você espalhar em qualquer marcação. O CSS
            lê esses atributos, então visual e comportamento ficam separados.
          </p>
          <Example
            title="Hooks disponíveis"
            code={`
// Abas com a sua marcação
const tabs = useTabs({ defaultValue: 'a' });
<div class="mo-tabs" {...tabs.getListProps()}>
  <button class="mo-tabs__tab" {...tabs.getTabProps('a')}>A</button>
</div>
<div {...tabs.getPanelProps('a')}>…</div>

useDialog({ open, onClose })   // <dialog> nativo ligado ao estado
useMenu()                      // menu suspenso: abrir, fechar, setas, clique fora
useTooltip()                   // aria-describedby e Esc
useRovingFocus({ itemSelector }) // setas, Home e End em qualquer lista
useTheme('light')              // data-theme
`}
          >
            <div className="mo-table-container">
              <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label="Atributos que o CSS lê">
                <table className="mo-table mo-table--compact">
                  <thead>
                    <tr>
                      <th scope="col">Atributo</th>
                      <th scope="col">Efeito no CSS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['aria-selected="true"', 'Aba, linha de tabela ou card selecionado'],
                      ['aria-current="page"', 'Item de navegação, breadcrumb e paginação atuais'],
                      ['aria-pressed="true"', 'Chip e item segmentado ligados'],
                      ['aria-expanded="true"', 'Gatilho de menu aberto'],
                      ['aria-invalid="true"', 'Campo com erro'],
                      ['aria-busy="true"', 'Botão ou prompt carregando'],
                      ['disabled / aria-disabled="true"', 'Desabilitado'],
                      ['data-theme', 'Tema claro, escuro ou automático'],
                    ].map(([attribute, effect]) => (
                      <tr key={attribute}>
                        <td>
                          <code>{attribute}</code>
                        </td>
                        <td>{effect}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Example>
        </section>
      </main>
    </div>
  );
}
