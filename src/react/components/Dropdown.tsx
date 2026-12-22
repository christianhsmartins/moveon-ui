import { useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useFloating } from '../hooks/useFloating';
import { cx } from '../utils/cx';
import { Icon } from './Icon';

export interface DropdownOption {
  /** Valor entregue quando a opção é escolhida. */
  value: string;
  /** Texto da opção. */
  label: string;
  /** Texto de apoio abaixo do rótulo. */
  description?: string;
  /** Opção bloqueada. */
  disabled?: boolean;
  /** Nome do grupo. Opções com o mesmo grupo ficam juntas, sob um título. */
  group?: string;
}

export interface DropdownProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Rótulo do campo. */
  label: string;
  /** Opções: `{ value, label, description?, disabled?, group? }`. */
  options: DropdownOption[];
  /** Valor escolhido (controlado): `string`, ou `string[]` com `multiple`. */
  value?: string | string[] | null;
  /** Valor inicial (não controlado). */
  defaultValue?: string | string[] | null;
  /** Chamada com o novo valor. */
  onValueChange?: (value: string | string[] | null) => void;
  /** Chamada com a opção escolhida, depois de o valor mudar. */
  onOptionSelected?: (option: DropdownOption) => void;
  /** Texto do campo sem escolha. */
  placeholder?: string;
  /** Texto de ajuda abaixo do campo. */
  helper?: ReactNode;
  /** Mensagem de erro. Marca o campo como inválido. */
  error?: ReactNode;
  /** Texto da lista sem resultado. */
  emptyText?: string;
  /** Altura do campo. */
  size?: 'sm' | 'md' | 'lg';
  /** Permite escolher várias opções. */
  multiple?: boolean;
  /** Mostra busca dentro da lista. */
  searchable?: boolean;
  /** Mostra o botão de limpar a escolha. */
  clearable?: boolean;
  /** Desabilita o campo. */
  disabled?: boolean;
  /** Mostra o asterisco de obrigatório. A regra fica no formulário. */
  required?: boolean;
  /** Esconde o rótulo na tela; ele continua sendo o nome do campo. */
  hideLabel?: boolean;
  /** Rótulo na mesma linha do valor ("Tema: Claro"), para cabeçalhos e barras de filtro. */
  inlineLabel?: boolean;
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Escolha de um ou vários valores no padrão combobox + listbox, com busca, grupos e limpar.
 * Para lista simples, prefira o Select nativo.
 */
