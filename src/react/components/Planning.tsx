import { createElement, useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { addDays, addMonths, fromIso, toIso, todayIso } from '../utils/date';
import { Segmented } from './Choice';
import { Icon } from './Icon';
import { Popover } from './Popover';

export type PlanTone = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger';

/** Período em ISO (`aaaa-mm-dd`), do primeiro ao último dia à mostra. */
export interface PlanRange {
  start: string;
  end: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (stamp: string) => stamp.slice(0, 10);
const timeOf = (stamp: string) => (stamp.length > 10 ? stamp.slice(11, 16) : '');
const toDate = (stamp: string) => {
  const day = fromIso(dayOf(stamp)) ?? new Date();
  const [hour = 0, minute = 0] = timeOf(stamp).split(':').map(Number);
  day.setHours(hour || 0, minute || 0, 0, 0);
  return day;
};
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/* ------------------------------------------------------------------ Evento */

export interface CalendarEvent {
  /** Identificador estável. */
  id: string;
  /** Título do evento. */
  title: string;
  /** Começo, em ISO: `aaaa-mm-dd` (dia inteiro) ou `aaaa-mm-ddThh:mm`. */
  start: string;
  /** Fim, em ISO. Sem valor, o evento termina no dia em que começa. */
  end?: string;
  /** Evento de dia inteiro. Vale também quando `start` não tem hora. */
  allDay?: boolean;
  /** Tom do ponto e da faixa. A cor acompanha sempre um texto. */
  tone?: PlanTone;
  /** Situação curta ("Confirmado", "Lotado"). */
  status?: string;
  /** Endereço do evento. Sem ele, o evento é um botão. */
  href?: string;
}

const isAllDay = (event: CalendarEvent) => event.allDay || event.start.length <= 10;
const lastDay = (event: CalendarEvent) => dayOf(event.end ?? event.start);
const spans = (event: CalendarEvent) => isAllDay(event) || lastDay(event) !== dayOf(event.start);

function whenText(event: CalendarEvent, locale: string): string {
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const start = date.format(toDate(event.start));
  const end = lastDay(event) !== dayOf(event.start) ? date.format(toDate(event.end ?? event.start)) : '';
  if (isAllDay(event)) return end ? `${start} a ${end}` : `${start}, dia inteiro`;
  const from = timeOf(event.start);
  const to = event.end ? timeOf(event.end) : '';
  return end ? `${start}, ${from} a ${end}${to ? `, ${to}` : ''}` : `${start}, ${from}${to ? ` às ${to}` : ''}`;
}

export interface EventItemProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** O evento: título, começo, fim, dia inteiro, tom e situação. */
  event: CalendarEvent;
  /** `row`: a linha com quando, título e situação (listas). `chip`: a etiqueta curta de um dia da grade. */
  layout?: 'row' | 'chip';
  /** Linha: o texto de quando acontece. Sem valor, o dia e a hora, tirados do evento. */
  when?: string;
  /** Etiqueta: faixa preenchida. Sem valor, vale para o dia inteiro e para o evento que passa de um dia. */
  bar?: boolean;
  /** Etiqueta em faixa: o pedaço de um dia que segue de outro (encosta na borda de antes). */
  continued?: boolean;
  /** Etiqueta em faixa: o pedaço de um dia que segue no próximo (encosta na borda de depois). */
  continues?: boolean;
  /** Etiqueta em faixa: mostra o título. Nos dias seguintes da mesma faixa, `false` deixa só a cor (o título fica para o leitor de tela). */
  lead?: boolean;
  /** Idioma das datas. */
  locale?: string;
  /** A pessoa abriu o evento. Com `href`, chame `event.preventDefault()` para navegar pelo roteador. */
  onOpen?: (event: CalendarEvent, click: MouseEvent<HTMLElement>) => void;
}

/** Um evento de calendário: o ponto na cor do tom, quando acontece, o título e a situação. É um link (com `href`) ou um botão. */
export function EventItem({ event, layout = 'row', when, bar, continued, continues, lead = true, locale = 'pt-BR', onOpen, className, ...rest }: EventItemProps) {
  const filled = layout === 'chip' && (bar ?? spans(event));
  const time = layout === 'chip' && !filled ? timeOf(event.start) : '';
  const classes = cx('mo-event', `mo-event--${layout}`, `mo-event--${event.tone ?? 'brand'}`, filled && 'mo-event--bar', continued && 'mo-event--continued', continues && 'mo-event--continues', className);
  const content =
    layout === 'row' ? (
      <>
        <span className="mo-event__dot" aria-hidden="true" />
        <span className="mo-event__when">{when ?? whenText(event, locale)}</span>
        <span className="mo-event__title">{event.title}</span>
        {event.status && <span className="mo-event__status">{event.status}</span>}
      </>
    ) : (
      <>
        {!filled && <span className="mo-event__dot" aria-hidden="true" />}
        {time && <span className="mo-event__time">{time}</span>}
        <span className={cx('mo-event__title', !lead && 'mo-sr-only')}>{event.title}</span>
        {filled && <span className="mo-sr-only">, {isAllDay(event) && lastDay(event) === dayOf(event.start) ? 'dia inteiro' : whenText(event, locale)}</span>}
      </>
    );
  return event.href
    ? createElement('a', { className: classes, href: event.href, onClick: (click: MouseEvent<HTMLElement>) => onOpen?.(event, click), ...rest }, content)
    : createElement('button', { type: 'button', className: classes, onClick: (click: MouseEvent<HTMLElement>) => onOpen?.(event, click), ...rest }, content);
}

/* ------------------------------------------------------------------ Calendário de eventos */

export interface EventCalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Os eventos do período à mostra. Podem vir a mais: o calendário usa só os que caem nos dias que mostra. */
  events?: CalendarEvent[];
  /** O mês à mostra, em ISO (`aaaa-mm`; uma data inteira também serve). Sem valor, o mês de hoje. */
  month?: string;
  /** Chamada quando a pessoa troca de mês. */
  onMonthChange?: (month: string) => void;
  /** Grade do mês ou lista. Em área estreita o calendário mostra a lista, qualquer que seja o valor. */
  view?: 'month' | 'list';
  /** Chamada quando a pessoa troca a visualização. */
  onViewChange?: (view: 'month' | 'list') => void;
  /** O dia escolhido, em ISO (`aaaa-mm-dd`). Liga uma lista ou um painel ao dia. */
  selected?: string;
  /** Chamada quando a pessoa escolhe um dia. */
  onSelectedChange?: (day: string) => void;
  /** A busca do período está em curso: um indicador ao lado do mês, com `aria-busy`. Os eventos já à mostra ficam. */
  loading?: boolean;
  /** Quantas linhas de evento cabem num dia da grade. O que passa vira "+N mais". */
  maxPerDay?: number;
  /** Primeiro dia da semana: 0 é domingo, 1 é segunda. */
  weekStart?: number;
  /** Nome do calendário para o leitor de tela. */
  label?: string;
  /** Texto da lista quando o mês não tem evento. */
  emptyText?: string;
  /** Nível do título do mês. Os dias da lista ficam um nível abaixo. */
  headingLevel?: 2 | 3 | 4;
  /** Idioma dos nomes de mês e dia. */
  locale?: string;
  /** O período à mostra mudou (ao abrir e a cada troca de mês): do primeiro ao último dia da grade. É a hora de buscar. */
  onRangeChange?: (range: PlanRange) => void;
  /** A pessoa abriu um evento. */
  onEventOpen?: (event: CalendarEvent, click: MouseEvent<HTMLElement>) => void;
  /** A pessoa pediu um evento novo, no dia escolhido. Sem a função, o botão não aparece. */
  onEventCreate?: (day: string) => void;
}

