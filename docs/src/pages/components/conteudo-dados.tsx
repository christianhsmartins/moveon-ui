import { useState } from 'react';
import {
  AvatarGroup,
  Button,
  CodeBlock,
  CopyText,
  Counter,
  DataTable,
  DescriptionList,
  Kbd,
  Meter,
  Metric,
  Pagination,
  Price,
  Prose,
  Separator,
  SortableList,
  Sparkline,
  Status,
  TableToolbar,
  Timeline,
  Tree,
  applyFilters,
  moveItem,
  searchIn,
  sortBy,
  type FilterDefinition,
  type FilterValues,
  type SortRule,
  type TableColumn,
  type TableDensity,
  type TreeNode,
} from '../../../../src/react';
import { componentPage, type Page } from '../model';

interface Turma {
  id: string;
  nome: string;
  lider: string;
  cargo: string;
  status: string;
  progresso: number;
  pessoas: number;
  inicio: string;
  codigo: string;
}

const turmas: Turma[] = [
  { id: 't1', nome: 'Líderes de primeira viagem', lider: 'Ana Lima', cargo: 'Coordenadora', status: 'ativa', progresso: 72, pessoas: 18, inicio: '2026-10-05', codigo: 'LD-1042' },
  { id: 't2', nome: 'Gestão de times remotos', lider: 'Bruno Sá', cargo: 'Gerente', status: 'pausada', progresso: 35, pessoas: 9, inicio: '2026-11-12', codigo: 'GR-2210' },
  { id: 't3', nome: 'Feedback na prática', lider: 'Carla Nunes', cargo: 'Especialista', status: 'ativa', progresso: 100, pessoas: 24, inicio: '2026-08-20', codigo: 'FB-0931' },
  { id: 't4', nome: 'Metas do trimestre', lider: 'Diego Reis', cargo: 'Coordenador', status: 'encerrada', progresso: 100, pessoas: 12, inicio: '2026-06-01', codigo: 'MT-0417' },
  { id: 't5', nome: 'Primeiros 90 dias', lider: 'Elisa Prado', cargo: 'Gerente', status: 'ativa', progresso: 8, pessoas: 31, inicio: '2026-12-01', codigo: 'PD-3305' },
];

const colunas: TableColumn<Turma>[] = [
  { id: 'nome', header: 'Turma', sortable: true, detail: (row) => row.codigo },
  { id: 'lider', header: 'Líder', type: 'person', detail: (row) => row.cargo, hideable: true },
  { id: 'status', header: 'Situação', type: 'status', tones: { ativa: 'success', pausada: 'warning' }, labels: { ativa: 'Ativa', pausada: 'Pausada', encerrada: 'Encerrada' }, sortable: true },
  { id: 'progresso', header: 'Progresso', type: 'progress', hideable: true },
  { id: 'pessoas', header: 'Pessoas', type: 'number', sortable: true },
  { id: 'inicio', header: 'Início', type: 'date', sortable: true, hideable: true },
];

const filtrosTurma: FilterDefinition[] = [{ id: 'status', label: 'Situação', path: 'status', type: 'select', options: [{ label: 'Ativa', value: 'ativa' }, { label: 'Pausada', value: 'pausada' }, { label: 'Encerrada', value: 'encerrada' }] }];