export function Dropdown({
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  onOptionSelected,
  placeholder = 'Selecione',
  helper,
  error,
  emptyText = 'Nenhum resultado. Tente outro termo.',
  size = 'md',
  multiple,
  searchable,
  clearable,
  disabled,
  required,
  hideLabel,
  inlineLabel,
  className,
  ...rest
}: DropdownProps) {
  const id = useId();
  const [current, setCurrent] = useControllable<string | string[] | null>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const searchRef = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: '', at: 0 });

  const selected = useMemo(() => (current == null ? [] : Array.isArray(current) ? current : [current]), [current]);
  const visible = useMemo(() => {
    const term = normalize(query.trim());
    const list = term ? options.filter((option) => normalize(`${option.label} ${option.description ?? ''}`).includes(term)) : options;
    // Mantém os grupos juntos, na ordem em que aparecem pela primeira vez.
    const groups = [...new Set(list.map((option) => option.group ?? ''))];
    return groups.flatMap((group) => list.filter((option) => (option.group ?? '') === group));
  }, [options, query]);

  const close = (focus = true) => {
    setOpen(false);
    setQuery('');
    if (focus) anchorRef.current?.focus();
  };
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({ open, onClose: (reason) => close(reason === 'escape'), fitHeight: true });

  const firstEnabled = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < visible.length; i += step) if (!visible[i]?.disabled) return i;
    return -1;
  };

  useEffect(() => {
    if (!open) return;
    const at = visible.findIndex((option) => selected.includes(option.value) && !option.disabled);
    setActive(at >= 0 ? at : firstEnabled(0, 1));
    if (searchable) searchRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (open && query) setActive(firstEnabled(0, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    if (open && active >= 0) panelRef.current?.querySelector(`#${CSS.escape(`${id}-opt-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id, panelRef]);

  const choose = (option: DropdownOption | undefined) => {
    if (!option || option.disabled) return;
    if (multiple) setCurrent(selected.includes(option.value) ? selected.filter((item) => item !== option.value) : [...selected, option.value]);
    else {
      setCurrent(option.value);
      close();
    }
    onOptionSelected?.(option);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const inSearch = event.target === searchRef.current;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    const move = (to: number) => {
      event.preventDefault();
      if (to >= 0) setActive(to);
    };
    if (event.key === 'ArrowDown') move(firstEnabled(active + 1, 1));
    else if (event.key === 'ArrowUp') move(firstEnabled(active - 1, -1));
    else if (event.key === 'Home' && !inSearch) move(firstEnabled(0, 1));
    else if (event.key === 'End' && !inSearch) move(firstEnabled(visible.length - 1, -1));
    else if (event.key === 'Enter' || (event.key === ' ' && !inSearch)) {
      event.preventDefault();
      choose(visible[active]);
    } else if (event.key === 'Tab') close(false);
    else if (!inSearch && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      // Sem busca, digitar pula para a opção que começa com o texto.
      const now = Date.now();
      typed.current = { text: now - typed.current.at > 600 ? event.key : typed.current.text + event.key, at: now };
      const at = visible.findIndex((option) => !option.disabled && normalize(option.label).startsWith(normalize(typed.current.text)));
      if (at >= 0) setActive(at);
    }
  };

  const labels = options.filter((option) => selected.includes(option.value)).map((option) => option.label);
  const text = labels.length === 0 ? placeholder : multiple && labels.length > 2 ? `${labels.length} selecionados` : labels.join(', ');
  const listId = `${id}-list`;
  const activeId = open && active >= 0 ? `${id}-opt-${active}` : undefined;
  const describedBy = [error ? `${id}-error` : '', helper ? `${id}-helper` : ''].filter(Boolean).join(' ') || undefined;

  let lastGroup = '';
  return (
    <div className={cx('mo-dropdown', size !== 'md' && `mo-dropdown--${size}`, inlineLabel && 'mo-dropdown--inline', className)} {...rest}>
      <span className={cx('mo-dropdown__label', (hideLabel || inlineLabel) && 'mo-sr-only')} id={`${id}-label`}>
        {label}
        {required && (
          <span className="mo-field__required" aria-hidden="true">
            *
          </span>
        )}
      </span>
      <div className="mo-dropdown__control">
        <button
          ref={anchorRef}
          type="button"
          className={cx('mo-input', size !== 'md' && `mo-input--${size}`, 'mo-dropdown__trigger')}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-activedescendant={searchable ? undefined : activeId}
          disabled={disabled}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={onKeyDown}
        >
          <span className={cx('mo-dropdown__value', labels.length === 0 && 'mo-dropdown__value--empty')} id={`${id}-value`}>
            {inlineLabel && <span className="mo-dropdown__inline-label">{label}: </span>}
            {text}
          </span>
          <Icon name="chevron-down" className="mo-dropdown__chevron" />
        </button>
        {clearable && labels.length > 0 && !disabled && (
          <button
            type="button"
            className="mo-input__action mo-dropdown__clear"
            aria-label={`Limpar ${label}`}
            onClick={() => {
              setCurrent(multiple ? [] : null);
              anchorRef.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      <div ref={panelRef} className="mo-dropdown__menu" popover="manual" hidden={!open} onKeyDown={onKeyDown}>
        {searchable && (
          <div className="mo-input mo-input--sm mo-dropdown__search">
            <Icon name="search" />
            <input
              ref={searchRef}
              className="mo-input__control"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeId}
              aria-label={`Buscar em ${label}`}
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        )}
        <ul className="mo-dropdown__list" id={listId} role="listbox" aria-labelledby={`${id}-label`} aria-multiselectable={multiple || undefined}>
          {visible.map((option, index) => {
            const isSelected = selected.includes(option.value);
            const heading = option.group && option.group !== lastGroup ? option.group : null;
            lastGroup = option.group ?? '';
            return [
              heading && (
                <li key={`group-${heading}`} className="mo-dropdown__group" role="presentation">
                  {heading}
                </li>
              ),
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                className={cx('mo-dropdown__option', index === active && 'mo-dropdown__option--active')}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onPointerMove={() => !option.disabled && setActive(index)}
                onClick={() => choose(option)}
              >
                {multiple && <span className="mo-dropdown__box" aria-hidden="true">{isSelected && <Icon name="check" />}</span>}
                <span className="mo-dropdown__text">
                  {option.label}
                  {option.description && <span className="mo-dropdown__description">{option.description}</span>}
                </span>
                {!multiple && isSelected && <Icon name="check" className="mo-dropdown__check" />}
              </li>,
            ];
          })}
        </ul>
        {visible.length === 0 && (
          <p className="mo-dropdown__empty" role="status">
            {emptyText}
          </p>
        )}
      </div>
      {error && (
        <p className="mo-field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
      {helper && (
        <p className="mo-field__helper" id={`${id}-helper`}>
          {helper}
        </p>
      )}
    </div>
  );
}
