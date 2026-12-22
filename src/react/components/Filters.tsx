import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type HTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useFloating } from '../hooks/useFloating';
import { cx } from '../utils/cx';
import { applyFilters, filterDefaults, filterSummary, isFilterActive, type FilterDefinition, type FilterValue, type FilterValues } from '../utils/filters';
import { Icon } from './Icon';

interface FilterFieldProps {
  filter: FilterDefinition;
  value: FilterValue;
  id: string;
  onChange: (value: FilterValue) => void;
}

// Um campo por tipo de filtro, sempre com <label> ligado por for/id.
function FilterField({ filter, value, id, onChange }: FilterFieldProps) {
  const type = filter.type ?? 'text';
  if (type === 'hidden') return null;
  if (type === 'boolean') {
    return (
      <label className="mo-switch mo-filters__switch">
        <input type="checkbox" role="switch" checked={value === true} onChange={(event) => onChange(event.target.checked)} />
        {filter.label}
      </label>
    );
  }
  const text = value === null || value === undefined ? '' : value instanceof Date ? value.toISOString().slice(0, type === 'datetime' ? 16 : 10) : String(value);
  return (
    <div className="mo-field">
      <label className="mo-field__label" htmlFor={id}>
        {filter.label}
      </label>
      {type === 'select' ? (
        <select id={id} className="mo-input" value={text} onChange={(event) => onChange(event.target.value)}>
          <option value="">Todos</option>
          {filter.options?.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          className="mo-input"
          type={type === 'number' ? 'number' : type === 'date' ? 'date' : type === 'datetime' ? 'datetime-local' : 'text'}
          inputMode={type === 'number' ? 'decimal' : undefined}
          placeholder={filter.placeholder}
          value={text}
          onChange={(event) => onChange(type === 'number' ? (event.target.value === '' ? null : Number(event.target.value)) : event.target.value)}
        />
      )}
    </div>
  );
}

export interface FiltersProps<T> extends Omit<HTMLAttributes<HTMLFormElement>, 'onChange' | 'onSubmit'> {
  /** Filtros da tela: `id`, `label`, `path` (caminho do dado no item), `type` e opções. */
  filters: readonly FilterDefinition[];
  /** Lista a filtrar. Sem ela, o componente só avisa os valores. */
  items?: readonly T[] | null;
  /** Valores dos filtros, por `id` (controlado). */
  value?: FilterValues;
  /** Chamada a cada mudança de valor. */
  onValueChange?: (value: FilterValues) => void;
  /** Lista filtrada. Chamada na carga e a cada filtragem. */
  onResult?: (items: T[]) => void;
  /** Só filtra no botão Filtrar ou no Enter. */
  submit?: boolean;
  /** Texto do botão de filtrar. */
  submitLabel?: string;
  /** O botão Filtrar foi usado. */
  onSubmitted?: (value: FilterValues) => void;
  /** Nome da região para o leitor de tela. */
  label?: string;
  /** Mostra "N de M resultados" embaixo. */
  showCount?: boolean;
}

/** Barra de filtros com layout fixo: a tela descreve os filtros e recebe a lista filtrada. A comparação ignora acentos e maiúsculas. */
export function Filters<T>({ filters, items, value, onValueChange, onResult, submit, submitLabel = 'Filtrar', onSubmitted, label = 'Filtros', showCount, className, ...rest }: FiltersProps<T>) {
  const id = useId();
  const [values, setValues] = useControllable<FilterValues>(value, useMemo(() => filterDefaults(filters), []), onValueChange); // eslint-disable-line react-hooks/exhaustive-deps
  const [applied, setApplied] = useState(values);
  const effective = submit ? applied : values;
  const result = useMemo(() => applyFilters(items, filters, effective), [items, filters, effective]);
  const notify = useRef(onResult);
  notify.current = onResult;
  useEffect(() => {
    if (items) notify.current?.(result);
  }, [result, items]);

  const any = filters.some((filter) => filter.type !== 'hidden' && isFilterActive(values[filter.id]));
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setApplied(values);
    onSubmitted?.(values);
  };
  const clear = () => {
    const next: FilterValues = { ...values };
    for (const filter of filters) if (filter.type !== 'hidden') delete next[filter.id];
    setValues(next);
    setApplied(next);
  };

  return (
    <form className={cx('mo-filters', className)} role="search" aria-label={label} onSubmit={onSubmit} {...rest}>
      <div className="mo-filters__fields">
        {filters.map((filter) => (
          <FilterField key={filter.id} filter={filter} id={`${id}-${filter.id}`} value={values[filter.id]} onChange={(next) => setValues({ ...values, [filter.id]: next })} />
        ))}
        <div className="mo-filters__actions">
          {submit && (
            <button type="submit" className="mo-button mo-button--primary">
              {submitLabel}
            </button>
          )}
          {any && (
            <button type="button" className="mo-button mo-button--ghost" onClick={clear}>
              Limpar
            </button>
          )}
        </div>
      </div>
      {showCount && items && (
        <p className="mo-filters__count" role="status">
          {result.length} de {items.length} {items.length === 1 ? 'resultado' : 'resultados'}
        </p>
      )}
    </form>
  );
}

