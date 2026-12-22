export type FilterType = 'text' | 'number' | 'select' | 'boolean' | 'date' | 'datetime' | 'hidden';
export type FilterCondition = 'equal' | 'notEqual' | 'gt' | 'gte' | 'lt' | 'lte';
export type FilterValue = string | number | boolean | Date | null | undefined;
export type FilterValues = Record<string, FilterValue>;

export interface FilterOption {
  /** Texto da opção. */
  label: string;
  /** Valor comparado com o dado do item. */
  value: string | number | boolean;
  /** Em vez de igualar a `value`, a opção aceita tudo menos estes valores. */
  exclude?: readonly (string | number | boolean)[];
}

export interface FilterDefinition {
  /** Identifica o filtro nos valores e nos eventos. */
  id: string;
  /** Rótulo do campo. */
  label: string;
  /** Caminho do dado no item: `nome`, `cliente.nome`, `tags[].nome` (qualquer item da lista) ou `tags[0].nome`. */
  path: string;
  /** Padrão `text`. `hidden` filtra sem mostrar campo (use com `value`). */
  type?: FilterType;
  /** Comparação de `number`, `date` e `datetime`: o dado do item em relação ao valor do filtro. Padrão `equal`. */
  condition?: FilterCondition;
  /** Inverte um filtro de texto: sai quem for igual ao valor. */
  not?: boolean;
  /** Opções de `select`. */
  options?: readonly FilterOption[];
  /** Valor inicial. */
  value?: FilterValue;
  /** Dica dentro do campo. */
  placeholder?: string;
}

/** Texto sem acentos, sem maiúsculas e sem espaços nas pontas, para comparar. */
export function normalizeText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Lê um caminho num objeto. `lista[]` devolve um array com o valor de cada item;
 * `lista[2]` entra no item da posição. Caminho que não existe devolve `undefined`.
 */
export function readPath(source: unknown, path: string): unknown {
  let current: unknown = source;
  const keys = path.split('.').filter(Boolean);
  for (let index = 0; index < keys.length; index++) {
    if (current === null || current === undefined) return undefined;
    const key = keys[index] as string;
    const match = /^([^[\]]*)\[(\d*)\]$/.exec(key);
    if (!match) {
      current = (current as Record<string, unknown>)[key];
      continue;
    }
    const list = match[1] ? (current as Record<string, unknown>)[match[1]] : current;
    if (!Array.isArray(list)) return undefined;
    if (match[2] !== '') {
      current = list[Number(match[2])];
      continue;
    }
    const rest = keys.slice(index + 1).join('.');
    const found = list
      .map((item) => (rest ? readPath(item, rest) : item))
      .filter((value) => value !== undefined)
      .flat();
    return found.length ? found : undefined;
  }
  return current;
}

/** O filtro tem valor para aplicar. `false` conta como vazio: a chave desligada não filtra. */
export function isFilterActive(value: FilterValue): boolean {
  if (value instanceof Date) return !isNaN(value.getTime());
  if (typeof value === 'number') return !isNaN(value);
  if (typeof value === 'boolean') return value;
  return normalizeText(value) !== '';
}

function compare(item: number, wanted: number, condition: FilterCondition = 'equal'): boolean {
  switch (condition) {
    case 'gt':
      return item > wanted;
    case 'gte':
      return item >= wanted;
    case 'lt':
      return item < wanted;
    case 'lte':
      return item <= wanted;
    case 'notEqual':
      return item !== wanted;
    default:
      return item === wanted;
  }
}

/** Data em número comparável: dia (`date`) ou minuto (`datetime`), no fuso do navegador. */
function toTime(value: unknown, withTime: boolean): number {
  let date: Date;
  if (value instanceof Date) date = value;
  else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) date = new Date(`${value}T00:00:00`);
  else if (typeof value === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(value)) date = new Date(`${value.slice(6)}-${value.slice(3, 5)}-${value.slice(0, 2)}T00:00:00`);
  else date = new Date(value as string | number);
  if (isNaN(date.getTime())) return NaN;
  return withTime ? Math.floor(date.getTime() / 60000) : date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : [value]);

// `null`, texto vazio, booleano e objeto ficam de fora: Number(null) e Number('') dariam 0 e passariam em "igual a 0".
function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

/** O item passa neste filtro com este valor. */
export function filterMatches(item: unknown, filter: FilterDefinition, value: FilterValue): boolean {
  if (!isFilterActive(value)) return true;
  const found = readPath(item, filter.path);
  const type = filter.type ?? 'text';

  if (type === 'boolean') return asList(found).some((entry) => entry === true);

  if (type === 'number') {
    const wanted = toNumber(value);
    if (isNaN(wanted)) return true;
    return asList(found).some((entry) => {
      const number = toNumber(entry);
      return !isNaN(number) && compare(number, wanted, filter.condition);
    });
  }

  if (type === 'date' || type === 'datetime') {
    const wanted = toTime(value, type === 'datetime');
    if (isNaN(wanted)) return true;
    return asList(found).some((entry) => {
      const time = toTime(entry, type === 'datetime');
      return !isNaN(time) && compare(time, wanted, filter.condition);
    });
  }

  if (found === undefined || found === null || found === '') return false;
  const wanted = normalizeText(value);
  const texts = asList(found).map(normalizeText);

  if (filter.not) return !texts.includes(wanted);

  if (type === 'select') {
    const option = filter.options?.find((entry) => normalizeText(entry.value) === wanted);
    if (option?.exclude?.length) {
      const excluded = option.exclude.map(normalizeText);
      return !texts.some((text) => excluded.includes(text));
    }
    return texts.includes(wanted);
  }

  return texts.some((text) => text.includes(wanted));
}

