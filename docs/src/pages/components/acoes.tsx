import { useState } from 'react';
import { Button, Chip, Field, Input, Link, Menu, buttonClassName } from '../../../../src/react';
import { href } from '../../lib/router';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

const VARIANTS = ['primary', 'secondary', 'ghost', 'ai', 'black', 'white', 'danger', 'success'] as const;
const menuItems = [
  { id: 'editar', label: 'Editar' },
  { id: 'duplicar', label: 'Duplicar' },
  { id: 'arquivar', label: 'Arquivar', disabled: true },
];

function ChipDemo() {
  const [selected, setSelected] = useState<Record<string, boolean>>({ Hoje: true });
  return (
    <>
      {['Hoje', 'Esta semana', 'Atrasadas'].map((label) => (
        <Chip key={label} selected={Boolean(selected[label])} onSelectedChange={(value) => setSelected((all) => ({ ...all, [label]: value }))}>
          {label}
        </Chip>
      ))}
    </>
  );
}

function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  const run = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };
  return (
    <Button loading={loading} onClick={run}>
      {loading ? 'Salvando' : 'Salvar'}
    </Button>
  );
}

export const acoes: Page[] = [
  componentPage({
    slug: 'button',
    title: 'Button',
    description: 'Dispara uma ação na página.',
    icon: 'bolt',
    blocks: ['mo-button', 'mo-button-group'],
    components: ['Button'],
    parts: { icon: 'Ícone antes ou depois do texto. O tamanho acompanha o do botão.', 'mo-button-group': 'Agrupa botões relacionados.' },
    examples: [
      { title: 'Exemplo', preview: <Button>Salvar</Button> },
      {
        title: 'Tipos',
        description: 'Um tipo por intenção: primary para a ação principal, secondary e ghost para as demais. O gradiente (ai) fica reservado para ações da IA.',
        preview: VARIANTS.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        )),
      },
      {
        title: 'Tamanhos',
        description: 'md é o padrão. No mobile a altura do md sobe para manter a área de toque.',
        preview: (
          <>
            <Button size="sm">Pequeno</Button>
            <Button>Médio</Button>
            <Button size="lg">Grande</Button>
          </>
        ),
      },
      {
        title: 'Estados',
        description: 'Hover, foco e pressionado vêm do CSS. Desabilitado e carregando são atributos.',
        preview: (
          <>
            <Button>Padrão</Button>
            <Button disabled>Desabilitado</Button>
            <Button loading>Salvando</Button>
          </>
        ),
      },
      {
        title: 'Formato',
        description: 'Com ícone, só ícone (sempre com aria-label) e largura total.',
        layout: 'stack',
        preview: (
          <>
            <div className="docs-row">
              <Button iconStart={<Icon name="plus" />}>Adicionar</Button>
              <Button variant="secondary" iconEnd={<Icon name="arrow-right" />}>
                Continuar
              </Button>
              <Button variant="secondary" iconOnly aria-label="Adicionar">
                <Icon name="plus" />
              </Button>
            </div>
            <Button block>Largura total</Button>
          </>
        ),
      },
      {
        title: 'Grupo de botões',
        description: 'Com --attached os itens ficam colados. Dê um nome ao grupo com aria-label.',
        preview: (
          <div className="mo-button-group mo-button-group--attached" role="group" aria-label="Período">
            <button type="button" className="mo-button mo-button--secondary">
              Dia
            </button>
            <button type="button" className="mo-button mo-button--secondary">
              Semana
            </button>
            <button type="button" className="mo-button mo-button--secondary">
              Mês
            </button>
          </div>
        ),
      },
      {
        title: 'Em uso: ações de formulário',
        description: 'A ação principal fica à direita e é a única primary da área.',
        layout: 'stack',
        preview: (
          <>
            <Field label="Nome do projeto">
              <Input placeholder="Ex.: Integração de líderes" />
            </Field>
            <div className="docs-row docs-row--end">
              <Button variant="secondary">Cancelar</Button>
              <Button>Salvar</Button>
            </div>
          </>
        ),
      },
      {
        title: 'Em uso: ação em andamento',
        description: 'Enquanto carrega, o botão mantém a largura, recebe aria-busy e ignora novos cliques.',
        preview: <LoadingDemo />,
        code: `
const [loading, setLoading] = useState(false);

<Button loading={loading} onClick={salvar}>
  {loading ? 'Salvando' : 'Salvar'}
</Button>`,
      },
      {
        title: 'Em uso: link com cara de botão',
        description: 'Para navegar, use <a> com as classes do botão. buttonClassName() monta as classes para você.',
        preview: (
          <a className={buttonClassName({ variant: 'secondary' })} href={href('guias/instalacao')}>
            Ver instalação
          </a>
        ),
        code: `
<a className={buttonClassName({ variant: 'secondary' })} href="/guias/instalacao">
  Ver instalação
</a>`,
      },
    ],
    usage: [
      ['Ação principal da tela', 'primary, uma por área.'],
      ['Ação secundária ao lado da principal', 'secondary.'],
      ['Ação de baixa ênfase ou em barra de ferramentas', 'ghost.'],
      ['Ação destrutiva (excluir, remover)', 'danger, com confirmação em um Dialog.'],
      ['Recurso de IA', 'ai. Não use o gradiente fora desse contexto.'],
      ['Navegar para outra página', 'Link, ou <a> com as classes do botão.'],
    ],
    a11y: [
      ['Elemento', '<button> nativo. <a class="mo-button"> só quando navega.'],
      ['Teclado', 'Tab foca; Enter e Espaço acionam.'],
      ['Só ícone', 'iconOnly exige aria-label e, de preferência, um Tooltip.'],
      ['Carregando', 'loading mantém o texto para o leitor de tela e aplica aria-busy.'],
      ['Desabilitado', 'disabled sai da ordem de foco. Explique o motivo perto do botão.'],
      ['Contraste', 'Texto e fundo de todos os tipos passam em AA nos dois temas.'],
    ],
    related: [
      ['acoes/link', 'Link', 'Navegação dentro de texto.'],
      ['acoes/menu', 'Menu', 'Uma ação que abre uma lista de opções.'],
      ['acoes/chip', 'Chip', 'Filtro que liga e desliga.'],
    ],
  }),

  componentPage({
    slug: 'link',
    title: 'Link',
    description: 'Leva a outra página, dentro de textos, tabelas e cards.',
    icon: 'arrow',
    blocks: ['mo-link'],
    components: ['Link'],
    examples: [
      { title: 'Exemplo', preview: <Link href={href('acoes/link')}>Ver jornada</Link> },
      {
        title: 'Tons',
        description: 'brand é o padrão. neutral acompanha a cor do texto ao redor.',
        preview: (
          <>
            <Link href={href('acoes/link')}>Tom brand</Link>
            <Link tone="neutral" href={href('acoes/link')}>
              Tom neutral
            </Link>
          </>
        ),
      },
      {
        title: 'Tamanhos',
        preview: (
          <>
            <Link href={href('acoes/link')}>Médio</Link>
            <Link size="sm" href={href('acoes/link')}>
              Pequeno
            </Link>
          </>
        ),
      },
      {
        title: 'Em uso: dentro de um texto',
        layout: 'block',
        preview: (
          <p className="mo-text-medium">
            Você concluiu 3 dos 6 marcos. <Link href={href('acoes/link')}>Ver os que faltam</Link> ou continue de onde parou.
          </p>
        ),
      },
    ],
    usage: [
      ['Ir para outra página ou seção', 'Link.'],
      ['Executar uma ação (salvar, abrir diálogo)', 'Button.'],
      ['Navegação principal do app', 'Navbar.'],
    ],
    a11y: [
      ['Elemento', '<a> com href. Sem href não é link e não recebe foco.'],
      ['Texto', 'Descreva o destino. Evite "clique aqui".'],
      ['Nova aba', 'Avise no texto quando o link abre em outra aba.'],
      ['Identificação', 'Sublinhado no hover e no foco: a cor não é o único sinal.'],
    ],
    related: [
      ['acoes/button', 'Button', 'Dispara uma ação na página.'],
      ['navegacao/breadcrumb', 'Breadcrumb', 'Mostra o caminho até a página atual.'],
    ],
  }),

  componentPage({
    slug: 'menu',
    title: 'Menu',
    description: 'Abre uma lista de ações a partir de um botão.',
    icon: 'menu',
    blocks: ['mo-menu'],
    components: ['Menu'],
    hooks: ['useMenu'],
    parts: { trigger: 'Botão que abre a lista. Recebe aria-expanded.', list: 'Lista flutuante com role="menu".', item: 'Cada ação, com role="menuitem".' },
    examples: [
      { title: 'Exemplo', minHeight: '11rem', preview: <Menu label="Ações" items={menuItems} /> },
      {
        title: 'Alinhamento',
        description: 'align="end" alinha a lista pela direita do gatilho, para menus no fim de uma linha.',
        minHeight: '11rem',
        layout: 'block',
        preview: (
          <div className="docs-row docs-row--end">
            <Menu label="Mais opções" align="end" items={menuItems} />
          </div>
        ),
      },
      {
        title: 'Gatilho com cara de botão',
        description: 'triggerClassName troca a aparência do gatilho.',
        minHeight: '11rem',
        preview: <Menu label="Exportar" triggerClassName={buttonClassName({ variant: 'secondary' })} items={[{ id: 'csv', label: 'Planilha (CSV)' }, { id: 'pdf', label: 'Documento (PDF)' }]} />,
      },
    ],
    usage: [
      ['Três ou mais ações secundárias sobre o mesmo item', 'Menu.'],
      ['Escolher um valor em um formulário', 'Select, dentro de um Field.'],
      ['Uma ou duas ações', 'Botões visíveis, sem menu.'],
    ],
    a11y: [
      ['Padrão', 'WAI-ARIA Menu Button: gatilho com aria-haspopup e aria-expanded.'],
      ['Teclado', 'Enter, Espaço ou seta para baixo abrem. Setas, Home e End andam entre os itens. Esc fecha.'],
      ['Foco', 'Ao fechar, o foco volta para o gatilho.'],
      ['Desabilitado', 'Itens desabilitados são pulados pelas setas.'],
    ],
    related: [
      ['acoes/button', 'Button', 'Uma única ação.'],
      ['formularios/input', 'Input e Select', 'Escolha de valor em formulário.'],
    ],
  }),

  componentPage({
    slug: 'chip',
    title: 'Chip',
    description: 'Filtro que liga e desliga.',
    icon: 'check',
    blocks: ['mo-chip'],
    components: ['Chip'],
    examples: [
      {
        title: 'Exemplo',
        preview: <ChipDemo />,
        code: `
const [selected, setSelected] = useState(false);

<Chip selected={selected} onSelectedChange={setSelected}>Hoje</Chip>`,
      },
      {
        title: 'Estados',
        description: 'Ligado é aria-pressed="true". O CSS lê o atributo.',
        preview: (
          <>
            <Chip>Desligado</Chip>
            <Chip selected>Ligado</Chip>
            <Chip disabled>Desabilitado</Chip>
          </>
        ),
      },
    ],
    usage: [
      ['Filtrar uma lista por um ou mais critérios', 'Chip.'],
      ['Escolher uma entre poucas visões', 'Tabs ou controle segmentado.'],
      ['Mostrar um status, sem interação', 'Badge.'],
    ],
    a11y: [
      ['Elemento', '<button> com aria-pressed.'],
      ['Teclado', 'Tab foca; Enter e Espaço alternam.'],
      ['Grupo', 'Envolva os chips em um elemento com role="group" e aria-label.'],
    ],
    related: [
      ['conteudo/badge', 'Badge', 'Status sem interação.'],
      ['navegacao/tabs', 'Tabs', 'Troca de visão.'],
    ],
  }),
];
