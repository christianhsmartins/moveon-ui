import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { readPath, type FilterDefinition, type FilterValues, type SortRule } from '../utils/filters';
import { Badge, type Tone } from './Badge';
import { CopyText, Status, type DataState, type StatusTone } from './Display';
import { FilterBar } from './Filters';
import { Icon, type IconName } from './Icon';
import { ActionMenu, Popover, type ActionItem } from './Popover';
import { Avatar } from './Surface';

export type CellType = 'text' | 'number' | 'currency' | 'bytes' | 'date' | 'status' | 'tag' | 'copy' | 'link' | 'person' | 'progress';
export type TableDensity = 'compact' | 'default' | 'comfortable';

export interface CellFormat {
  /** Tipo da célula. Sem valor, é texto. */
  type?: CellType;
  /** Formato de `date` (`date`, `datetime`, `time`) e de `number` (`integer`, `decimal`, `percent`). */
  format?: 'date' | 'datetime' | 'time' | 'integer' | 'decimal' | 'percent';
  /** Moeda de `currency`. */
  currency?: string;
  /** Idioma dos números e das datas. */
  locale?: string;
  /** O que aparece quando não há valor. */
  empty?: string;
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

/** Escreve o dado cru da API do jeito da célula: número, moeda, bytes ou data no idioma. Vazio vira travessão. */
export function formatCell(value: unknown, { type = 'text', format, currency = 'BRL', locale = 'pt-BR', empty = '—' }: CellFormat = {}): string {
  if (value === null || value === undefined || value === '') return empty;
  if (type === 'number') {
    const amount = Number(value);
    if (isNaN(amount)) return String(value);
    if (format === 'percent') return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(amount);
    return new Intl.NumberFormat(locale, format === 'decimal' ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: format === 'integer' ? 0 : 2 }).format(amount);
  }
  if (type === 'currency') {
    const amount = Number(value);
    return isNaN(amount) ? String(value) : new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  }
  if (type === 'bytes') {
    let amount = Number(value);
    if (isNaN(amount)) return String(value);
    let unit = 0;
    while (Math.abs(amount) >= 1024 && unit < UNITS.length - 1) {
      amount /= 1024;
      unit++;
    }
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: unit ? 1 : 0 }).format(amount)} ${UNITS[unit]}`;
  }
  if (type === 'date') {
    const text = String(value);
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    const date = value instanceof Date ? value : parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : new Date(value as string | number);
    if (isNaN(date.getTime())) return text;
    return new Intl.DateTimeFormat(locale, format === 'datetime' ? { dateStyle: 'short', timeStyle: 'short' } : format === 'time' ? { timeStyle: 'short' } : { dateStyle: 'short' }).format(date);
  }
  return String(value);
}

export interface TableColumn<T> extends CellFormat {
  /** Identificador da coluna. É também o caminho do dado quando não há `path`. */
  id: string;
  /** Texto do cabeçalho. */
  header: string;
  /** Caminho do dado na linha (`cliente.nome`). Padrão: o `id`. */
  path?: string;
  /** Cabeçalho ordenável. O campo da ordenação é o `path` (ou o `id`). */
  sortable?: boolean;
  /** A pessoa pode esconder a coluna pelo menu de exibição. */
  hideable?: boolean;
  /** Tom por valor, em `status` e `tag`. Valor fora da lista fica neutro. */
  tones?: Record<string, StatusTone>;
  /** Texto por valor, em `status` e `tag`: `{ open: 'Aberto' }`. Valor fora da lista aparece como veio. */
  labels?: Record<string, string>;
  /** Segunda linha, mais apagada: o cargo em `person`, um complemento em `text`. */
  detail?: (row: T) => ReactNode;
  /** Endereço de `link`. Sem ele, o próprio valor é o endereço. */
  href?: (row: T) => string;
  /** `link` que abre em outra aba. */
  external?: boolean;
  /** Valor que representa 100% em `progress`. */
  max?: number;
  /** Desenha a célula por conta própria, no lugar do tipo. */
  render?: (row: T) => ReactNode;
  /** Campos do filtro da coluna, abertos pelo ícone no cabeçalho. */
  filter?: ReactNode;
  /** Há filtro aplicado nesta coluna. */
  filterActive?: boolean;
  /** Largura da coluna (`12rem`, `20%`). */
  width?: string;
}

export interface TableStateMessage {
  /** Título do estado. */
  title: string;
  /** Texto de apoio. */
  description?: string;
}

const STATE_MESSAGES: Record<Exclude<DataState, 'ready' | 'loading'>, TableStateMessage> = {
  'no-data': { title: 'Nada por aqui ainda', description: 'Quando houver registros, eles aparecem nesta lista.' },
  'no-results': { title: 'Nenhum resultado', description: 'Revise a busca ou os filtros.' },
  error: { title: 'Não foi possível carregar', description: 'Tente de novo em instantes.' },
  'no-access': { title: 'Você não tem acesso a esta lista', description: 'Peça acesso a quem administra a conta.' },
  unavailable: { title: 'Indisponível no momento', description: 'Estamos trabalhando para normalizar.' },
};
const STATE_ICON: Record<Exclude<DataState, 'ready' | 'loading'>, IconName> = { 'no-data': 'folder', 'no-results': 'search', error: 'error', 'no-access': 'lock', unavailable: 'warning' };

export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Colunas: `id`, `header`, `type` e opções de formato. */
  columns: readonly TableColumn<T>[];
  /** Linhas já filtradas, ordenadas e paginadas: a tabela desenha o que recebe. */
  rows: readonly T[];
  /** Id estável de cada linha (o que a API devolve). */
  rowId: (row: T) => string;
  /** Nome da tabela para o leitor de tela. */
  label: string;
  /** Nome de cada linha, para completar o nome dos controles ("Selecionar produção", "Ações de produção"). */
  rowLabel?: (row: T) => string;
  /** Densidade das linhas. */
  density?: TableDensity;
  /** Situação dos dados. Fora de `ready`, o corpo mostra o estado no lugar das linhas. */
  state?: DataState;
  /** A pessoa pediu para tentar de novo, no estado de erro. */
  onRetry?: () => void;
  /** Título e texto de cada estado, no lugar dos padrões. */
  messages?: Partial<Record<Exclude<DataState, 'ready' | 'loading'>, TableStateMessage>>;
  /** Ações do estado (ex.: "Limpar filtros" no `no-results`). */
  stateActions?: (state: DataState) => ReactNode;
  /** Quantas linhas de carregamento aparecem. Use o tamanho da página. */
  skeletonRows?: number;
  /** Ordenação em uso (controlado). Com API, mande o valor na chamada; com a lista na tela, ordene com `sortBy`. */
  sort?: readonly SortRule[];
  /** Ordenação inicial. */
  defaultSort?: readonly SortRule[];
  /** Chamada com a nova ordenação. */
  onSortChange?: (sort: readonly SortRule[]) => void;
  /** Deixa ordenar por mais de uma coluna: cada clique soma a coluna à ordenação, na ordem dos cliques. */
  multiSort?: boolean;
  /** Ids das linhas selecionadas (controlado). Com valor, a tabela ganha a coluna de seleção. A seleção guarda ids: a linha que sai da tela continua nela até a tela limpar. */
  selection?: readonly string[];
  /** Chamada com a nova seleção. */
  onSelectionChange?: (selection: readonly string[]) => void;
  /** Ações de cada linha. As que passam de `maxActions` vão para o menu "Mais ações". */
  rowActions?: readonly ActionItem[] | ((row: T) => readonly ActionItem[]);
  /** Quantas ações viram botão na linha. */
  maxActions?: number;
  /** A pessoa escolheu uma ação da linha. */
  onRowAction?: (action: ActionItem, row: T) => void;
  /** Conteúdo do detalhe da linha. Com a função, cada linha ganha o botão de expandir. */
  renderDetail?: (row: T) => ReactNode;
  /** Linha indisponível: não entra na seleção. */
  isRowDisabled?: (row: T) => boolean;
  /** Ids das colunas escondidas (o mesmo valor da barra da tabela). */
  hiddenColumns?: readonly string[];
  /** Quantas colunas do início ficam presas quando a tabela rola na horizontal (até 3). */
  pinStart?: number;
  /** Prende a coluna de ações no fim. */
  pinEnd?: boolean;
  /** Barra acima da tabela (`TableToolbar`). */
  toolbar?: ReactNode;
  /** Rodapé da tabela (`Pagination`). */
  footer?: ReactNode;
  /** Idioma dos números e das datas das células. */
  locale?: string;
}

/** Tabela de dados: ordenação e filtro por coluna, seleção de linhas, ações, detalhe que expande, densidades e estados. */
export function DataTable<T>({
  columns,
  rows,
  rowId,
  label,
  rowLabel,
  density = 'default',
  state = 'ready',
  onRetry,
  messages,
  stateActions,
  skeletonRows = 5,
  sort,
  defaultSort = [],
  onSortChange,
  multiSort,
  selection,
  onSelectionChange,
  rowActions,
  maxActions = 2,
  onRowAction,
  renderDetail,
  isRowDisabled,
  hiddenColumns = [],
  pinStart = 0,
  pinEnd,
  toolbar,
  footer,
  locale = 'pt-BR',
  className,
  ...rest
}: DataTableProps<T>) {
  const id = useId();
  const scroll = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLTableRowElement>(null);
  const all = useRef<HTMLInputElement>(null);
  const [order, setOrder] = useControllable<readonly SortRule[]>(sort, defaultSort, onSortChange);
  const [open, setOpen] = useState<string[]>([]);
  const [scrolls, setScrolls] = useState(false);
  const [widths, setWidths] = useState<number[]>([]);

  const shown = columns.filter((column) => !hiddenColumns.includes(column.id));
  const selectable = selection !== undefined;
  const expandable = Boolean(renderDetail);
  const hasActions = Boolean(rowActions);
  const leading = (expandable ? 1 : 0) + (selectable ? 1 : 0);
  const span = leading + shown.length + (hasActions ? 1 : 0);
  const pinned = pinStart > 0 ? leading + Math.min(pinStart, 3) : 0;

  const usable = rows.filter((row) => !isRowDisabled?.(row)).map(rowId);
  const picked = usable.filter((item) => selection?.includes(item)).length;
  useEffect(() => {
    if (all.current) all.current.indeterminate = picked > 0 && picked < usable.length;
  }, [picked, usable.length]);

  // A área que rola de lado entra na ordem do Tab; as colunas presas medem a largura das vizinhas.
  useLayoutEffect(() => {
    const element = scroll.current;
    if (!element) return;
    const measure = () => {
      setScrolls(element.scrollWidth > element.clientWidth + 1);
      if (pinned || pinEnd) {
        const next = [...(head.current?.children ?? [])].map((cell) => (cell as HTMLElement).offsetWidth);
        setWidths((value) => (value.length === next.length && value.every((item, index) => item === next[index]) ? value : next));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [pinned, pinEnd, span, rows.length, density]);

  const pin = (index: number) => {
    if (index < pinned) return { className: cx('mo-table__pin', index === pinned - 1 && 'mo-table__pin--edge'), style: { insetInlineStart: widths.slice(0, index).reduce((sum, item) => sum + item, 0) } };
    if (pinEnd && hasActions && index === span - 1) return { className: 'mo-table__pin mo-table__pin--end', style: { insetInlineEnd: 0 } };
    return { className: undefined, style: undefined };
  };

  const fieldOf = (column: TableColumn<T>) => column.path ?? column.id;
  const toggleSort = (column: TableColumn<T>) => {
    const field = fieldOf(column);
    const current = order.find((rule) => rule.field === field)?.direction;
    const next: SortRule | null = !current ? { field, direction: 'asc' } : current === 'asc' ? { field, direction: 'desc' } : null;
    const others = multiSort ? order.filter((rule) => rule.field !== field) : [];
    setOrder(next ? (multiSort && current ? order.map((rule) => (rule.field === field ? next : rule)) : [...others, next]) : others);
  };
  const setPicked = (ids: string[], on: boolean) => {
    const next = new Set(selection ?? []);
    for (const item of ids) {
      if (on) next.add(item);
      else next.delete(item);
    }
    onSelectionChange?.([...next]);
  };

  const cell = (column: TableColumn<T>, row: T): ReactNode => {
    if (column.render) return column.render(row);
    const value = readPath(row, fieldOf(column));
    const type = column.type ?? 'text';
    const empty = column.empty ?? '—';
    const blank = value === null || value === undefined || value === '';
    const detail = column.detail?.(row);
    const name = rowLabel?.(row);
    if (blank && type !== 'progress') return empty;
    const key = String(value);
    const text = column.labels?.[key] ?? key;
    switch (type) {
      case 'status':
        return <Status tone={column.tones?.[key] ?? 'neutral'}>{text}</Status>;
      case 'tag':
        return <Badge tone={(column.tones?.[key] ?? 'neutral') as Tone}>{text}</Badge>;
      case 'copy':
        return <CopyText value={key} label={name ? `${column.header} de ${name}` : column.header} />;
      case 'link':
        return (
          <a className="mo-link" href={column.href?.(row) ?? key} {...(column.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {text}
            {column.external && <span className="mo-sr-only"> (abre em nova aba)</span>}
          </a>
        );
      case 'person':
        return (
          <span className="mo-table__person">
            <Avatar name={key} size="sm" role="presentation" aria-label={undefined} aria-hidden="true" />
            <span className="mo-table__stack">
              <span>{key}</span>
              {detail && <span className="mo-table__detail-text">{detail}</span>}
            </span>
          </span>
        );
      case 'progress': {
        const amount = Number(value ?? 0);
        const max = column.max ?? 100;
        const share = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(max ? amount / max : 0);
        return (
          <span className="mo-table__progress">
            <progress className="mo-progress mo-progress--sm" value={amount} max={max} aria-label={name ? `${column.header} de ${name}` : column.header} />
            <span>{share}</span>
          </span>
        );
      }
      default: {
        const formatted = formatCell(value, { ...column, locale: column.locale ?? locale });
        return detail ? (
          <span className="mo-table__stack">
            <span>{formatted}</span>
            <span className="mo-table__detail-text">{detail}</span>
          </span>
        ) : (
          formatted
        );
      }
    }
  };
  const numeric = (column: TableColumn<T>) => column.type === 'number' || column.type === 'currency' || column.type === 'bytes';

  const body = () => {
    if (state === 'loading') {
      return Array.from({ length: skeletonRows }, (_, row) => (
        <tr key={row} aria-hidden="true">
          {Array.from({ length: span }, (_, index) => (
            <td key={index}>
              <span className="mo-skeleton" style={{ width: index < leading || index === span - 1 ? '1.5rem' : `${55 + ((row + index) % 4) * 10}%` }} />
            </td>
          ))}
        </tr>
      ));
    }
    if (state !== 'ready') {
      const message = { ...STATE_MESSAGES[state], ...messages?.[state] };
      return (
        <tr className="mo-table__state-row">
          <td colSpan={span}>
            <div className="mo-table__state" role={state === 'error' ? 'alert' : 'status'}>
              <Icon name={STATE_ICON[state]} size={24} />
              <strong>{message.title}</strong>
              {message.description && <span>{message.description}</span>}
              <div className="mo-table__state-actions">
                {state === 'error' && onRetry && (
                  <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={onRetry}>
                    Tentar de novo
                  </button>
                )}
                {stateActions?.(state)}
              </div>
            </div>
          </td>
        </tr>
      );
    }
    return rows.map((row) => {
      const key = rowId(row);
      const name = rowLabel?.(row) ?? key;
      const disabled = isRowDisabled?.(row);
      const isOpen = open.includes(key);
      const actions = typeof rowActions === 'function' ? rowActions(row) : (rowActions ?? []);
      const direct = actions.length > maxActions ? actions.slice(0, Math.max(maxActions - 1, 0)) : actions;
      const more = actions.slice(direct.length);
      let index = 0;
      return [
        <tr key={key} aria-selected={selectable ? Boolean(selection?.includes(key)) : undefined} aria-disabled={disabled || undefined}>
          {expandable && (
            <td {...pin(index++)} className={cx('mo-table__control', pin(index - 1).className)}>
              <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon mo-table__expand" aria-expanded={isOpen} aria-controls={`${id}-${key}-detail`} aria-label={`Detalhes de ${name}`} onClick={() => setOpen(isOpen ? open.filter((item) => item !== key) : [...open, key])}>
                <Icon name="chevron-right" />
              </button>
            </td>
          )}
          {selectable && (
            <td {...pin(index++)} className={cx('mo-table__control', pin(index - 1).className)}>
              <input type="checkbox" className="mo-table__check" aria-label={`Selecionar ${name}`} checked={Boolean(selection?.includes(key))} disabled={disabled} onChange={(event) => setPicked([key], event.target.checked)} />
            </td>
          )}
          {shown.map((column, position) => {
            const place = pin(index++);
            const Tag = position === 0 ? 'th' : 'td';
            return (
              <Tag key={column.id} scope={position === 0 ? 'row' : undefined} className={cx(numeric(column) && 'mo-table__num', place.className)} style={place.style}>
                {cell(column, row)}
              </Tag>
            );
          })}
          {hasActions && (
            <td {...pin(index++)} className={cx('mo-table__actions', pin(index - 1).className)}>
              <span className="mo-table__actions-row">
                {direct.map((action) => (
                  <button key={action.id} type="button" className={cx('mo-button mo-button--ghost mo-button--sm', action.icon && 'mo-button--icon')} disabled={action.disabled} aria-label={`${action.label}: ${name}`} title={action.icon ? action.label : undefined} onClick={() => onRowAction?.(action, row)}>
                    {action.icon ? <Icon name={action.icon} /> : action.label}
                  </button>
                ))}
                {more.length > 0 && <ActionMenu items={[...more]} label={`Mais ações: ${name}`} onSelect={(action) => onRowAction?.(action, row)} />}
              </span>
            </td>
          )}
        </tr>,
        expandable && isOpen && (
          <tr key={`${key}-detail`} className="mo-table__detail" id={`${id}-${key}-detail`}>
            <td colSpan={span}>{renderDetail?.(row)}</td>
          </tr>
        ),
      ];
    });
  };

  let headIndex = 0;
  return (
    <div className={cx('mo-table-container', className)} {...rest}>
      {toolbar}
      <div ref={scroll} className="mo-table-container__scroll" tabIndex={scrolls ? 0 : undefined} role={scrolls ? 'region' : undefined} aria-label={scrolls ? label : undefined}>
        <table className={cx('mo-table', density !== 'default' && `mo-table--${density}`)} aria-busy={state === 'loading' || undefined}>
          <caption className="mo-sr-only">{label}</caption>
          <thead>
            <tr ref={head}>
              {expandable && (
                <th {...pin(headIndex++)} className={cx('mo-table__control', pin(headIndex - 1).className)}>
                  <span className="mo-sr-only">Detalhes</span>
                </th>
              )}
              {selectable && (
                <th {...pin(headIndex++)} className={cx('mo-table__control', pin(headIndex - 1).className)}>
                  <input ref={all} type="checkbox" className="mo-table__check" aria-label="Selecionar todas as linhas" checked={usable.length > 0 && picked === usable.length} disabled={state !== 'ready' || !usable.length} onChange={(event) => setPicked(usable, event.target.checked)} />
                </th>
              )}
              {shown.map((column) => {
                const place = pin(headIndex++);
                const direction = order.find((rule) => rule.field === fieldOf(column))?.direction;
                const priority = multiSort && order.length > 1 ? order.findIndex((rule) => rule.field === fieldOf(column)) + 1 : 0;
                return (
                  <th key={column.id} scope="col" aria-sort={column.sortable ? (direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none') : undefined} className={cx(numeric(column) && 'mo-table__num', place.className)} style={{ ...place.style, width: column.width }}>
                    <span className="mo-table__head">
                      {column.sortable ? (
                        <button type="button" className="mo-table__sort" onClick={() => toggleSort(column)}>
                          {column.header}
                          <Icon name={direction === 'asc' ? 'arrow-up' : direction === 'desc' ? 'arrow-down' : 'sort'} />
                          {priority > 0 && <span className="mo-table__sort-order">{priority}</span>}
                        </button>
                      ) : (
                        column.header
                      )}
                      {column.filter && (
                        <Popover
                          heading={`Filtrar por ${column.header}`}
                          align="end"
                          trigger={(props) => (
                            <button {...props} className={cx('mo-table__filter', column.filterActive && 'mo-table__filter--active')} aria-label={`Filtrar por ${column.header}${column.filterActive ? ', filtro aplicado' : ''}`}>
                              <Icon name="filter" />
                            </button>
                          )}
                        >
                          {column.filter}
                        </Popover>
                      )}
                    </span>
                  </th>
                );
              })}
              {hasActions && (
                <th {...pin(headIndex++)} className={cx('mo-table__actions', pin(headIndex - 1).className)}>
                  <span className="mo-sr-only">Ações</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>{body()}</tbody>
        </table>
      </div>
      {footer && <div className="mo-table-container__footer">{footer}</div>}
    </div>
  );
}

export interface TableToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Texto da busca, avisado depois de uma pausa na digitação. */
  onSearchChange?: (search: string) => void;
  /** Mostra o campo de busca. */
  searchable?: boolean;
  /** Nome e dica da busca. */
  searchLabel?: string;
  /** Espera, em milissegundos, entre a digitação e o aviso da busca. */
  debounce?: number;
  /** Filtros da lista, no formato do `Filters`. Sem filtros, o botão não aparece. */
  filters?: readonly FilterDefinition[];
  /** Valores dos filtros (controlado). */
  filterValue?: FilterValues;
  /** Chamada com os novos valores dos filtros. */
  onFilterValueChange?: (value: FilterValues) => void;
  /** Quantos itens os filtros trazem. */
  count?: number | null;
  /** Quantos itens existem sem filtro. Diferente de `count`, o texto vira "12 de 340 itens". */
  total?: number | null;
  /** Texto da contagem no lugar do padrão ("12 de 340 turmas"). */
  countLabel?: string;
  /** Quando os dados foram buscados pela última vez. Aparece como "Atualizado às 14:32". */
  updatedAt?: Date | string | number | null;
  /** Os dados chegam sozinhos: mostra "Ao vivo" no lugar do horário. */
  live?: boolean;
  /** A pessoa pediu para buscar os dados de novo. Com a função, o botão de atualizar aparece. */
  onRefresh?: () => void;
  /** A atualização está em andamento. */
  refreshing?: boolean;
  /** Densidade escolhida no menu de exibição. Com `onDensityChange`, o menu aparece. */
  density?: TableDensity;
  /** Chamada com a nova densidade. */
  onDensityChange?: (density: TableDensity) => void;
  /** Colunas da tabela: as que têm `hideable` aparecem no menu de exibição. */
  columns?: readonly { id: string; header: string; hideable?: boolean }[];
  /** Ids das colunas escondidas. */
  hiddenColumns?: readonly string[];
  /** Chamada com as colunas escondidas. */
  onHiddenColumnsChange?: (hidden: readonly string[]) => void;
  /** Formatos de exportação: `['csv']` ou `['csv', 'xlsx']`. A barra não gera o arquivo: a tela chama a API ou usa `toCsv` e `downloadText`. */
  exportFormats?: readonly string[];
  /** A pessoa pediu para exportar: o formato. */
  onExport?: (format: string) => void;
  /** A exportação está em andamento. */
  exporting?: boolean;
  /** Ids das linhas selecionadas (o mesmo valor da tabela). Com algum id, a barra mostra as ações em massa. */
  selection?: readonly string[];
  /** Ações para as linhas selecionadas. `danger` para a que apaga. */
  bulkActions?: readonly ActionItem[];
  /** A pessoa escolheu uma ação em massa. */
  onBulkAction?: (action: ActionItem) => void;
  /** A pessoa limpou a seleção. */
  onClearSelection?: () => void;
  /** Texto da contagem da seleção no lugar do padrão ("3 turmas selecionadas"). */
  selectionLabel?: string;
  /** Nome da região de busca e filtros para o leitor de tela. */
  label?: string;
  /** Idioma dos números e do horário. */
  locale?: string;
}

const DENSITIES: { id: TableDensity; label: string }[] = [
  { id: 'compact', label: 'Compacta' },
  { id: 'default', label: 'Padrão' },
  { id: 'comfortable', label: 'Confortável' },
];

/** Barra acima da tabela: busca, filtros com chips, contagem, quando os dados foram atualizados e as ações da lista. Com linhas selecionadas, mostra as ações em massa. */
export function TableToolbar({
  onSearchChange,
  searchable = true,
  searchLabel = 'Buscar',
  debounce = 500,
  filters = [],
  filterValue,
  onFilterValueChange,
  count = null,
  total = null,
  countLabel,
  updatedAt = null,
  live,
  onRefresh,
  refreshing,
  density = 'default',
  onDensityChange,
  columns = [],
  hiddenColumns = [],
  onHiddenColumnsChange,
  exportFormats = [],
  onExport,
  exporting,
  selection = [],
  bulkActions = [],
  onBulkAction,
  onClearSelection,
  selectionLabel,
  label = 'Filtros',
  locale = 'pt-BR',
  className,
  children,
  ...rest
}: TableToolbarProps) {
  const id = useId();
  const number = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const hideable = columns.filter((column) => column.hideable);
  const display = Boolean(onDensityChange) || hideable.length > 0;

  if (selection.length > 0) {
    return (
      <div className={cx('mo-table-container__toolbar mo-table-toolbar mo-table-toolbar--selection', className)} {...rest}>
        <p className="mo-table-toolbar__count" role="status">
          {selectionLabel ?? `${number.format(selection.length)} ${selection.length === 1 ? 'selecionada' : 'selecionadas'}`}
        </p>
        <div className="mo-table-toolbar__actions">
          {bulkActions.map((action) => (
            <button key={action.id} type="button" className={cx('mo-button mo-button--sm', action.danger ? 'mo-button--danger' : 'mo-button--secondary')} disabled={action.disabled} onClick={() => onBulkAction?.(action)}>
              {action.icon && <Icon name={action.icon} />}
              {action.label}
            </button>
          ))}
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={onClearSelection}>
            Limpar seleção
          </button>
        </div>
      </div>
    );
  }

  const time = updatedAt != null ? new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(new Date(updatedAt)) : '';
  const counted = countLabel ?? (count != null ? (total != null && total !== count ? `${number.format(count)} de ${number.format(total)} itens` : `${number.format(count)} ${count === 1 ? 'item' : 'itens'}`) : '');

  return (
    <div className={cx('mo-table-container__toolbar mo-table-toolbar', className)} {...rest}>
      <FilterBar className="mo-table-toolbar__filters" label={label} filters={filters} value={filterValue} onValueChange={onFilterValueChange} searchable={searchable} searchLabel={searchLabel} debounce={debounce} onSearchChange={onSearchChange}>
        {counted && (
          <span className="mo-table-toolbar__count" role="status">
            {counted}
          </span>
        )}
        {live ? (
          <span className="mo-status mo-status--success mo-status--sm mo-status--pulse">
            <span className="mo-status__dot" aria-hidden="true" />
            <span className="mo-status__label">Ao vivo</span>
          </span>
        ) : (
          time && <span className="mo-table-toolbar__updated">Atualizado às {time}</span>
        )}
        {onRefresh && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Atualizar" aria-busy={refreshing || undefined} disabled={refreshing} onClick={onRefresh}>
            {refreshing ? <span className="mo-spinner mo-spinner--sm" aria-hidden="true" /> : <Icon name="refresh" />}
          </button>
        )}
        {display && (
          <Popover
            heading="Exibição"
            align="end"
            size="sm"
            trigger={(props) => (
              <button {...props} className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Exibição">
                <Icon name="settings" />
              </button>
            )}
          >
            {onDensityChange && (
              <fieldset className="mo-table-toolbar__group">
                <legend>Densidade das linhas</legend>
                {DENSITIES.map((option) => (
                  <label key={option.id} className="mo-radio">
                    <input type="radio" name={`${id}-density`} checked={density === option.id} onChange={() => onDensityChange(option.id)} />
                    {option.label}
                  </label>
                ))}
              </fieldset>
            )}
            {hideable.length > 0 && (
              <fieldset className="mo-table-toolbar__group">
                <legend>Colunas</legend>
                {hideable.map((column) => (
                  <label key={column.id} className="mo-checkbox">
                    <input type="checkbox" checked={!hiddenColumns.includes(column.id)} onChange={(event) => onHiddenColumnsChange?.(event.target.checked ? hiddenColumns.filter((item) => item !== column.id) : [...hiddenColumns, column.id])} />
                    {column.header}
                  </label>
                ))}
              </fieldset>
            )}
          </Popover>
        )}
        {exportFormats.length === 1 && (
          <button type="button" className="mo-button mo-button--secondary mo-button--sm" aria-busy={exporting || undefined} disabled={exporting} onClick={() => onExport?.(exportFormats[0] as string)}>
            {exporting ? <span className="mo-spinner mo-spinner--sm" aria-hidden="true" /> : <Icon name="download" />}
            Exportar
          </button>
        )}
        {exportFormats.length > 1 && (
          <Popover
            label="Exportar"
            closable={false}
            align="end"
            trigger={(props) => (
              <button {...props} className="mo-button mo-button--secondary mo-button--sm" aria-busy={exporting || undefined} disabled={exporting}>
                {exporting ? <span className="mo-spinner mo-spinner--sm" aria-hidden="true" /> : <Icon name="download" />}
                Exportar
              </button>
            )}
          >
            <div className="mo-table-toolbar__group">
              {exportFormats.map((format) => (
                <button key={format} type="button" className="mo-menu__item" onClick={() => onExport?.(format)}>
                  <span className="mo-menu__label">{format.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </Popover>
        )}
        {children}
      </FilterBar>
    </div>
  );
}
