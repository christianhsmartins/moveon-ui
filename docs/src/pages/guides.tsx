import { Button } from '../../../src/react';
import { Code, CodeBlock, DataTable, api } from '../ui';
import { cssVar, tokens } from './foundations';
import { example, section, tableSection, type Page } from './model';

const code = (label: string, text: string) => <CodeBlock samples={[{ label, code: text.trim() }]} />;

const ATTRIBUTES: [string, string][] = [
  ['aria-selected="true"', 'Aba, linha de tabela ou card selecionado.'],
  ['aria-current="page"', 'Item de navegação, breadcrumb e paginação atuais.'],
  ['aria-pressed="true"', 'Chip, card e item segmentado ligados.'],
  ['aria-expanded="true"', 'Gatilho de menu aberto.'],
  ['aria-invalid="true"', 'Campo com erro.'],
  ['aria-busy="true"', 'Botão ou prompt carregando.'],
  ['disabled, aria-disabled="true"', 'Desabilitado.'],
  ['data-theme', 'Tema claro, escuro ou do sistema.'],
];

export const guias: Page[] = [
  {
    slug: 'instalacao',
    title: 'Instalação',
    description: 'Como instalar o pacote e carregar o CSS, com ou sem React.',
    icon: 'download',
    meta: 'Guia',
    keywords: 'npm install import css sass scss pacote',
    sections: [
      section(
        'Instalar',
        'O pacote traz o CSS pronto, os arquivos Sass, os componentes React e os tokens em JSON.',
        <>
          {code('Terminal', 'npm install @moveon/ui')}
          <p className="docs-note">
            Enquanto a primeira versão não é publicada, gere o pacote com <Code>npm run build && npm pack</Code> e instale o arquivo <Code>.tgz</Code>.
          </p>
        </>,
      ),
      section(
        'Carregar o CSS',
        'Uma vez, na entrada do app. Tudo de uma vez ou só o que a tela usa.',
        <>
          {code('TSX', "// Tudo de uma vez\nimport '@moveon/ui/styles.css';")}
          {code('TSX', "// Ou por partes: tokens e base sempre, e um arquivo por componente\nimport '@moveon/ui/tokens.css';\nimport '@moveon/ui/base.css';\nimport '@moveon/ui/css/button.css';")}
        </>,
      ),
      section(
        'Usar',
        'As mesmas classes servem em React e em HTML puro.',
        <>
          {code('TSX', "import { Button, Field, Input } from '@moveon/ui';\n\n<Field label=\"E-mail\">\n  <Input type=\"email\" />\n</Field>\n<Button>Salvar</Button>")}
          {code('HTML', '<button class="mo-button mo-button--primary" type="button">Salvar</button>\n<label class="mo-switch"><input type="checkbox" role="switch" /> Receber lembretes</label>')}
        </>,
      ),
      section(
        'Sass',
        'A API Sass expõe token(), text-style(), down() e os demais mixins. Não é obrigatória: o CSS pronto funciona sozinho.',
        code('SCSS', "@use '@moveon/ui/scss' as mo;\n\n.minha-tela {\n  padding: mo.token('space/24');\n  @include mo.text-style(h2);\n\n  @include mo.down(mobile) {\n    padding: mo.token('space/16');\n  }\n}"),
      ),
      tableSection('O que vem no pacote', 'Cada entrada pode ser importada separadamente.', ['Import', 'Conteúdo'], [
        [<Code>@moveon/ui</Code>, 'Componentes e hooks React (ESM, CJS e tipos).'],
        [<Code>@moveon/ui/styles.css</Code>, 'Todo o CSS: tokens, base e componentes.'],
        [<Code>@moveon/ui/tokens.css</Code>, 'Só as custom properties, nos dois temas.'],
        [<Code>@moveon/ui/base.css</Code>, 'Reset leve e utilitários de texto.'],
        [<Code>@moveon/ui/css/*.css</Code>, 'Um arquivo por grupo de componentes.'],
        [<Code>@moveon/ui/scss</Code>, 'API Sass: função token() e mixins.'],
        [<Code>@moveon/ui/tokens.json</Code>, 'Os tokens em JSON, para ferramentas.'],
      ]),
    ],
  },
  {
    slug: 'temas',
    title: 'Temas',
    description: 'Claro, escuro e do sistema, por um atributo no HTML.',
    icon: 'moon',
    meta: 'Guia',
    keywords: 'dark mode escuro claro data-theme useTheme',
    sections: [
      section(
        'Como funciona',
        'O tema é o atributo data-theme. Vale para a página inteira ou só para um trecho.',
        code('HTML', '<html data-theme="light">  <!-- light, dark ou auto (segue o sistema) -->\n\n<section data-theme="dark">Só este trecho no escuro.</section>'),
      ),
      section(
        'Em React',
        'useTheme aplica o atributo. Ele não grava nada no navegador: quem decide se e onde guardar a preferência é o app.',
        code('TSX', "const { theme, setTheme, toggle } = useTheme('light');\n\n<Switch label=\"Tema escuro\" checked={theme === 'dark'} onChange={toggle} />"),
      ),
      example({
        title: 'Um trecho em cada tema',
        description: 'Os mesmos componentes, lado a lado.',
        layout: 'grid',
        preview: (
          <>
            <div data-theme="light" className="docs-theme-sample">
              <span className="mo-text-medium-bold">Claro</span>
              <Button size="sm">Ação</Button>
            </div>
            <div data-theme="dark" className="docs-theme-sample">
              <span className="mo-text-medium-bold">Escuro</span>
              <Button size="sm">Ação</Button>
            </div>
          </>
        ),
      }),
      tableSection('Regras', 'Para o tema funcionar em telas novas.', ['Tema', 'Regra'], [
        ['Cores', 'Use tokens de tema, nunca um valor fixo nem um primitivo de cor.'],
        ['Contraste', 'Os dois temas passam em WCAG AA. Confira combinações novas com npm run check:contrast.'],
        ['Imagens', 'Ícones herdam a cor do texto (currentColor) e acompanham o tema.'],
      ]),
    ],
  },
  {
    slug: 'comportamento',
    title: 'Comportamento',
    description: 'Hooks que cuidam de teclado, foco e ARIA, separados do visual.',
    icon: 'bolt',
    meta: 'Guia',
    keywords: 'hooks diretivas aria teclado foco useTabs useDialog useMenu useTooltip',
    sections: [
      tableSection('A ideia', 'É o equivalente em React às diretivas: o comportamento é aplicado a qualquer marcação.', ['Camada', 'Responsabilidade'], [
        ['CSS', 'Todo o visual, incluindo os estados. Lê atributos ARIA e data-*.'],
        ['Hook', 'Devolve props (ARIA, teclado, foco) para espalhar nos elementos.'],
        ['Componente React', 'Atalho: junta a marcação, as classes e o hook.'],
      ]),
      section(
        'Hooks',
        'Cada um resolve um padrão de interação.',
        <DataTable label="Hooks" head={['Hook', 'O que faz']} rows={Object.entries(api.hooks).map(([name, hook]) => [<Code>{name}()</Code>, hook.doc || '—'])} />,
      ),
      section(
        'Exemplo',
        'As abas com marcação própria, usando só o hook e as classes.',
        code(
          'TSX',
          "const tabs = useTabs({ defaultValue: 'hoje' });\n\n<div className=\"mo-tabs\" aria-label=\"Período\" {...tabs.getListProps()}>\n  <button className=\"mo-tabs__tab\" {...tabs.getTabProps('hoje')}>Hoje</button>\n  <button className=\"mo-tabs__tab\" {...tabs.getTabProps('semana')}>Semana</button>\n</div>\n<div className=\"mo-tabs__panel\" {...tabs.getPanelProps('hoje')}>Prioridades de hoje.</div>",
        ),
      ),
      tableSection('Atributos que o CSS lê', 'O estado fica no HTML, onde o leitor de tela também enxerga.', ['Atributo', 'Efeito'], ATTRIBUTES.map(([attribute, effect]) => [<Code>{attribute}</Code>, effect])),
    ],
  },
  {
    slug: 'tokens',
    title: 'Tokens',
    description: 'As três camadas de tokens e como atualizar a partir do design.',
    icon: 'layers',
    meta: 'Guia',
    keywords: 'tokens figma variaveis custom properties atualizar',
    sections: [
      tableSection('Camadas', 'Os nomes são os mesmos do arquivo de design.', ['Camada', 'Quantos', 'Exemplo', 'Quando usar'], [
        ['Primitivos', Object.keys(tokens.primitives).length, <Code>{cssVar('color/primary/500')}</Code>, 'Só para compor os outros.'],
        ['Tema', Object.keys(tokens.themes).length, <Code>{cssVar('brand/default')}</Code>, 'Cores em qualquer tela. Mudam com o tema.'],
        ['Componente', Object.keys(tokens.components).length, <Code>{cssVar('button/md/h')}</Code>, 'Medidas de um componente. Mudam por breakpoint.'],
      ]),
      section(
        'Atualizar a partir do design',
        'Os arquivos em tokens/ são a fonte. O CSS é gerado a partir deles.',
        code('Terminal', '# 1. Edite tokens/*.tokens com os valores novos\n# 2. Gere o CSS e confira o contraste\nnpm run tokens\nnpm run check:contrast\n# 3. Veja o resultado\nnpm run docs'),
      ),
      tableSection('Arquivos', 'Uma linha por token, no formato nome = valor.', ['Arquivo', 'Conteúdo'], [
        [<Code>tokens/primitives.tokens</Code>, 'Cores, espaços, tamanhos, raios e demais valores de base.'],
        [<Code>tokens/themes.tokens</Code>, 'Tokens de tema: valor no claro e no escuro.'],
        [<Code>tokens/typography.tokens</Code>, 'Estilos de texto.'],
        [<Code>tokens/components.tokens</Code>, 'Tokens de componente, com um valor por modo (desktop, tablet, mobile).'],
        [<Code>tokens/overrides.tokens</Code>, 'Ajustes de acessibilidade aplicados por cima do design, cada um com o motivo.'],
      ]),
    ],
  },
  {
    slug: 'dados',
    title: 'Dados da API',
    description: 'Como a tela entrega os dados aos componentes: estado da busca, ordenação, página, ações e exportação.',
    icon: 'layers',
    meta: 'Guia',
    keywords: 'dados api estado loading vazio erro sem acesso ordenacao pagina cursor acoes exportar csv',
    sections: [
      section(
        'A regra',
        'Os componentes não buscam nem gravam. A tela chama a API, guarda a resposta e entrega o resultado nas propriedades; o componente avisa o que a pessoa pediu.',
        <p>
          Tabela, gráfico, número e lista recebem o mesmo <Code>state</Code>, com os mesmos valores. Assim a tela inteira reage do mesmo jeito a carregando, vazio e erro.
        </p>,
      ),
      tableSection('Estado dos dados', 'O valor de `state` em DataTable, Metric, ChartCard, BarChart, LineChart, Donut e BarList.', ['Estado', 'Quando', 'O que o componente mostra'], [
        [<Code>ready</Code>, 'Há dados.', 'O conteúdo.'],
        [<Code>loading</Code>, 'A primeira busca ainda não voltou.', 'Formas de carregamento no desenho do conteúdo.'],
        [<Code>no-data</Code>, 'Voltou vazio, sem filtro nem busca.', 'Estado vazio, com a ação de criar se houver.'],
        [<Code>no-results</Code>, 'Voltou vazio por causa de filtro ou busca.', 'Estado vazio com "Limpar filtros".'],
        [<Code>error</Code>, 'A chamada falhou.', 'Erro com "Tentar de novo" (onRetry).'],
        [<Code>no-access</Code>, 'O perfil não pode ver.', 'Aviso de permissão, sem "Tentar de novo".'],
        [<Code>unavailable</Code>, 'O recurso não existe ou está desligado.', 'Aviso neutro, sem "Tentar de novo".'],
      ]),
      section(
        'Da resposta para o estado',
        'dataStateOf faz a tradução: undefined é carregando, "forbidden" é sem acesso, null é erro e lista vazia é sem dados (ou nada encontrado, com filtro).',
        code(
          'TSX',
          "const [turmas, setTurmas] = useState<Turma[] | null | 'forbidden'>();\nconst filtrando = busca !== '' || Object.keys(filtros).length > 0;\n\n<DataTable\n  label=\"Turmas\"\n  columns={colunas}\n  rows={Array.isArray(turmas) ? turmas : []}\n  rowId={(row) => row.id}\n  rowLabel={(row) => row.nome}\n  state={dataStateOf(turmas, { filtered: filtrando })}\n  onRetry={buscar}\n/>",
        ),
      ),
      tableSection('Ordenação, página e busca', 'A tela guarda o valor, manda para a API e devolve a resposta. Busca, filtro e ordenação voltam para a página 1.', ['O quê', 'Formato', 'Onde'], [
        ['Ordenação', <Code>{"{ field, direction: 'asc' | 'desc' }"}</Code>, 'sort e onSortChange da DataTable. Lista vazia é sem ordenação.'],
        ['Página numerada', <Code>page, pageSize, total</Code>, 'Pagination. A primeira página é a 1.'],
        ['Página por cursor', <Code>mode="cursor", hasMore, onLoadMore</Code>, 'Pagination com "Carregar mais", quando a API não informa o total.'],
        ['Busca', <Code>onSearchChange</Code>, 'TableToolbar e FilterBar, já com a pausa na digitação.'],
        ['Filtros', <Code>filters, value, onValueChange</Code>, 'FilterBar e TableToolbar. Com a lista inteira na tela, applyFilters filtra no navegador.'],
      ]),
      tableSection('Ações', 'A mesma forma em ações de linha, ações em massa, ActionMenu e OfferCard.', ['Campo', 'O que faz'], [
        [<Code>id</Code>, 'Volta no aviso de que a pessoa escolheu a ação.'],
        [<Code>label, icon</Code>, 'Texto e ícone. O texto é o verbo da ação.'],
        [<Code>danger</Code>, 'Ação que apaga ou não tem volta: fica por último e em vermelho.'],
        [<Code>disabled</Code>, 'Fica à vista, travada. Quem não tem permissão não recebe a ação na lista.'],
      ]),
      section(
        'Exportar',
        'A barra da tabela avisa o formato pedido. A tela gera o arquivo com o que está filtrado, não só com a página à mostra.',
        code(
          'TSX',
          "const exportar = () =>\n  downloadText(\n    toCsv(encontradas, [\n      { header: 'Turma', value: (row) => row.nome },\n      { header: 'Pessoas', value: (row) => row.pessoas },\n    ]),\n    'turmas.csv',\n  );\n\n<TableToolbar exportFormats={['csv']} onExport={exportar} />",
        ),
      ),
      tableSection('Checklist', 'Confira antes de publicar a tela.', ['Item'], [
        ['Cada componente de dados recebe `state`, e a tela trata os sete valores.'],
        ['Vazio por filtro e vazio de verdade têm textos e ações diferentes.'],
        ['O erro tem "Tentar de novo"; sem acesso e indisponível não têm.'],
        ['Busca, filtro e ordenação voltam para a página 1.'],
        ['A ação destrutiva pede confirmação e fica por último.'],
      ]),
    ],
  },
];
