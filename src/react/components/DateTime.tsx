import { useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useFloating } from '../hooks/useFloating';
import { useMask } from '../hooks/useMask';
import { cx } from '../utils/cx';
import { addDays, addMonths, formatDate, fromIso, parseDate, parseTime, toIso, todayIso, type DateRange } from '../utils/date';
import { Icon } from './Icon';

export type { DateRange };
export type CalendarValue = string | DateRange | null;

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Seleciona um intervalo (início e fim) em vez de uma data. */
  range?: boolean;
  /** Data em ISO (`aaaa-mm-dd`) ou `{ start, end }` com `range` (controlado). */
  value?: CalendarValue;
  /** Valor inicial (não controlado). */
  defaultValue?: CalendarValue;
  /** Chamada com a nova data ou o novo período. */
  onValueChange?: (value: CalendarValue) => void;
  /** Data mínima selecionável (ISO). */
  min?: string;
  /** Data máxima selecionável (ISO). */
  max?: string;
  /** Regra extra para datas indisponíveis (feriados, fins de semana). */
  isDisabled?: (iso: string) => boolean;
  /** Idioma dos nomes de mês e de dia da semana. */
  locale?: string;
  /** Nome do botão de mês anterior. */
  previousLabel?: string;
  /** Nome do botão de próximo mês. */
  nextLabel?: string;
}

const isRange = (value: CalendarValue): value is DateRange => typeof value === 'object' && value !== null;

