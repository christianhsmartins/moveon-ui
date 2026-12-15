// Fundamentos: tudo aqui é lido de tokens.json, o mesmo arquivo que gera o CSS.
import type { ReactNode } from 'react';
import tokensJson from '../../../src/styles/generated/tokens.json';
import { Code, CodeBlock, DataTable, useCssValues } from '../ui';
import { section, tableSection, type Page, type SectionSpec } from './model';

interface Tokens {
  primitives: Record<string, string>;
  themes: Record<string, { light: string; dark: string }>;
  typography: Record<string, Record<string, string>>;
  components: Record<string, string>;
  overrides: Record<string, { figma: string; code: string }>;
}
export const tokens = tokensJson as unknown as Tokens;

export const cssVar = (name: string) => `--mo-${name.replace(/\//g, '-')}`;
const primitives = (prefix: string) => Object.entries(tokens.primitives).filter(([name]) => name.startsWith(prefix));

function Swatches({ names }: { names: string[] }) {
  return (
    <div className="docs-swatches">
      {names.map((name) => (
        <div className="docs-swatch" key={name}>
          <span className="docs-swatch__color" style={{ background: `var(${cssVar(name)})` }} />
          <code>{name}</code>
        </div>
      ))}
    </div>
  );
}

function ThemeTable({ label, names }: { label: string; names: string[] }) {
  const values = useCssValues(names.map(cssVar));
  return (
    <DataTable
      label={label}
      head={['Token', 'Claro', 'Escuro', 'Valor agora']}
      rows={names.map((name) => [<Code>{cssVar(name)}</Code>, tokens.themes[name]?.light ?? '—', tokens.themes[name]?.dark ?? '—', values[cssVar(name)] || '—'])}
    />
  );
}

function LiveTable({ label, head, names, extra }: { label: string; head: string[]; names: string[]; extra?: (name: string) => ReactNode }) {
  const values = useCssValues(names.map(cssVar));
  return <DataTable label={label} head={head} rows={names.map((name) => [<Code>{cssVar(name)}</Code>, values[cssVar(name)] || '—', ...(extra ? [extra(name)] : [])])} />;
}

const THEME_GROUPS: [string, string, string[]][] = [
  ['Fundo', 'Do fundo da página às superfícies sobre ele.', ['bg']],
  ['Texto', 'Cor do texto por ênfase. Todas passam em AA sobre os fundos do tema.', ['text']],
  ['Borda', 'Divisórias e contorno de controles.', ['border']],
  ['Marca', 'A cor de ação e seleção.', ['brand', 'selected', 'cta']],
  ['IA', 'Reservada ao que vem do assistente.', ['ai']],
  ['Neutro', 'Fundos de controles neutros.', ['neutral']],
  ['Feedback', 'Sucesso, atenção, perigo e informação.', ['feedback']],
  ['Vidro e brilho', 'Superfícies translúcidas e efeitos de luz.', ['glass', 'glow', 'shadow']],
];

const themeSections: SectionSpec[] = THEME_GROUPS.map(([title, description, prefixes]) => {
  const names = Object.keys(tokens.themes).filter((name) => prefixes.includes(name.split('/')[0] ?? ''));
  return section(
    title,
    description,
    <>
      <Swatches names={names} />
      <ThemeTable label={`Tokens de ${title.toLowerCase()}`} names={names} />
    </>,
  );
});

const families = [...new Set(primitives('color/').map(([name]) => name.split('/')[1] ?? ''))];

const size = (value: string | undefined) => {
  const parts = (value ?? '').split(',').map((part) => part.split('/')[1] ?? part);
  return parts.length > 1 && new Set(parts).size > 1 ? `${parts[0]} · ${parts[1]} · ${parts[2]}\u00a0px` : `${parts[0]}\u00a0px`;
};

const EFFECTS = ['shadow-2', 'shadow-8', 'elevation-floating', 'elevation-overlay', 'glass-md', 'glow-primary', 'focus-ring'];
const GRADIENTS = ['ai', 'selected', 'tile-violet', 'tile-lilac', 'canvas'];