function DataTableDemo() {
  const [sort, setSort] = useState<readonly SortRule[]>([{ field: 'nome', direction: 'asc' }]);
  const [selection, setSelection] = useState<readonly string[]>([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FilterValues>({});
  const [density, setDensity] = useState<TableDensity>('default');
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [page, setPage] = useState(1);
  const size = 3;
  const found = sortBy(applyFilters(searchIn(turmas, search, ['nome', 'lider', 'codigo']), filtrosTurma, filters), sort);
  const pages = Math.max(Math.ceil(found.length / size), 1);
  const current = Math.min(page, pages);
  return (
    <DataTable
      label="Turmas"
      columns={colunas}
      rows={found.slice((current - 1) * size, current * size)}
      rowId={(row) => row.id}
      rowLabel={(row) => row.nome}
      density={density}
      hiddenColumns={hidden}
      state={found.length ? 'ready' : 'no-results'}
      stateActions={() => (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setFilters({});
            setSearch('');
          }}
        >
          Limpar filtros
        </Button>
      )}
      sort={sort}
      onSortChange={setSort}
      selection={selection}
      onSelectionChange={setSelection}
      rowActions={[
        { id: 'editar', label: 'Editar', icon: 'edit' },
        { id: 'duplicar', label: 'Duplicar', icon: 'copy' },
        { id: 'encerrar', label: 'Encerrar', icon: 'trash', danger: true },
      ]}
      renderDetail={(row) => (
        <DescriptionList
          items={[
            { term: 'Código', value: row.codigo },
            { term: 'Pessoas', value: row.pessoas },
            { term: 'Líder', value: `${row.lider}, ${row.cargo}` },
          ]}
        />
      )}
      toolbar={
        <TableToolbar
          searchLabel="Buscar turma"
          onSearchChange={setSearch}
          filters={filtrosTurma}
          filterValue={filters}
          onFilterValueChange={setFilters}
          count={found.length}
          total={turmas.length}
          density={density}
          onDensityChange={setDensity}
          columns={colunas}
          hiddenColumns={hidden}
          onHiddenColumnsChange={setHidden}
          exportFormats={['csv']}
          selection={selection}
          bulkActions={[
            { id: 'pausar', label: 'Pausar' },
            { id: 'encerrar', label: 'Encerrar', danger: true },
          ]}
          onClearSelection={() => setSelection([])}
        />
      }
      footer={<Pagination page={current} onPageChange={setPage} pageSize={size} total={found.length} type="pages" />}
    />
  );
}

const dataTableCode = `const [sort, setSort] = useState<SortRule[]>([{ field: 'nome', direction: 'asc' }]);
const [selection, setSelection] = useState<string[]>([]);

const colunas: TableColumn<Turma>[] = [
  { id: 'nome', header: 'Turma', sortable: true },
  { id: 'lider', header: 'Líder', type: 'person', detail: (row) => row.cargo },
  { id: 'status', header: 'Situação', type: 'status', tones: { ativa: 'success', pausada: 'warning' } },
  { id: 'progresso', header: 'Progresso', type: 'progress' },
  { id: 'pessoas', header: 'Pessoas', type: 'number', sortable: true },
  { id: 'inicio', header: 'Início', type: 'date', sortable: true },
];

<DataTable
  label="Turmas"
  columns={colunas}
  rows={sortBy(turmas, sort)}
  rowId={(row) => row.id}
  rowLabel={(row) => row.nome}
  sort={sort}
  onSortChange={setSort}
  selection={selection}
  onSelectionChange={setSelection}
  rowActions={[{ id: 'editar', label: 'Editar', icon: 'edit' }]}
  renderDetail={(row) => <Detalhe turma={row} />}
  toolbar={<TableToolbar onSearchChange={buscar} count={12} total={340} selection={selection} bulkActions={acoes} />}
  footer={<Pagination page={page} onPageChange={setPage} total={340} type="pages" />}
/>`;

const arvore: TreeNode[] = [
  {
    id: 'trilhas',
    label: 'Trilhas',
    icon: 'folder',
    meta: 3,
    children: [
      { id: 'lideranca', label: 'Liderança', icon: 'folder', children: [{ id: 'feedback', label: 'Feedback', icon: 'file' }, { id: 'delegacao', label: 'Delegação', icon: 'file' }] },
      { id: 'resultado', label: 'Resultado', icon: 'folder', children: [{ id: 'metas', label: 'Metas', icon: 'file' }] },
      { id: 'cultura', label: 'Cultura', icon: 'file' },
    ],
  },
  { id: 'arquivo', label: 'Arquivo', icon: 'folder', children: [{ id: 'antigas', label: 'Turmas de anos anteriores', icon: 'file' }] },
];