/** Calendário mensal para uma data ou, com `range`, um período. A semana começa no domingo. */
export function Calendar({
  range,
  value,
  defaultValue = null,
  onValueChange,
  min = '',
  max = '',
  isDisabled = () => false,
  locale = 'pt-BR',
  previousLabel = 'Mês anterior',
  nextLabel = 'Próximo mês',
  className,
  ...rest
}: CalendarProps) {
  const [current, setCurrent] = useControllable<CalendarValue>(value, defaultValue, onValueChange);
  const start = isRange(current) ? current.start : current;
  const end = isRange(current) ? current.end : null;
  const today = todayIso();
  const [focused, setFocused] = useState(start ?? today);
  const [hover, setHover] = useState<string | null>(null);
  const grid = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  const view = fromIso(focused) ?? new Date();
  const year = view.getFullYear();
  const month = view.getMonth();
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(view);
  const weekdays = useMemo(() => {
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    const narrow = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
    return Array.from({ length: 7 }, (_, day) => {
      const date = new Date(2023, 0, 1 + day); // 1º de janeiro de 2023 foi domingo
      return { long: long.format(date), narrow: narrow.format(date) };
    });
  }, [locale]);
  const weeks = useMemo(() => {
    const first = new Date(year, month, 1);
    const cursor = new Date(year, month, 1 - first.getDay());
    const rows: { iso: string; day: number; outside: boolean }[][] = [];
    do {
      const row = [];
      for (let i = 0; i < 7; i++) {
        row.push({ iso: toIso(cursor), day: cursor.getDate(), outside: cursor.getMonth() !== month });
        cursor.setDate(cursor.getDate() + 1);
      }
      rows.push(row);
    } while (cursor.getMonth() === month);
    return rows;
  }, [year, month]);

  const unavailable = (iso: string) => (min && iso < min) || (max && iso > max) || isDisabled(iso);
  const dayLabel = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(fromIso(iso) ?? new Date());

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused]);

  const go = (iso: string) => {
    moveFocus.current = true;
    setFocused(iso);
  };

  const select = (iso: string) => {
    if (unavailable(iso)) return;
    setFocused(iso);
    if (!range) setCurrent(iso);
    else if (!start || end || iso < start) setCurrent({ start: iso, end: null });
    else setCurrent({ start, end: iso });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const weekday = (fromIso(focused) ?? new Date()).getDay();
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday),
      End: () => addDays(focused, 6 - weekday),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    go(move());
  };

  // Durante a escolha do período, o trecho até o dia sob o ponteiro aparece marcado.
  const rangeEnd = range && start && !end ? hover : end;
  const between = (iso: string) => Boolean(range && start && rangeEnd && iso > start && iso < rangeEnd);

  return (
    <div className={cx('mo-calendar', className)} {...rest}>
      <div className="mo-calendar__header">
        <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={previousLabel} onClick={() => setFocused(addMonths(focused, -1))}>
          <Icon name="chevron-left" />
        </button>
        <p className="mo-calendar__title" aria-live="polite">
          {title}
        </p>
        <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={nextLabel} onClick={() => setFocused(addMonths(focused, 1))}>
          <Icon name="chevron-right" />
        </button>
      </div>
      <table ref={grid} className="mo-calendar__grid" role="grid" aria-label={title} onKeyDown={onKeyDown} onPointerLeave={() => setHover(null)}>
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day.long} scope="col" abbr={day.long}>
                {day.narrow}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]?.iso}>
              {week.map(({ iso, day, outside }) => {
                const selected = iso === start || iso === end;
                const off = Boolean(unavailable(iso));
                return (
                  <td key={iso} role="gridcell" aria-selected={selected || between(iso) || undefined}>
                    <button
                      type="button"
                      className={cx(
                        'mo-calendar__day',
                        outside && 'mo-calendar__day--outside',
                        selected && 'mo-calendar__day--selected',
                        between(iso) && 'mo-calendar__day--in-range',
                        range && iso === start && rangeEnd && 'mo-calendar__day--range-start',
                        range && iso === rangeEnd && start && 'mo-calendar__day--range-end',
                      )}
                      data-date={iso}
                      tabIndex={iso === focused ? 0 : -1}
                      aria-label={dayLabel(iso)}
                      aria-current={iso === today ? 'date' : undefined}
                      aria-disabled={off || undefined}
                      onClick={() => select(iso)}
                      onPointerEnter={() => setHover(iso)}
                      onFocus={() => setHover(iso)}
                    >
                      {day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface DatePreset {
  /** Texto do atalho ("Últimos 7 dias"). */
  label: string;
  /** Data ou período que o atalho aplica. */
  value: string | DateRange;
}

export interface DateFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Data em ISO ou `{ start, end }` com `range` (controlado). */
  value?: CalendarValue;
  /** Valor inicial (não controlado). */
  defaultValue?: CalendarValue;
  /** Chamada com a nova data ou período. `null` quando o campo é limpo. */
  onValueChange?: (value: CalendarValue) => void;
  /** Seleciona um intervalo (início e fim), digitado como `dd/mm/aaaa – dd/mm/aaaa`. */
  range?: boolean;
  /** Data mínima (ISO). */
  min?: string;
  /** Data máxima (ISO). */
  max?: string;
  /** Bloqueia dias específicos (feriados, fins de semana). */
  isDateDisabled?: (iso: string) => boolean;
  /** Atalhos de período (Hoje, Últimos 7 dias). */
  presets?: DatePreset[];
  /** Altura do campo. */
  size?: 'sm' | 'md' | 'lg';
  /** Desabilita o campo. */
  disabled?: boolean;
  /** Marca o campo como inválido. Data que não existe marca sozinha. */
  invalid?: boolean;
  /** Mostra o botão de limpar. */
  clearable?: boolean;
  /** Texto de exemplo no campo vazio. */
  placeholder?: string;
  /** Nome do botão que abre o calendário. */
  openLabel?: string;
  /** Nome do grupo de atalhos. */
  presetsLabel?: string;
  /** Nome do botão de limpar. */
  clearLabel?: string;
  /** Liga o campo a um texto de ajuda ou erro. O Field preenche sozinho. */
  'aria-describedby'?: string;
}

const rangeText = (value: CalendarValue) => (isRange(value) ? [formatDate(value.start), formatDate(value.end)].filter(Boolean).join(' – ') : formatDate(value));

/** Campo de data: digite `dd/mm/aaaa` ou escolha no calendário. Com `range`, um período com atalhos. O valor é ISO local, sem fuso. */
export function DateField({
  value,
  defaultValue = null,
  onValueChange,
  range,
  min,
  max,
  isDateDisabled,
  presets = [],
  size = 'md',
  disabled,
  invalid,
  clearable,
  placeholder,
  openLabel = 'Abrir calendário',
  presetsLabel = 'Atalhos',
  clearLabel = 'Limpar data',
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: DateFieldProps) {
  const dialogId = useId();
  const [current, setCurrent] = useControllable<CalendarValue>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => rangeText(current));
  const [bad, setBad] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { anchorRef, panelRef } = useFloating<HTMLDivElement, HTMLDivElement>({
    open,
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') button.current?.focus();
    },
  });

  useEffect(() => {
    setText(rangeText(current));
    setBad(false);
  }, [current]);

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('.mo-calendar__day[tabindex="0"]')?.focus();
  }, [open, panelRef]);

  const { inputProps } = useMask({ mask: range ? '00/00/0000 – 00/00/0000' : '00/00/0000', value: text, unmask: false, onValueChange: setText });

  const allowed = (iso: string | null) => Boolean(iso) && !(min && iso! < min) && !(max && iso! > max) && !isDateDisabled?.(iso!);

  const commit = () => {
    if (!text.trim()) {
      setBad(false);
      if (current !== null) setCurrent(null);
      return;
    }
    if (range) {
      const [a = '', b = ''] = text.split('–').map((part) => part.trim());
      const startIso = parseDate(a);
      const endIso = parseDate(b);
      if (allowed(startIso) && allowed(endIso) && startIso! <= endIso!) setCurrent({ start: startIso, end: endIso });
      else setBad(true);
    } else {
      const iso = parseDate(text);
      if (allowed(iso)) setCurrent(iso);
      else setBad(true);
    }
  };

  const pick = (next: CalendarValue) => {
    setCurrent(next);
    if (!isRange(next) || (next.start && next.end)) {
      setOpen(false);
      button.current?.focus();
    }
  };

  return (
    <div className={cx('mo-date-field', className)} {...rest}>
      <div ref={anchorRef} className={cx('mo-input', size !== 'md' && `mo-input--${size}`)}>
        <input
          {...inputProps}
          id={id}
          className="mo-input__control"
          type="text"
          placeholder={placeholder ?? (range ? 'dd/mm/aaaa – dd/mm/aaaa' : 'dd/mm/aaaa')}
          disabled={disabled}
          autoComplete="off"
          aria-invalid={invalid || bad || undefined}
          aria-describedby={describedBy}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
          }}
        />
        {clearable && text && !disabled && (
          <button type="button" className="mo-input__action" aria-label={clearLabel} onClick={() => setCurrent(null)}>
            <Icon name="close" />
          </button>
        )}
        <button
          ref={button}
          type="button"
          className="mo-input__action"
          aria-label={openLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={dialogId}
          disabled={disabled}
          onClick={() => setOpen((state) => !state)}
        >
          <Icon name="calendar" />
        </button>
      </div>
      <div ref={panelRef} id={dialogId} className="mo-date-field__panel" popover="manual" role="dialog" aria-label={openLabel} hidden={!open}>
        {presets.length > 0 && (
          <div className="mo-date-field__presets" role="group" aria-label={presetsLabel}>
            {presets.map((preset) => (
              <button key={preset.label} type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={() => pick(preset.value)}>
                {preset.label}
              </button>
            ))}
          </div>
        )}
        {open && <Calendar range={range} value={current} onValueChange={pick} min={min} max={max} isDisabled={isDateDisabled} />}
      </div>
    </div>
  );
}