/** Valores iniciais: o `value` de cada filtro. */
export function filterDefaults(filters: readonly FilterDefinition[]): FilterValues {
  return Object.fromEntries(filters.filter((filter) => filter.value !== undefined).map((filter) => [filter.id, filter.value]));
}

/** Aplica todos os filtros (E lógico) sem alterar a lista nem os itens. Filtro sem valor não filtra. */
export function applyFilters<T>(items: readonly T[] | null | undefined, filters: readonly FilterDefinition[], values: FilterValues = filterDefaults(filters)): T[] {
  const list = Array.isArray(items) ? [...items] : [];
  const active = filters.filter((filter) => isFilterActive(values[filter.id]));
  if (!active.length) return list;
  return list.filter((item) => active.every((filter) => filterMatches(item, filter, values[filter.id])));
}

const CONDITION_SIGN: Record<FilterCondition, string> = { equal: '', notEqual: '\u2260 ', gt: '> ', gte: '\u2265 ', lt: '< ', lte: '\u2264 ' };

// O texto dos campos nativos ("2026-12-21") é lido como data local, não UTC.
function dateText(value: FilterValue, withTime: boolean, locale: string): string {
  let date: Date;
  if (value instanceof Date) date = value;
  else {
    const text = String(value);
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    date = parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : new Date(text);
  }
  if (isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(locale, withTime ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'short' }).format(date);
}

/** O filtro em uso escrito para a pessoa, como no chip da barra: "Status: Ativo", "Criado em: ≥ 01/12/2026", "Só críticos". */
export function filterSummary(filter: FilterDefinition, value: FilterValue, locale = 'pt-BR'): string {
  if (!isFilterActive(value)) return '';
  const type = filter.type ?? 'text';
  if (type === 'boolean') return filter.label;
  let text: string;
  if (type === 'select') text = filter.options?.find((option) => String(option.value) === String(value))?.label ?? String(value);
  else if (type === 'date' || type === 'datetime') text = CONDITION_SIGN[filter.condition ?? 'equal'] + dateText(value, type === 'datetime', locale);
  else if (type === 'number') {
    const amount = Number(value);
    text = CONDITION_SIGN[filter.condition ?? 'equal'] + (isNaN(amount) ? String(value) : new Intl.NumberFormat(locale).format(amount));
  } else text = (filter.not ? CONDITION_SIGN.notEqual : '') + String(value).trim();
  return `${filter.label}: ${text}`;
}

/** Busca livre: mantém os itens em que algum dos caminhos contém o texto, sem acentos nem maiúsculas. */
export function searchIn<T>(items: readonly T[], text: string, paths: readonly string[]): T[] {
  const wanted = normalizeText(text);
  if (!wanted) return [...items];
  return items.filter((item) => paths.some((path) => asList(readPath(item, path)).some((entry) => normalizeText(entry).includes(wanted))));
}

export interface SortRule {
  /** Campo ordenado (caminho do dado no item). */
  field: string;
  /** Direção. */
  direction: 'asc' | 'desc';
}

/** Ordena uma cópia da lista pelas regras, na ordem: texto sem acento, número e data comparados pelo valor; vazio vai para o fim. */
export function sortBy<T>(items: readonly T[], rules: readonly SortRule[], locale = 'pt-BR'): T[] {
  if (!rules.length) return [...items];
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const empty = (value: unknown) => value === null || value === undefined || value === '';
  return [...items].sort((a, b) => {
    for (const rule of rules) {
      const x = readPath(a, rule.field);
      const y = readPath(b, rule.field);
      if (empty(x) && empty(y)) continue;
      if (empty(x)) return 1;
      if (empty(y)) return -1;
      let result: number;
      if (typeof x === 'number' && typeof y === 'number') result = x - y;
      else if (x instanceof Date && y instanceof Date) result = x.getTime() - y.getTime();
      else result = collator.compare(String(x), String(y));
      if (result !== 0) return rule.direction === 'asc' ? result : -result;
    }
    return 0;
  });
}

/** Texto CSV (separador `;`, pronto para planilhas em pt-BR) a partir de linhas e colunas. Valores com separador, aspas ou quebra vão entre aspas. */
export function toCsv<T>(rows: readonly T[], columns: readonly { header: string; value: (row: T) => unknown }[], separator = ';'): string {
  const cell = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value);
    // Texto que começa com = + - @ é tratado como fórmula pela planilha: o apóstrofo neutraliza.
    const safe = /^[=+\-@\t\r]/.test(text) && typeof value !== 'number' ? `'${text}` : text;
    return /["\n\r]/.test(safe) || safe.includes(separator) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [columns.map((column) => cell(column.header)).join(separator), ...rows.map((row) => columns.map((column) => cell(column.value(row))).join(separator))].join('\r\n');
}

/** Baixa um texto como arquivo. O BOM faz a planilha ler os acentos do CSV. */
export function downloadText(text: string, fileName: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([type.startsWith('text/csv') ? '\ufeff' : '', text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