export interface FilterBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Filtros da tela, os mesmos do `Filters`: `id`, `label`, `path`, `type` e opções. */
  filters?: readonly FilterDefinition[];
  /** Valores dos filtros, por `id` (controlado). Comece com `filterDefaults(filtros)`. */
  value?: FilterValues;
  /** Chamada a cada mudança de valor. */
  onValueChange?: (value: FilterValues) => void;
  /** Texto da busca, avisado depois de uma pausa na digitação. */
  onSearchChange?: (search: string) => void;
  /** Texto inicial da busca. */
  defaultSearch?: string;
  /** Mostra o campo de busca. */
  searchable?: boolean;
  /** Rótulo e dica do campo de busca. */
  searchLabel?: string;
  /** Pausa em ms antes de avisar o texto da busca. */
  debounce?: number;
  /** Nome da região para o leitor de tela. */
  label?: string;
  /** A pessoa limpou todos os filtros de uma vez. */
  onClear?: () => void;
  /** Ações da lista, no fim da linha (botão de criar, exportar). */
  children?: ReactNode;
}

/** Busca e filtros em uma linha: o campo de busca, o botão que abre os filtros e, embaixo, um chip para cada filtro em uso. */
export function FilterBar({ filters = [], value, onValueChange, onSearchChange, defaultSearch = '', searchable = true, searchLabel = 'Buscar', debounce = 500, label = 'Filtros', onClear, className, children, ...rest }: FilterBarProps) {
  const id = useId();
  const [values, setValues] = useControllable<FilterValues>(value, useMemo(() => filterDefaults(filters), []), onValueChange); // eslint-disable-line react-hooks/exhaustive-deps
  const [search, setSearch] = useState(defaultSearch);
  const [open, setOpen] = useState(false);
  const shown = filters.filter((filter) => filter.type !== 'hidden');
  const active = shown.filter((filter) => isFilterActive(values[filter.id]));
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({
    open,
    placement: 'bottom',
    align: 'start',
    fitHeight: true,
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') anchorRef.current?.focus();
    },
  });
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('input, select')?.focus();
  }, [open, panelRef]);

  // A busca só é avisada depois da pausa na digitação.
  const notify = useRef(onSearchChange);
  notify.current = onSearchChange;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => notify.current?.(search), debounce);
    return () => clearTimeout(timer);
  }, [search, debounce]);

  const remove = (filterId: string) => {
    const next = { ...values };
    delete next[filterId];
    setValues(next);
    // O chip some: o foco vai para o botão dos filtros, para não se perder.
    anchorRef.current?.focus();
  };
  const clear = () => {
    const next = { ...values };
    for (const filter of shown) delete next[filter.id];
    setValues(next);
    onClear?.();
    anchorRef.current?.focus();
  };

  return (
    <div className={cx('mo-filter-bar', className)} role="search" aria-label={label} {...rest}>
      <div className="mo-filter-bar__row">
        {searchable && (
          <div className="mo-input mo-filter-bar__search">
            <Icon name="search" />
            <input className="mo-input__control" type="search" aria-label={searchLabel} placeholder={searchLabel} value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
        )}
        {shown.length > 0 && (
          <>
            <button ref={anchorRef} type="button" className="mo-button mo-button--secondary" aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(!open)}>
              <Icon name="filter" />
              Filtros
              {active.length > 0 && (
                <>
                  <span className="mo-counter mo-counter--brand" aria-hidden="true">
                    {active.length}
                  </span>
                  <span className="mo-sr-only">, {active.length} em uso</span>
                </>
              )}
            </button>
            <div
              ref={panelRef}
              id={`${id}-panel`}
              popover="manual"
              role="dialog"
              aria-label={label}
              className="mo-filter-bar__panel"
              hidden={!open}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.target as HTMLElement).tagName === 'INPUT') {
                  setOpen(false);
                  anchorRef.current?.focus();
                }
              }}
            >
              {shown.map((filter) => (
                <FilterField key={filter.id} filter={filter} id={`${id}-${filter.id}`} value={values[filter.id]} onChange={(next) => setValues({ ...values, [filter.id]: next })} />
              ))}
              <div className="mo-filter-bar__panel-actions">
                <button type="button" className="mo-button mo-button--ghost mo-button--sm" disabled={!active.length} onClick={clear}>
                  Limpar
                </button>
                <button
                  type="button"
                  className="mo-button mo-button--primary mo-button--sm"
                  onClick={() => {
                    setOpen(false);
                    anchorRef.current?.focus();
                  }}
                >
                  Pronto
                </button>
              </div>
            </div>
          </>
        )}
        {children && <div className="mo-filter-bar__actions">{children}</div>}
      </div>
      {active.length > 0 && (
        <ul className="mo-filter-bar__chips" role="list" aria-label="Filtros em uso">
          {active.map((filter) => {
            const text = filterSummary(filter, values[filter.id]);
            return (
              <li key={filter.id}>
                <span className="mo-badge mo-badge--brand">
                  {text}
                  <button type="button" className="mo-badge__remove" aria-label={`Remover filtro ${text}`} onClick={() => remove(filter.id)}>
                    <Icon name="close" size={12} />
                  </button>
                </span>
              </li>
            );
          })}
          <li>
            <button type="button" className="mo-link mo-link--sm" onClick={clear}>
              Limpar filtros
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