interface DayCell {
  iso: string;
  outside: boolean;
  events: CalendarEvent[];
  rows: (CalendarEvent | null)[];
  more: number;
}

const NARROW = 560;

/** Calendário com eventos: o mês em grade, com os eventos dentro de cada dia, ou em lista. O calendário não busca nem grava: avisa o período e a tela busca. */
export function EventCalendar({
  events = [],
  month,
  onMonthChange,
  view,
  onViewChange,
  selected,
  onSelectedChange,
  loading,
  maxPerDay = 3,
  weekStart = 0,
  label = 'Calendário de eventos',
  emptyText = 'Nenhum evento neste mês',
  headingLevel = 3,
  locale = 'pt-BR',
  onRangeChange,
  onEventOpen,
  onEventCreate,
  className,
  ...rest
}: EventCalendarProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const today = todayIso();
  const [shownMonth, setMonth] = useControllable<string>(month, today.slice(0, 7), onMonthChange);
  const [wanted, setView] = useControllable<'month' | 'list'>(view, 'month', onViewChange);
  const [picked, setPicked] = useControllable<string>(selected, '', onSelectedChange);
  const [narrow, setNarrow] = useState(false);
  const monthKey = shownMonth.slice(0, 7);
  const [cursor, setCursor] = useState(() => (today.startsWith(monthKey) ? today : `${monthKey}-01`));
  const focusCursor = useRef(false);
  const shown = narrow ? 'list' : wanted;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      setNarrow(width > 0 && width < NARROW);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // O dia em foco acompanha o mês à mostra.
  useEffect(() => {
    setCursor((current) => (current.startsWith(monthKey) ? current : picked.startsWith(monthKey) ? picked : today.startsWith(monthKey) ? today : `${monthKey}-01`));
  }, [monthKey, picked, today]);
  useEffect(() => {
    if (!focusCursor.current) return;
    focusCursor.current = false;
    root.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor, shown]);

  const formats = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
      full: new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
    }),
    [locale],
  );

  const weeks = useMemo(() => {
    const first = fromIso(`${monthKey}-01`) ?? new Date();
    const offset = (first.getDay() - weekStart + 7) % 7;
    const start = addDays(toIso(first), -offset);
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const count = Math.ceil((offset + days) / 7);
    const out: DayCell[][] = [];
    for (let w = 0; w < count; w++) {
      const isos = Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d));
      const lanes: (CalendarEvent | null)[][] = isos.map(() => []);
      const inDay = (event: CalendarEvent, iso: string) => dayOf(event.start) <= iso && lastDay(event) >= iso;
      const week = events.filter((event) => isos.some((iso) => inDay(event, iso)));
      // As faixas (dia inteiro ou mais de um dia) ocupam a mesma linha em todos os dias da semana.
      const bars = week.filter(spans).sort((a, b) => a.start.localeCompare(b.start) || lastDay(b).localeCompare(lastDay(a)));
      for (const event of bars) {
        const at = isos.map((iso, index) => (inDay(event, iso) ? index : -1)).filter((index) => index >= 0);
        let lane = 0;
        while (at.some((index) => lanes[index]?.[lane])) lane++;
        for (const index of at) {
          const column = lanes[index] ?? [];
          while (column.length < lane) column.push(null);
          column[lane] = event;
        }
      }
      const timed = week.filter((event) => !spans(event)).sort((a, b) => a.start.localeCompare(b.start));
      isos.forEach((iso, index) => {
        const column = lanes[index] ?? [];
        for (const event of timed.filter((item) => dayOf(item.start) === iso)) {
          const free = column.findIndex((slot) => !slot);
          if (free >= 0) column[free] = event;
          else column.push(event);
        }
      });
      out.push(
        isos.map((iso, index) => {
          const column = lanes[index] ?? [];
          const all = column.filter((event): event is CalendarEvent => Boolean(event));
          const rows = column.slice(0, maxPerDay);
          return { iso, outside: !iso.startsWith(monthKey), events: all, rows, more: all.length - rows.filter(Boolean).length };
        }),
      );
    }
    return out;
  }, [events, monthKey, weekStart, maxPerDay]);

  const range = `${weeks[0]?.[0]?.iso ?? ''}/${weeks.at(-1)?.[6]?.iso ?? ''}`;
  const notifyRange = useRef(onRangeChange);
  notifyRange.current = onRangeChange;
  useEffect(() => {
    const [start = '', end = ''] = range.split('/');
    if (start && end) notifyRange.current?.({ start, end });
  }, [range]);

  const goTo = (iso: string, focus = false) => {
    focusCursor.current = focus;
    setCursor(iso);
    if (!iso.startsWith(monthKey)) setMonth(iso.slice(0, 7));
  };
  const shift = (months: number) => setMonth(addMonths(`${monthKey}-01`, months).slice(0, 7));
  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (!(event.target as HTMLElement).matches('[data-day]')) return;
    const column = (((fromIso(cursor)?.getDay() ?? 0) - weekStart + 7) % 7) as number;
    const moves: Record<string, string> = {
      ArrowLeft: addDays(cursor, -1),
      ArrowRight: addDays(cursor, 1),
      ArrowUp: addDays(cursor, -7),
      ArrowDown: addDays(cursor, 7),
      Home: addDays(cursor, -column),
      End: addDays(cursor, 6 - column),
      PageUp: addMonths(cursor, -1),
      PageDown: addMonths(cursor, 1),
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    goTo(next, true);
  };

  const dayLabel = (day: DayCell) => {
    const count = day.events.length;
    return `${formats.full.format(fromIso(day.iso) ?? new Date())}${count ? `, ${count} ${count === 1 ? 'evento' : 'eventos'}` : ''}${day.iso === today ? ', hoje' : ''}`;
  };
  const weekdays = weeks[0]?.map((day) => fromIso(day.iso) ?? new Date()) ?? [];
  const agenda = weeks.flat().filter((day) => !day.outside && day.events.length > 0);
  const title = capital(formats.month.format(fromIso(`${monthKey}-01`) ?? new Date()));

  return (
    <div ref={root} className={cx('mo-event-calendar', className)} role="group" aria-label={label} aria-busy={loading || undefined} {...rest}>
      <div className="mo-event-calendar__toolbar">
        <div className="mo-event-calendar__nav">
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Mês anterior" onClick={() => shift(-1)}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Próximo mês" onClick={() => shift(1)}>
            <Icon name="chevron-right" />
          </button>
          {createElement(`h${headingLevel}`, { className: 'mo-event-calendar__title', id: `${id}-title`, 'aria-live': 'polite' }, title)}
          {loading && <span className="mo-spinner mo-spinner--sm" role="status" aria-label="Carregando" />}
        </div>
        <div className="mo-event-calendar__tools">
          <button
            type="button"
            className="mo-button mo-button--ghost mo-button--sm"
            onClick={() => {
              setPicked(today);
              goTo(today);
            }}
          >
            Hoje
          </button>
          {!narrow && (
            <Segmented
              size="sm"
              label="Visualização"
              value={wanted}
              onValueChange={setView}
              options={[
                { id: 'month', label: 'Mês' },
                { id: 'list', label: 'Lista' },
              ]}
            />
          )}
          {onEventCreate && (
            <button type="button" className="mo-button mo-button--primary mo-button--sm" onClick={() => onEventCreate(picked || cursor)}>
              <Icon name="plus" />
              Novo evento
            </button>
          )}
        </div>
      </div>

      {shown === 'month' ? (
        <table className="mo-event-calendar__grid" aria-labelledby={`${id}-title`} onKeyDown={onKeyDown}>
          <thead>
            <tr>
              {weekdays.map((date) => (
                <th key={date.getDay()} scope="col" abbr={formats.weekdayLong.format(date)}>
                  {formats.weekday.format(date).replace('.', '')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]?.iso}>
                {week.map((day, column) => (
                  <td key={day.iso} className={cx('mo-event-calendar__day', day.outside && 'mo-event-calendar__day--outside', day.iso === today && 'mo-event-calendar__day--today', day.iso === picked && 'mo-event-calendar__day--selected')}>
                    <button
                      type="button"
                      className="mo-event-calendar__number"
                      data-day={day.iso}
                      tabIndex={day.iso === cursor ? 0 : -1}
                      aria-label={dayLabel(day)}
                      aria-pressed={day.iso === picked}
                      aria-current={day.iso === today ? 'date' : undefined}
                      onClick={() => {
                        setPicked(day.iso);
                        goTo(day.iso);
                      }}
                    >
                      {Number(day.iso.slice(8))}
                    </button>
                    {(day.rows.length > 0 || day.more > 0) && (
                      <ul className="mo-event-calendar__events" role="list">
                        {day.rows.map((event, row) => (
                          <li key={event ? event.id : `gap-${row}`} aria-hidden={event ? undefined : true}>
                            {event && (
                              <EventItem
                                event={event}
                                layout="chip"
                                locale={locale}
                                continued={spans(event) && dayOf(event.start) < day.iso}
                                continues={spans(event) && lastDay(event) > day.iso}
                                lead={!spans(event) || dayOf(event.start) === day.iso || column === 0}
                                onOpen={onEventOpen}
                              />
                            )}
                          </li>
                        ))}
                        {day.more > 0 && (
                          <li>
                            <Popover
                              heading={capital(formats.full.format(fromIso(day.iso) ?? new Date()))}
                              trigger={(props) => (
                                <button {...props} className="mo-event-calendar__more" aria-label={`+${day.more} mais: ver os ${day.events.length} eventos de ${formats.full.format(fromIso(day.iso) ?? new Date())}`}>
                                  +{day.more} mais
                                </button>
                              )}
                            >
                              <ul className="mo-event-calendar__list" role="list">
                                {day.events.map((event) => (
                                  <li key={event.id}>
                                    <EventItem event={event} locale={locale} onOpen={onEventOpen} />
                                  </li>
                                ))}
                              </ul>
                            </Popover>
                          </li>
                        )}
                      </ul>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : agenda.length === 0 ? (
        <p className="mo-event-calendar__empty">{emptyText}</p>
      ) : (
        <ol className="mo-event-calendar__agenda" aria-labelledby={`${id}-title`}>
          {agenda.map((day) => (
            <li key={day.iso} className={cx('mo-event-calendar__agenda-day', day.iso === today && 'mo-event-calendar__agenda-day--today')}>
              {createElement(`h${Math.min(headingLevel + 1, 6)}`, { className: 'mo-event-calendar__agenda-title' }, capital(formats.full.format(fromIso(day.iso) ?? new Date())), day.iso === today ? ' · hoje' : '')}
              <ul className="mo-event-calendar__list" role="list">
                {day.events.map((event) => (
                  <li key={event.id}>
                    <EventItem event={event} locale={locale} when={isAllDay(event) ? 'Dia inteiro' : `${timeOf(event.start)}${event.end && timeOf(event.end) ? ` às ${timeOf(event.end)}` : ''}`} onOpen={onEventOpen} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Agenda */

export interface ScheduleResource {
  /** Identificador do recurso. */
  id: string;
  /** Nome do recurso (a sala, a equipe, a fase). */
  label: string;
  /** Texto de apoio abaixo do nome. */
  description?: string;
}

export interface ScheduleItem {
  /** Identificador estável. */
  id: string;
  /** Id do recurso em que o item acontece. */
  resourceId: string;
  /** Título do item. */
  title: string;
  /** Começo, em ISO (`aaaa-mm-ddThh:mm` ou `aaaa-mm-dd`). */
  start: string;
  /** Fim, em ISO. */
  end: string;
  /** Tom da faixa. */
  tone?: PlanTone;
  /** Situação curta. */
  status?: string;
  /** Vagas ocupadas. */
  taken?: number;
  /** Total de vagas. Com `taken` igual ao total, a faixa diz "lotado". */
  capacity?: number;
  /** Endereço do item. Sem ele, a faixa é um botão. */
  href?: string;
}

export interface ScheduleSlot {
  /** O recurso da linha. */
  resource: ScheduleResource;
  /** Começo do horário, em ISO. */
  start: string;
}

export interface ScheduleBarProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** O item: título, começo, fim, tom, situação e vagas. */
  item: ScheduleItem;
  /** O texto de quando acontece. Sem valor, o dia e a hora, tirados do item. */
  when?: string;
  /** O item começou antes do período à mostra: a ponta do começo fica reta e tracejada. */
  continued?: boolean;
  /** O item segue depois do período à mostra: a ponta do fim fica reta e tracejada. */
  continues?: boolean;
  /** Idioma das datas. */
  locale?: string;
  /** A pessoa abriu o item. */
  onOpen?: (item: ScheduleItem, click: MouseEvent<HTMLElement>) => void;
}

/** A faixa de um item da agenda: o título, as vagas ("8 de 10"), quando acontece e a situação. É um link (com `href`) ou um botão. */
export function ScheduleBar({ item, when, continued, continues, locale = 'pt-BR', onOpen, className, ...rest }: ScheduleBarProps) {
  const full = item.capacity != null && item.taken != null && item.taken >= item.capacity;
  const seats = item.capacity != null && item.taken != null ? `${item.taken} de ${item.capacity}` : '';
  const text = when ?? whenText({ id: item.id, title: item.title, start: item.start, end: item.end }, locale);
  const content = (
    <>
      <span className="mo-schedule-bar__title">{item.title}</span>
      {seats && (
        <span className="mo-schedule-bar__seats">
          <span className="mo-sr-only">, </span>
          {seats}
          {full && <span className="mo-sr-only"> vagas, lotado</span>}
        </span>
      )}
      <span className="mo-schedule-bar__when">
        <span className="mo-sr-only">, </span>
        {text}
      </span>
      {item.status && (
        <span className="mo-schedule-bar__status">
          <span className="mo-sr-only">, </span>
          {item.status}
        </span>
      )}
    </>
  );
  const props = {
    className: cx('mo-schedule-bar', `mo-schedule-bar--${item.tone ?? 'brand'}`, full && 'mo-schedule-bar--full', continued && 'mo-schedule-bar--continued', continues && 'mo-schedule-bar--continues', className),
    title: `${item.title} · ${text}`,
    onClick: (click: MouseEvent<HTMLElement>) => onOpen?.(item, click),
    ...rest,
  };
  return item.href ? createElement('a', { href: item.href, ...props }, content) : createElement('button', { type: 'button', ...props }, content);
}

export type ScheduleZoom = 'day' | 'week' | 'month';

export interface ScheduleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** As linhas da agenda, na ordem em que aparecem. */
  resources: ScheduleResource[];
  /** Os itens do período à mostra. Podem vir a mais: a agenda usa só os que caem no período e têm recurso na lista. */
  items?: ScheduleItem[];
  /** O período à mostra: `day` (em horas), `week` ou `month` (em dias). */
  zoom?: ScheduleZoom;
  /** Chamada quando a pessoa troca o período. */
  onZoomChange?: (zoom: ScheduleZoom) => void;
  /** Um dia do período à mostra, em ISO (`aaaa-mm-dd`). Sem valor, hoje. */
  date?: string;
  /** Chamada quando a pessoa anda no tempo. */
  onDateChange?: (date: string) => void;
  /** Os períodos que a pessoa pode escolher. Com um só, o seletor some. */
  zooms?: ScheduleZoom[];
  /** A busca do período está em curso: um indicador ao lado do título, com `aria-busy`. Os itens já à mostra ficam. */
  loading?: boolean;
  /** Mostra a linha de agora, quando o período inclui este momento. */
  showNow?: boolean;
  /** Primeiro dia da semana: 0 é domingo, 1 é segunda. */
  weekStart?: number;
  /** Primeira e última hora do dia no período `day`. */
  hours?: [number, number];
  /** Nome da agenda para o leitor de tela. */
  label?: string;
  /** Título da coluna dos recursos. */
  resourceLabel?: string;
  /** Texto de quando não há recurso para mostrar. */
  emptyText?: string;
  /** Nível do título do período. Os recursos ficam um nível abaixo. */
  headingLevel?: 2 | 3 | 4;
  /** Idioma das datas. */
  locale?: string;
  /** O período à mostra mudou (ao abrir e a cada troca): do primeiro ao último dia. É a hora de buscar. */
  onRangeChange?: (range: PlanRange) => void;
  /** A pessoa abriu um item. */
  onItemOpen?: (item: ScheduleItem, click: MouseEvent<HTMLElement>) => void;
  /** A pessoa pediu um item novo: o recurso e o horário da coluna em que clicou. Sem a função, a agenda é só de leitura. */
  onSlotSelect?: (slot: ScheduleSlot) => void;
}

const ZOOM_LABEL: Record<ScheduleZoom, string> = { day: 'Dia', week: 'Semana', month: 'Mês' };

/** Agenda: os recursos em linhas e o tempo na horizontal, com cada item como uma faixa do começo ao fim dele. Mostra o que se cruza e onde há horário livre. */
export function Schedule({
  resources,
  items = [],
  zoom,
  onZoomChange,
  date,
  onDateChange,
  zooms = ['day', 'week', 'month'],
  loading,
  showNow = true,
  weekStart = 0,
  hours = [7, 20],
  label = 'Agenda',
  resourceLabel = 'Recurso',
  emptyText = 'Nenhum recurso para mostrar',
  headingLevel = 3,
  locale = 'pt-BR',
  onRangeChange,
  onItemOpen,
  onSlotSelect,
  className,
  ...rest
}: ScheduleProps) {
  const id = useId();
  const [scale, setScale] = useControllable<ScheduleZoom>(zoom, zooms.includes('week') ? 'week' : (zooms[0] ?? 'week'), onZoomChange);
  const [day, setDay] = useControllable<string>(date, todayIso(), onDateChange);
  const [now, setNow] = useState(() => Date.now());
  const body = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  // Quando a agenda rola para os lados, ela entra na ordem do Tab para as setas rolarem.
  useEffect(() => {
    const element = body.current;
    if (!element) return;
    const measure = () => setScrolls(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [scale, resources.length]);
  useEffect(() => {
    if (!showNow) return;
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, [showNow]);

  const period = useMemo(() => {
    const base = fromIso(day) ?? new Date();
    const dayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric' });
    const long = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    const short = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    const today = todayIso();
    if (scale === 'day') {
      const [from, to] = hours;
      const start = new Date(base);
      start.setHours(from, 0, 0, 0);
      const end = new Date(base);
      end.setHours(to, 0, 0, 0);
      return {
        start: start.getTime(),
        end: end.getTime(),
        first: day,
        last: day,
        title: capital(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(base)),
        columns: Array.from({ length: to - from }, (_, index) => ({ key: `${from + index}`, label: `${pad(from + index)}h`, today: false, stamp: `${day}T${pad(from + index)}:00` })),
      };
    }
    const first = scale === 'week' ? addDays(day, -((base.getDay() - weekStart + 7) % 7)) : `${day.slice(0, 7)}-01`;
    const count = scale === 'week' ? 7 : new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const last = addDays(first, count - 1);
    const start = toDate(first).getTime();
    const end = toDate(addDays(last, 1)).getTime();
    return {
      start,
      end,
      first,
      last,
      title: scale === 'week' ? `${short.format(toDate(first))} a ${long.format(toDate(last))}` : capital(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(base)),
      columns: Array.from({ length: count }, (_, index) => {
        const iso = addDays(first, index);
        return { key: iso, label: scale === 'week' ? dayFormat.format(toDate(iso)).replace('.', '') : String(Number(iso.slice(8))), today: iso === today, stamp: iso };
      }),
    };
  }, [day, scale, weekStart, hours, locale]);

  const notify = useRef(onRangeChange);
  notify.current = onRangeChange;
  useEffect(() => {
    notify.current?.({ start: period.first, end: period.last });
  }, [period.first, period.last]);

  const byDay = scale !== 'day';
  const rows = useMemo(() => {
    const total = period.end - period.start;
    return resources.map((resource) => {
      const bars = items
        .filter((item) => item.resourceId === resource.id)
        .map((item) => {
          // Em semana e mês a unidade é o dia: o item ocupa a coluna inteira de cada dia em que acontece.
          if (byDay) {
            const endsAtMidnight = item.end.length > 10 && timeOf(item.end) === '00:00' && dayOf(item.end) > dayOf(item.start);
            return { item, from: toDate(dayOf(item.start)).getTime(), to: toDate(addDays(dayOf(item.end), endsAtMidnight ? 0 : 1)).getTime() };
          }
          const from = toDate(item.start).getTime();
          // Um fim sem hora vale até o fim daquele dia.
          const to = item.end.length <= 10 ? toDate(addDays(item.end, 1)).getTime() : toDate(item.end).getTime();
          return { item, from, to };
        })
        .filter((bar) => bar.to > period.start && bar.from < period.end)
        .sort((a, b) => a.from - b.from || b.to - a.to);
      // Itens que se cruzam vão para pistas diferentes.
      const ends: number[] = [];
      const placed = bars.map((bar) => {
        let lane = ends.findIndex((end) => end <= bar.from);
        if (lane < 0) lane = ends.length;
        ends[lane] = bar.to;
        const start = Math.max(bar.from, period.start);
        const end = Math.min(bar.to, period.end);
        return { ...bar, lane, left: (start - period.start) / total, width: (end - start) / total, continued: bar.from < period.start, continues: bar.to > period.end };
      });
      return { resource, bars: placed, lanes: Math.max(ends.length, 1) };
    });
  }, [resources, items, period.start, period.end, byDay]);

  const step = (direction: number) => setDay(scale === 'day' ? addDays(day, direction) : scale === 'week' ? addDays(day, direction * 7) : addMonths(`${day.slice(0, 7)}-01`, direction));
  const nowAt = showNow && now >= period.start && now < period.end ? (now - period.start) / (period.end - period.start) : null;
  const pickSlot = (event: MouseEvent<HTMLDivElement>, resource: ScheduleResource) => {
    if (!onSlotSelect || (event.target as HTMLElement).closest('.mo-schedule-bar')) return;
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.min(Math.floor(((event.clientX - box.left) / box.width) * period.columns.length), period.columns.length - 1);
    const column = period.columns[Math.max(index, 0)];
    if (column) onSlotSelect({ resource, start: column.stamp });
  };

  return (
    <div className={cx('mo-schedule', `mo-schedule--${scale}`, onSlotSelect && 'mo-schedule--selectable', className)} {...rest}>
      <div className="mo-schedule__toolbar">
        <div className="mo-schedule__nav">
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Período anterior" onClick={() => step(-1)}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label="Próximo período" onClick={() => step(1)}>
            <Icon name="chevron-right" />
          </button>
          {createElement(`h${headingLevel}`, { className: 'mo-schedule__title', id: `${id}-title`, 'aria-live': 'polite' }, period.title)}
          {loading && <span className="mo-spinner mo-spinner--sm" role="status" aria-label="Carregando" />}
        </div>
        <div className="mo-schedule__tools">
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={() => setDay(todayIso())}>
            Hoje
          </button>
          {zooms.length > 1 && <Segmented size="sm" label="Período" value={scale} onValueChange={setScale} options={zooms.map((option) => ({ id: option, label: ZOOM_LABEL[option] }))} />}
        </div>
      </div>
      {rows.length === 0 ? (
        !loading && <p className="mo-schedule__empty">{emptyText}</p>
      ) : (
        <div ref={body} className="mo-schedule__body" tabIndex={scrolls ? 0 : undefined} role="group" aria-label={label} aria-describedby={`${id}-title`} aria-busy={loading || undefined} style={{ ['--mo-schedule-columns' as string]: period.columns.length }}>
          <div className="mo-schedule__head" aria-hidden="true">
            <div className="mo-schedule__corner">{resourceLabel}</div>
            <div className="mo-schedule__axis">
              {period.columns.map((column) => (
                <span key={column.key} className={cx('mo-schedule__tick', column.today && 'mo-schedule__tick--today')}>
                  {column.label}
                </span>
              ))}
            </div>
          </div>
          <ul className="mo-schedule__rows" role="list">
            {rows.map((row) => (
              <li key={row.resource.id} className="mo-schedule__row">
                <div className="mo-schedule__resource">
                  <div className="mo-schedule__resource-text">
                    {createElement(`h${Math.min(headingLevel + 1, 6)}`, { className: 'mo-schedule__resource-name', id: `${id}-${row.resource.id}` }, row.resource.label)}
                    {row.resource.description && <span className="mo-schedule__resource-detail">{row.resource.description}</span>}
                  </div>
                  {onSlotSelect && (
                    <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Agendar em ${row.resource.label}`} onClick={() => onSlotSelect({ resource: row.resource, start: period.columns[0]?.stamp ?? day })}>
                      <Icon name="plus" />
                    </button>
                  )}
                </div>
                <div className="mo-schedule__track" style={{ ['--mo-schedule-lanes' as string]: row.lanes }} onClick={(event) => pickSlot(event, row.resource)}>
                  {nowAt !== null && <span className="mo-schedule__now" aria-hidden="true" style={{ ['--mo-schedule-at' as string]: nowAt }} />}
                  {row.bars.length > 0 ? (
                    <ul className="mo-schedule__items" role="list" aria-labelledby={`${id}-${row.resource.id}`}>
                      {row.bars.map((bar) => (
                        <li key={bar.item.id} className="mo-schedule__item" style={{ ['--mo-schedule-start' as string]: bar.left, ['--mo-schedule-span' as string]: bar.width, ['--mo-schedule-lane' as string]: bar.lane }}>
                          <ScheduleBar item={bar.item} locale={locale} continued={bar.continued} continues={bar.continues} onOpen={onItemOpen} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="mo-schedule__none">Nada marcado</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