export const fundamentos: Page[] = [
  {
    slug: 'cores',
    title: 'Cores',
    description: 'Tokens de tema, claro e escuro, e a paleta primitiva que os compõe.',
    icon: 'palette',
    meta: `${Object.keys(tokens.themes).length} tokens de tema`,
    keywords: 'cor color tema contraste paleta',
    sections: [
      tableSection('Como usar', 'Use sempre os tokens de tema. Os primitivos existem para compor os outros.', ['Regra', 'Como'], [
        ['Tema primeiro', <>Em vez de <Code>--mo-color-primary-500</Code>, use <Code>--mo-brand-default</Code>: ele muda com o tema.</>],
        ['Pares', <>Texto e fundo andam juntos: <Code>--mo-text-on-brand</Code> sobre <Code>--mo-brand-default</Code>.</>],
        ['Em Sass', <><Code>mo.token('brand/default')</Code> devolve a custom property, com o nome igual ao do arquivo de design.</>],
        ['Contraste', <>Os pares são conferidos por <Code>npm run check:contrast</Code>. Combinações novas precisam entrar no script.</>],
      ]),
      ...themeSections,
      section(
        'Paleta primitiva',
        'As cores de base. Não mudam com o tema.',
        <div className="docs-stack docs-stack--lg">
          {families.map((family) => (
            <Swatches key={family} names={primitives(`color/${family}`).map(([name]) => name)} />
          ))}
        </div>,
      ),
      tableSection(
        'Ajustes de acessibilidade',
        'Onde o código diverge do arquivo de design para passar em WCAG AA. Corrigindo no design, a linha sai de tokens/overrides.tokens.',
        ['Token', 'No design (claro | escuro)', 'No código (claro | escuro)'],
        Object.entries(tokens.overrides).map(([name, value]) => [<Code>{name}</Code>, value.figma, value.code]),
      ),
    ],
  },
  {
    slug: 'tipografia',
    title: 'Tipografia',
    description: 'Família Inter e os estilos de texto.',
    icon: 'type',
    meta: `${Object.keys(tokens.typography).length} estilos`,
    keywords: 'fonte texto font inter titulo',
    sections: [
      section(
        'Estilos',
        'Cada estilo tem uma classe utilitária. Os de display diminuem no mobile.',
        <DataTable
          label="Estilos de texto"
          head={['Exemplo', 'Classe', 'Tamanho (desktop · tablet · mobile)', 'Linha', 'Peso']}
          rows={Object.entries(tokens.typography).map(([name, style]) => [
            <span className={`mo-text-${name}`}>Guia de liderança</span>,
            <Code>.mo-text-{name}</Code>,
            size(style['font-size']),
            size(style['line-height']),
            (style['font-weight'] ?? '').split('/')[1] ?? '—',
          ])}
        />,
      ),
      section(
        'Como usar',
        'Pela classe, no HTML, ou pelo mixin, no Sass.',
        <>
          <CodeBlock samples={[{ label: 'HTML', code: '<h1 class="mo-text-h1">Título da página</h1>\n<p class="mo-text-medium mo-text-secondary">Texto de apoio.</p>' }]} />
          <CodeBlock samples={[{ label: 'SCSS', code: "@use '@moveon/ui/scss' as mo;\n\n.titulo {\n  @include mo.text-style(h1);\n}" }]} />
        </>,
      ),
      tableSection('Regras', 'Para manter a leitura confortável.', ['Tema', 'Regra'], [
        ['Hierarquia', 'Um h1 por página. Não pule níveis de título.'],
        ['Tamanho mínimo', 'small (12 px) só para metadados. Texto de leitura usa medium ou large.'],
        ['Largura da linha', 'Parágrafos com até cerca de 75 caracteres por linha.'],
        ['Zoom', 'Os tamanhos estão em rem: o texto acompanha o zoom e a preferência do navegador.'],
      ]),
    ],
  },
  {
    slug: 'espacamento-e-tamanhos',
    title: 'Espaçamento e tamanhos',
    description: 'A escala de espaços e as medidas de controles e ícones.',
    icon: 'ruler',
    meta: `${primitives('space/').length + primitives('size/').length} tokens`,
    keywords: 'space size gap padding margem',
    sections: [
      section(
        'Espaçamento',
        'Para gap, padding e margem. Os valores estão em rem.',
        <div className="docs-scale">
          {primitives('space/')
            .filter(([, value]) => value !== '0')
            .map(([name, value]) => (
              <div key={name} className="docs-scale__row">
                <code>{cssVar(name)}</code>
                <span className="docs-scale__value">{value} px</span>
                <span className="docs-scale__bar" style={{ width: `var(${cssVar(name)})` }} />
              </div>
            ))}
        </div>,
      ),
      section('Tamanhos', 'Altura de controles, ícones e avatares.', <LiveTable label="Tamanhos" head={['Token', 'Valor agora']} names={primitives('size/').map(([name]) => name)} />),
      tableSection('Regras', 'Como escolher.', ['Situação', 'Recomendação'], [
        ['Dentro de um componente', 'Use o token do componente (ex.: --mo-button-gap). Ele já muda por breakpoint.'],
        ['Entre componentes', 'Use a escala de espaço: 8 e 16 para itens próximos, 24 e 32 entre blocos.'],
        ['Área de toque', 'Controles com pelo menos 40 px de altura no desktop e 48 px no mobile.'],
      ]),
    ],
  },
  {
    slug: 'raio-e-borda',
    title: 'Raio e borda',
    description: 'Arredondamento dos cantos e espessura das bordas.',
    icon: 'radius',
    meta: `${primitives('radius/').length + primitives('border-w/').length} tokens`,
    keywords: 'radius border canto arredondado',
    sections: [
      section(
        'Raio',
        'Seções usam 16, tiles 24 e botões o raio total (pílula).',
        <div className="docs-swatches">
          {primitives('radius/')
            .filter(([, value]) => value !== '0')
            .map(([name]) => (
              <div className="docs-swatch" key={name}>
                <span className="docs-swatch__shape" style={{ borderRadius: `var(${cssVar(name)})` }} />
                <code>{name}</code>
              </div>
            ))}
        </div>,
      ),
      section('Borda', 'Espessuras disponíveis.', <LiveTable label="Espessura de borda" head={['Token', 'Valor agora']} names={primitives('border-w/').map(([name]) => name)} />),
    ],
  },
  {
    slug: 'elevacao-e-efeitos',
    title: 'Elevação e efeitos',
    description: 'Sombras, vidro, brilho, anel de foco e gradientes.',
    icon: 'layers',
    meta: `${EFFECTS.length + GRADIENTS.length} efeitos`,
    keywords: 'sombra shadow glass gradiente focus',
    sections: [
      section(
        'Efeitos',
        'Aplicados com box-shadow.',
        <div className="docs-swatches">
          {EFFECTS.map((name) => (
            <div className="docs-swatch docs-swatch--wide" key={name}>
              <span className="docs-swatch__surface" style={{ boxShadow: `var(--mo-effect-${name})` }} />
              <code>--mo-effect-{name}</code>
            </div>
          ))}
        </div>,
      ),
      section(
        'Gradientes',
        'O gradiente de IA é reservado ao que vem do assistente. O de seleção marca abas e avatares.',
        <div className="docs-swatches">
          {GRADIENTS.map((name) => (
            <div className="docs-swatch docs-swatch--wide" key={name}>
              <span className="docs-swatch__surface" style={{ background: `var(--mo-gradient-${name})` }} />
              <code>--mo-gradient-{name}</code>
            </div>
          ))}
        </div>,
      ),
      section('Camadas', 'Ordem de empilhamento (z-index).', <LiveTable label="Camadas" head={['Token', 'Valor agora']} names={primitives('z/').map(([name]) => name)} />),
      tableSection('Regras', 'Como escolher.', ['Situação', 'Recomendação'], [
        ['Foco', <>Todo elemento interativo mostra <Code>--mo-effect-focus-ring</Code> em :focus-visible. Não remova.</>],
        ['Elemento flutuante', 'Menus e toasts usam elevation-floating. Diálogos usam elevation-overlay.'],
        ['Vidro', 'Só sobre o fundo da página, onde o desfoque tem o que mostrar.'],
      ]),
    ],
  },
  {
    slug: 'movimento',
    title: 'Movimento',
    description: 'Durações e curvas das transições.',
    icon: 'motion',
    meta: `${primitives('duration/').length + primitives('ease/').length} tokens`,
    keywords: 'animacao transicao duration ease motion',
    sections: [
      section('Duração', 'Em milissegundos.', <LiveTable label="Durações" head={['Token', 'Valor agora']} names={primitives('duration/').map(([name]) => name)} />),
      section('Curvas', 'standard serve para quase tudo.', <LiveTable label="Curvas" head={['Token', 'Valor agora']} names={primitives('ease/').map(([name]) => name)} />),
      tableSection('Regras', 'Para o movimento ajudar, sem distrair.', ['Tema', 'Regra'], [
        ['Padrão', 'Hover e foco em 150 ms. Abrir e fechar em 200 a 300 ms.'],
        ['Reduzir movimento', 'Com a preferência do sistema ativa, o CSS base reduz transições e animações a quase zero.'],
        ['Propósito', 'Anime para mostrar de onde algo veio ou o que mudou. Não anime por decoração.'],
      ]),
    ],
  },
  {
    slug: 'layout-e-breakpoints',
    title: 'Layout e breakpoints',
    description: 'Larguras de quebra e como os tokens mudam em cada uma.',
    icon: 'layout',
    meta: '3 modos',
    keywords: 'responsivo mobile tablet desktop grid breakpoint',
    sections: [
      tableSection('Modos', 'Os tokens de componente têm um valor por modo, como no arquivo de design.', ['Modo', 'Largura da janela', 'O que muda'], [
        ['desktop', 'a partir de 1024 px', 'Valores padrão.'],
        ['tablet', 'até 1023 px', 'Hoje é igual ao desktop. O modo existe para quando o design definir valores próprios.'],
        ['mobile', 'até 767 px', 'Controles mais altos, títulos de display menores e mais espaço para toque.'],
      ]),
      section(
        'Em Sass',
        'O mixin down() aplica estilos a partir de um modo para baixo.',
        <CodeBlock samples={[{ label: 'SCSS', code: "@use '@moveon/ui/scss' as mo;\n\n.tela {\n  padding: mo.token('space/24');\n\n  @include mo.down(mobile) {\n    padding: mo.token('space/16');\n  }\n}" }]} />,
      ),
      section('Larguras de referência', 'Primitivos de breakpoint.', <LiveTable label="Breakpoints" head={['Token', 'Valor agora']} names={primitives('bp/').map(([name]) => name)} />),
      tableSection('Regras', 'Para a tela funcionar em qualquer largura.', ['Tema', 'Regra'], [
        ['Refluxo', 'Nada de rolagem horizontal até 320 px de largura. Tabelas rolam dentro da própria moldura.'],
        ['Zoom', 'A página continua utilizável com zoom de 200%.'],
        ['Orientação', 'Não trave a tela em retrato ou paisagem.'],
      ]),
    ],
  },
];