export interface TimeFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Hora em `hh:mm` (controlado). */
  value?: string | null;
  /** Hora inicial (não controlado). */
  defaultValue?: string | null;
  /** Chamada com a nova hora. `null` quando o campo é limpo. */
  onValueChange?: (value: string | null) => void;
  /** Minutos entre as opções da coluna Min. */
  step?: number;
  /** Altura do campo. */
  size?: 'sm' | 'md' | 'lg';
  /** Desabilita o campo. */
  disabled?: boolean;
  /** Marca o campo como inválido. Hora que não existe marca sozinha. */
  invalid?: boolean;
  /** Texto de exemplo no campo vazio. */
  placeholder?: string;
  /** Nome do botão que abre o painel. */
  openLabel?: string;
  /** Título da coluna das horas. */
  hourLabel?: string;
  /** Título da coluna dos minutos. */
  minuteLabel?: string;
  /** Texto do botão que preenche a hora atual. */
  nowLabel?: string;
  /** Liga o campo a um texto de ajuda ou erro. O Field preenche sozinho. */
  'aria-describedby'?: string;
}

interface TimeColumnProps {
  id: string;
  title: string;
  items: string[];
  selected: string | undefined;
  onSelect: (item: string) => void;
  onEnter: () => void;
}

/** Coluna do painel de horário: listbox com aria-activedescendant. */
function TimeColumn({ id, title, items, selected, onSelect, onEnter }: TimeColumnProps) {
  const list = useRef<HTMLUListElement>(null);
  const at = Math.max(items.indexOf(selected ?? ''), 0);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selected]);
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = items.length - 1;
    const to: Record<string, number> = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), PageDown: Math.min(at + 5, last), PageUp: Math.max(at - 5, 0), Home: 0, End: last };
    if (event.key === 'Enter') {
      event.preventDefault();
      onEnter();
    } else if (event.key in to) {
      event.preventDefault();
      onSelect(items[to[event.key] as number] as string);
    }
  };
  return (
    <div className="mo-time-field__column">
      <p className="mo-time-field__heading" id={`${id}-title`}>
        {title}
      </p>
      <ul ref={list} className="mo-time-field__list" role="listbox" tabIndex={0} aria-labelledby={`${id}-title`} aria-activedescendant={`${id}-${items[at]}`} onKeyDown={onKeyDown}>
        {items.map((item) => (
          <li key={item} id={`${id}-${item}`} className="mo-time-field__option" role="option" aria-selected={item === selected} onClick={() => onSelect(item)}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

const two = (n: number) => String(n).padStart(2, '0');

/** Campo de horário (24 h): digite `hh:mm` ou escolha nas colunas Hora e Min. O painel só ajuda: a digitação livre vale sempre. */
export function TimeField({
  value,
  defaultValue = null,
  onValueChange,
  step = 5,
  size = 'md',
  disabled,
  invalid,
  placeholder = 'hh:mm',
  openLabel = 'Escolher horário',
  hourLabel = 'Hora',
  minuteLabel = 'Min',
  nowLabel = 'Agora',
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: TimeFieldProps) {
  const panelId = useId();
  const [current, setCurrent] = useControllable<string | null>(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(current ?? '');
  const [bad, setBad] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = (focus: boolean) => {
    setOpen(false);
    if (focus) button.current?.focus();
  };
  const { anchorRef, panelRef } = useFloating<HTMLDivElement, HTMLDivElement>({ open, onClose: (reason) => close(reason === 'escape') });

  useEffect(() => {
    setText(current ?? '');
    setBad(false);
  }, [current]);

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('[role="listbox"]')?.focus();
  }, [open, panelRef]);

  const { inputProps } = useMask({ mask: '00:00', value: text, unmask: false, onValueChange: setText });
  const hours = useMemo(() => Array.from({ length: 24 }, (_, hour) => two(hour)), []);
  const minutes = useMemo(() => Array.from({ length: Math.ceil(60 / Math.max(step, 1)) }, (_, index) => two(index * Math.max(step, 1))), [step]);
  const [hour, minute] = (current ?? '').split(':');

  const commit = () => {
    if (!text.trim()) {
      setBad(false);
      if (current !== null) setCurrent(null);
      return;
    }
    const parsed = parseTime(text);
    if (parsed) setCurrent(parsed);
    else setBad(true);
  };

  return (
    <div className={cx('mo-time-field', className)} {...rest}>
      <div ref={anchorRef} className={cx('mo-input', size !== 'md' && `mo-input--${size}`)}>
        <input
          {...inputProps}
          id={id}
          className="mo-input__control"
          type="text"
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          aria-invalid={invalid || bad || undefined}
          aria-describedby={describedBy}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit();
          }}
        />
        <button
          ref={button}
          type="button"
          className="mo-input__action"
          aria-label={openLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          disabled={disabled}
          onClick={() => setOpen((state) => !state)}
        >
          <Icon name="clock" />
        </button>
      </div>
      <div ref={panelRef} id={panelId} className="mo-time-field__panel" popover="manual" role="dialog" aria-label={openLabel} hidden={!open}>
        <div className="mo-time-field__columns">
          <TimeColumn id={`${panelId}-h`} title={hourLabel} items={hours} selected={hour} onSelect={(item) => setCurrent(`${item}:${minute ?? '00'}`)} onEnter={() => close(true)} />
          <TimeColumn id={`${panelId}-m`} title={minuteLabel} items={minutes} selected={minute} onSelect={(item) => setCurrent(`${hour ?? '00'}:${item}`)} onEnter={() => close(true)} />
        </div>
        <button
          type="button"
          className="mo-button mo-button--ghost mo-button--sm"
          onClick={() => {
            const now = new Date();
            setCurrent(`${two(now.getHours())}:${two(now.getMinutes())}`);
            close(true);
          }}
        >
          {nowLabel}
        </button>
      </div>
    </div>
  );
}