function SortableDemo() {
  const [items, setItems] = useState([
    { id: 'a', title: 'Boas-vindas', description: 'Vídeo de 5 minutos' },
    { id: 'b', title: 'Conhecer o time', description: 'Roteiro de conversas' },
    { id: 'c', title: 'Primeiro combinado', description: 'Metas dos 30 dias' },
    { id: 'd', title: 'Revisão do mês', description: 'Checkpoint com a liderança' },
  ]);
  return <SortableList label="Ordem dos módulos" items={items} onMove={(move) => setItems((value) => moveItem(value, move))} />;
}

export const conteudoDados: Page[] = [
  componentPage({
    slug: 'data-table',
    title: 'Data table',
    description: 'Tabela de dados completa: busca, filtros, ordenação, seleção, ações, detalhe e paginação.',
    icon: 'layout',
    blocks: ['mo-table', 'mo-table-toolbar'],
    components: ['DataTable', 'TableToolbar'],
    rules: 'table',
    examples: [
      { title: 'Exemplo', layout: 'block', minHeight: '28rem', preview: <DataTableDemo />, code: dataTableCode },
      {
        title: 'Estados',
        description: 'O corpo troca as linhas pelo estado dos dados; cabeçalho e barra continuam no lugar.',
        layout: 'stack',
        preview: (
          <>
            <DataTable label="Turmas carregando" columns={colunas.slice(0, 4)} rows={[]} rowId={(row) => row.id} state="loading" skeletonRows={3} />
            <DataTable label="Turmas com erro" columns={colunas.slice(0, 4)} rows={[]} rowId={(row) => row.id} state="error" onRetry={() => undefined} />
          </>
        ),
      },
    ],
    related: [['conteudo/table', 'Table', 'A tabela simples, só com as classes, para dados estáticos.'], ['formularios/filter-bar', 'Filter bar', 'A mesma busca com filtros, fora de uma tabela.']],
  }),
  componentPage({
    slug: 'status',
    title: 'Status',
    description: 'Ponto colorido com texto, para a situação de um item.',
    icon: 'bell',
    blocks: ['mo-status'],
    components: ['Status'],
    examples: [
      {
        title: 'Exemplo',
        preview: (
          <>
            <Status tone="success">Ativa</Status>
            <Status tone="warning" shape="diamond">
              Atenção
            </Status>
            <Status tone="danger" shape="square">
              Bloqueada
            </Status>
            <Status shape="ring">Pausada</Status>
            <Status tone="info" pulse>
              Em andamento
            </Status>
          </>
        ),
      },
    ],
    related: [['conteudo/badge', 'Badge', 'Etiqueta com fundo, para categoria ou contagem.']],
  }),
  componentPage({
    slug: 'counter',
    title: 'Counter',
    description: 'Número pequeno junto de um ícone, aba ou item de menu.',
    icon: 'bell',
    blocks: ['mo-counter'],
    components: ['Counter'],
    examples: [
      {
        title: 'Exemplo',
        preview: (
          <>
            <Counter value={3} label="3 pendências" />
            <Counter value={12} tone="brand" label="12 novas" />
            <Counter value={128} tone="danger" label="Mais de 99 alertas" />
            <Counter dot tone="danger" label="Há novidades" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'separator',
    title: 'Separator',
    description: 'Linha que separa grupos de conteúdo, com ou sem rótulo. Inclui a tecla de atalho (kbd).',
    icon: 'ruler',
    blocks: ['mo-separator', 'mo-kbd'],
    components: ['Separator', 'Kbd'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <p>Antes da linha</p>
            <Separator />
            <p>Depois da linha</p>
            <Separator label="ou" />
            <p>
              Abra a busca com <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
            </p>
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'copy-text',
    title: 'Copy text',
    description: 'Valor técnico com botão de copiar.',
    icon: 'copy',
    blocks: ['mo-copy'],
    components: ['CopyText'],
    hooks: ['useClipboard'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <CopyText value="LD-1042" label="código da turma" />
            <CopyText type="field" value="https://exemplo.com/convite/8f2c1a" label="link do convite" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'code-block',
    title: 'Code block',
    description: 'Trecho de código com cabeçalho e botão de copiar.',
    icon: 'code',
    blocks: ['mo-code'],
    components: ['CodeBlock'],
    examples: [{ title: 'Exemplo', layout: 'stack', preview: <CodeBlock language="bash" code={'npm install @moveon/ui\nnpm run docs'} /> }],
  }),
  componentPage({
    slug: 'description-list',
    title: 'Description list',
    description: 'Pares de rótulo e valor, para o resumo de um registro.',
    icon: 'file',
    blocks: ['mo-dl'],
    components: ['DescriptionList'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <DescriptionList
            items={[
              { term: 'Turma', value: 'Líderes de primeira viagem' },
              { term: 'Início', value: '05/10/2026' },
              { term: 'Pessoas', value: '18' },
            ]}
          />
        ),
      },
      { title: 'Empilhada', layout: 'stack', preview: <DescriptionList layout="stacked" items={[{ term: 'Líder', value: 'Ana Lima' }, { term: 'Situação', value: <Status tone="success">Ativa</Status> }]} /> },
    ],
  }),
  componentPage({
    slug: 'timeline',
    title: 'Timeline',
    description: 'Eventos em ordem de tempo, com data, título e detalhe.',
    icon: 'motion',
    blocks: ['mo-timeline'],
    components: ['Timeline'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Timeline
            items={[
              { id: '1', title: 'Jornada iniciada', time: '05/10 às 09:00', tone: 'success', icon: 'check' },
              { id: '2', title: 'Primeiro encontro com o time', time: '12/10 às 14:30', description: 'Roteiro de conversas concluído com 6 pessoas.' },
              { id: '3', title: 'Checkpoint dos 30 dias', time: '04/11 às 10:00', tone: 'warning', description: 'Duas metas precisam de ajuste.' },
            ]}
          />
        ),
      },
    ],
  }),
  componentPage({
    slug: 'price',
    title: 'Price',
    description: 'Valor em dinheiro com período, preço anterior e desconto.',
    icon: 'type',
    blocks: ['mo-price'],
    components: ['Price'],
    examples: [
      {
        title: 'Exemplo',
        preview: (
          <>
            <Price amount={49.9} period="mês" />
            <Price amount={399} was={499} period="ano" discount size="lg" />
            <Price amount={0} prefix="A partir de" size="sm" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'meter',
    title: 'Meter',
    description: 'Quanto de um limite já foi usado, em uma barra com rótulo e número.',
    icon: 'ruler',
    blocks: ['mo-meter'],
    components: ['Meter'],
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: <Meter label="Vagas da turma" value={18} limit={24} unit="vagas" helper="Restam 6 vagas." /> },
      {
        title: 'Partes e alerta',
        layout: 'stack',
        preview: (
          <>
            <Meter label="Horas da jornada" limit={90} unit="h" segments={[{ id: 'a', label: 'Encontros', value: 32 }, { id: 'b', label: 'Estudo', value: 21 }, { id: 'c', label: 'Prática', value: 12 }]} />
            <Meter label="Armazenamento" value={46} limit={50} unit="GB" warnAt={80} />
          </>
        ),
      },
    ],
    related: [['feedback/progress', 'Progress', 'Andamento de uma tarefa, não o uso de um limite.']],
  }),
  componentPage({
    slug: 'metric',
    title: 'Metric',
    description: 'Um número de destaque com variação, contexto e tendência.',
    icon: 'type',
    blocks: ['mo-metric'],
    components: ['Metric'],
    hooks: ['useCountUp'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'grid',
        preview: (
          <>
            <Metric label="Jornadas concluídas" value={128} delta={12} deltaUnit="%" context="vs. mês anterior" series={[80, 92, 88, 104, 117, 128]} />
            <Metric label="Tempo até o primeiro combinado" value={9} unit="dias" delta={-2} goodWhen="down" context="vs. trimestre anterior" />
            <Metric label="Satisfação" state="loading" />
          </>
        ),
      },
    ],
    related: [['conteudo/stat-card', 'Stat card', 'O número dentro de um cartão com ícone.']],
  }),
  componentPage({
    slug: 'sparkline',
    title: 'Sparkline',
    description: 'Linha de tendência sem eixos, para caber ao lado de um número.',
    icon: 'motion',
    blocks: ['mo-sparkline'],
    components: ['Sparkline'],
    examples: [
      {
        title: 'Exemplo',
        preview: (
          <>
            <Sparkline values={[4, 6, 5, 8, 9, 12, 11, 14]} label="Encontros por semana em alta: de 4 para 14" />
            <Sparkline values={[14, 12, 13, 9, 8, 6]} tone="danger" area label="Faltas em queda: de 14 para 6" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'avatar-group',
    title: 'Avatar group',
    description: 'Pessoas em pilha, com o excedente em "+N".',
    icon: 'user',
    blocks: ['mo-avatar-group'],
    components: ['AvatarGroup'],
    examples: [
      {
        title: 'Exemplo',
        minHeight: '14rem',
        preview: (
          <AvatarGroup
            label="Pessoas da turma"
            max={3}
            people={[
              { id: '1', name: 'Ana Lima', detail: 'Coordenadora' },
              { id: '2', name: 'Bruno Sá', detail: 'Gerente' },
              { id: '3', name: 'Carla Nunes', detail: 'Especialista' },
              { id: '4', name: 'Diego Reis', detail: 'Coordenador' },
              { id: '5', name: 'Elisa Prado', detail: 'Gerente' },
            ]}
          />
        ),
      },
    ],
    related: [['conteudo/avatar', 'Avatar', 'Uma pessoa só.']],
  }),
  componentPage({
    slug: 'prose',
    title: 'Prose',
    description: 'Texto corrido com títulos, listas, citações e código já estilizados.',
    icon: 'type',
    blocks: ['mo-prose'],
    components: ['Prose'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Prose>
            <h2>Como conduzir o primeiro encontro</h2>
            <p>
              Comece ouvindo. Nos primeiros dias, <strong>perguntar</strong> vale mais do que orientar.
            </p>
            <ul>
              <li>O que está funcionando bem?</li>
              <li>O que atrapalha o trabalho hoje?</li>
            </ul>
            <blockquote>Quem chega escuta antes de mudar.</blockquote>
          </Prose>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'tree',
    title: 'Tree',
    description: 'Hierarquia navegável por teclado, com seleção única ou múltipla em cascata.',
    icon: 'sitemap',
    blocks: ['mo-tree'],
    components: ['Tree'],
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: <Tree label="Trilhas" nodes={arvore} defaultExpanded={['trilhas', 'lideranca']} defaultSelected="feedback" /> },
      {
        title: 'Seleção múltipla, linhas guia e ações',
        layout: 'stack',
        minHeight: '22rem',
        preview: <Tree label="Trilhas da turma" nodes={arvore} selectionMode="multiple" connectors size="sm" defaultExpanded={['trilhas', 'lideranca', 'resultado']} defaultChecked={['feedback']} actions={[{ id: 'renomear', label: 'Renomear', icon: 'edit' }, { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true }]} />,
      },
    ],
  }),
  componentPage({
    slug: 'sortable-list',
    title: 'Sortable list',
    description: 'Lista que a pessoa reordena arrastando pela alça, com as setas ou com os botões.',
    icon: 'layers',
    blocks: ['mo-sortable'],
    components: ['SortableList'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <SortableDemo />,
        code: `const [items, setItems] = useState(modulos);

<SortableList label="Ordem dos módulos" items={items} onMove={(move) => setItems((value) => moveItem(value, move))} />`,
      },
    ],
  }),
];
