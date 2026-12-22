import { createElement, useEffect, useId, useMemo, useRef, useState, type FormEvent, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useFloating } from '../hooks/useFloating';
import { cx } from '../utils/cx';
import { normalizeText } from '../utils/filters';
import { Segmented, ToggleGroup } from './Choice';
import { Icon, type IconName } from './Icon';
import type { ActionItem } from './Popover';
import { Avatar } from './Surface';

type HeadingLevel = 2 | 3 | 4;
const heading = (level: HeadingLevel, props: HTMLAttributes<HTMLHeadingElement>, children: ReactNode) => createElement(`h${level}`, props, children);

/* ------------------------------------------------------------------ Atividade */

export type ActivityStatus = 'queued' | 'running' | 'done' | 'error' | 'canceled';

export interface ActivityTask {
  /** Identificador estável. */
  id: string;
  /** Nome da tarefa ("Exportação de turmas"). */
  title: string;
  /** Situação da tarefa. */
  status: ActivityStatus;
  /** Andamento de 0 a 100. Sem número, a barra corre sem medida. */
  progress?: number | null;
  /** Complemento da situação ("3 de 12 arquivos", o motivo da falha). */
  detail?: string;
  /** Texto do botão da tarefa concluída ("Baixar"). */
  actionLabel?: string;
  /** A tarefa pode ser cancelada enquanto está na fila ou em andamento. */
  cancelable?: boolean;
}

const ACTIVITY_TEXT: Record<ActivityStatus, string> = { queued: 'Na fila', running: 'Em andamento', done: 'Concluída', error: 'Falhou', canceled: 'Cancelada' };
const ACTIVITY_ICON: Record<ActivityStatus, IconName> = { queued: 'clock', running: 'refresh', done: 'success', error: 'error', canceled: 'minus' };
const finished = (status: ActivityStatus) => status === 'done' || status === 'error' || status === 'canceled';

export interface ActivityItemProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** A tarefa: título, situação, andamento, detalhe e os botões que ela tem. */
  item: ActivityTask;
  /** Elemento da raiz: `li` dentro de uma lista, `div` solto. */
  as?: 'li' | 'div';
  /** Mostra o X que dispensa a tarefa terminada. */
  dismissible?: boolean;
  /** A pessoa acionou o botão da tarefa (`actionLabel`). */
  onOpen?: (item: ActivityTask) => void;
  /** A pessoa pediu para cancelar uma tarefa na fila ou em andamento. */
  onCancel?: (item: ActivityTask) => void;
  /** A pessoa pediu para tentar de novo uma tarefa com erro. */
  onRetry?: (item: ActivityTask) => void;
  /** A pessoa dispensou uma tarefa terminada. */
  onDismiss?: (item: ActivityTask) => void;
}

/** Uma tarefa longa: ícone da situação, nome, a situação com o detalhe, a barra de andamento e os botões. */
export function ActivityItem({ item, as = 'div', dismissible = true, onOpen, onCancel, onRetry, onDismiss, className, ...rest }: ActivityItemProps) {
  const active = item.status === 'queued' || item.status === 'running';
  const percent = item.progress != null ? Math.round(Math.min(Math.max(item.progress, 0), 100)) : null;
  const detail = [ACTIVITY_TEXT[item.status], item.detail, item.status === 'running' && percent != null ? `${percent}%` : ''].filter(Boolean).join(' · ');
  return createElement(
    as,
    { className: cx('mo-activity-item', `mo-activity-item--${item.status}`, className), 'data-task': item.id, ...rest },
    <>
      <span className="mo-activity-item__icon" aria-hidden="true">
        {item.status === 'running' ? <span className="mo-spinner mo-spinner--sm" /> : <Icon name={ACTIVITY_ICON[item.status]} />}
      </span>
      <div className="mo-activity-item__body">
        <span className="mo-activity-item__name">{item.title}</span>
        <span className="mo-activity-item__detail">{detail}</span>
        {item.status === 'running' && <progress className="mo-progress mo-progress--sm" max={100} value={percent ?? undefined} aria-label={item.title} />}
      </div>
      <div className="mo-activity-item__actions">
        {item.status === 'done' && item.actionLabel && (
          <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={() => onOpen?.(item)}>
            {item.actionLabel}
            <span className="mo-sr-only">: {item.title}</span>
          </button>
        )}
        {item.status === 'error' && onRetry && (
          <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={() => onRetry(item)}>
            Tentar de novo
            <span className="mo-sr-only">: {item.title}</span>
          </button>
        )}
        {active && item.cancelable !== false && onCancel && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={() => onCancel(item)}>
            Cancelar
            <span className="mo-sr-only">: {item.title}</span>
          </button>
        )}
        {!active && dismissible && onDismiss && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Dispensar: ${item.title}`} onClick={() => onDismiss(item)}>
            <Icon name="close" />
          </button>
        )}
      </div>
    </>,
  );
}

export interface ActivityProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** As tarefas, na ordem em que aparecem (a mais recente primeiro). A tela mantém a lista com o que a API devolve. */
  items: ActivityTask[];
  /** Título do painel. */
  heading?: string;
  /** Mostra o botão que recolhe a lista. Recolhido, o painel fica só com o resumo e uma barra com o andamento geral. */
  collapsible?: boolean;
  /** Lista à vista no início. */
  defaultExpanded?: boolean;
  /** Mostra "Limpar concluídas" quando há duas ou mais tarefas terminadas. */
  clearable?: boolean;
  /** Texto de quando não há tarefas. */
  emptyText?: string;
  /** A pessoa acionou o botão da tarefa. */
  onItemOpen?: (item: ActivityTask) => void;
  /** A pessoa pediu para cancelar uma tarefa. */
  onItemCancel?: (item: ActivityTask) => void;
  /** A pessoa pediu para tentar de novo. */
  onRetry?: (item: ActivityTask) => void;
  /** A pessoa dispensou uma tarefa terminada. A tela tira o item de `items`. */
  onDismiss?: (item: ActivityTask) => void;
  /** A pessoa pediu para limpar as terminadas. A tela tira os itens de `items`. */
  onClear?: (items: ActivityTask[]) => void;
}

/** Painel com as tarefas longas da pessoa: a situação e o andamento de cada uma, com cancelar, tentar de novo e dispensar. */
export function Activity({ items, heading: title = 'Atividade', collapsible, defaultExpanded = true, clearable = true, emptyText = 'Nenhuma tarefa em andamento', onItemOpen, onItemCancel, onRetry, onDismiss, onClear, className, ...rest }: ActivityProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [spoken, setSpoken] = useState('');
  const previous = useRef(new Map<string, ActivityStatus>());
  const running = items.filter((item) => !finished(item.status));
  const ended = items.filter((item) => finished(item.status));
  const measured = running.filter((item) => item.progress != null);
  const overall = measured.length ? measured.reduce((sum, item) => sum + (item.progress ?? 0), 0) / measured.length : null;
  const summary = running.length ? `${running.length} em andamento` : items.length ? 'Tudo concluído' : '';

  // Só o fim de uma tarefa é anunciado; o andamento não.
  useEffect(() => {
    for (const item of items) {
      const before = previous.current.get(item.id);
      if (before && !finished(before) && finished(item.status)) setSpoken(`${item.title}: ${ACTIVITY_TEXT[item.status].toLowerCase()}`);
    }
    previous.current = new Map(items.map((item) => [item.id, item.status]));
  }, [items]);

  // Depois de dispensar, o foco vai para a tarefa vizinha ou para o título do painel.
  const dismiss = (item: ActivityTask) => {
    const index = items.indexOf(item);
    const next = items[index + 1] ?? items[index - 1];
    onDismiss?.(item);
    requestAnimationFrame(() => (root.current?.querySelector<HTMLElement>(next ? `[data-task="${CSS.escape(next.id)}"] button` : `#${CSS.escape(id)}-title`) ?? root.current?.querySelector<HTMLElement>(`#${CSS.escape(id)}-title`))?.focus());
  };

  return (
    <div ref={root} className={cx('mo-activity', className)} role="region" aria-labelledby={`${id}-title`} {...rest}>
      <div className="mo-activity__header">
        <p className="mo-activity__title" id={`${id}-title`} tabIndex={-1}>
          {title}
        </p>
        {summary && <span className="mo-activity__summary">{summary}</span>}
        {clearable && ended.length >= 2 && onClear && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={() => onClear(ended)}>
            Limpar concluídas
          </button>
        )}
        {collapsible && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon mo-activity__toggle" aria-expanded={expanded} aria-controls={`${id}-panel`} aria-label={expanded ? 'Recolher atividade' : 'Mostrar atividade'} onClick={() => setExpanded(!expanded)}>
            <Icon name={expanded ? 'chevron-up' : 'chevron-down'} />
          </button>
        )}
      </div>
      {!expanded && running.length > 0 && <progress className="mo-progress mo-progress--sm" max={100} value={overall ?? undefined} aria-label="Andamento geral" />}
      <div id={`${id}-panel`} hidden={!expanded}>
        {items.length === 0 ? (
          <p className="mo-activity__empty">{emptyText}</p>
        ) : (
          <ul className="mo-activity__list" role="list">
            {items.map((item) => (
              <ActivityItem key={item.id} as="li" item={item} onOpen={onItemOpen} onCancel={onItemCancel} onRetry={onRetry} onDismiss={onDismiss ? dismiss : undefined} />
            ))}
          </ul>
        )}
      </div>
      <span className="mo-sr-only" role="status">
        {spoken}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ Oferta */

export interface Offer {
  /** Identificador estável. */
  id: string;
  /** Nome da oferta. */
  name: string;
  /** O que ela faz, em uma ou duas linhas. */
  description?: string;
  /** Categoria ("Trilha", "Mentoria"). */
  category?: string;
  /** Situação curta ("Novo", "Contratado"). */
  status?: string;
  /** Preço já formatado ("R$ 49,90/mês", "Incluído no plano"). */
  price?: string;
  /** Endereço da página da oferta. Sem ele, o título vira botão. */
  href?: string;
  /** Endereço do logo. Sem ele, um ícone. */
  logo?: string;
  /** Ícone no lugar do logo. */
  icon?: IconName;
}

export interface OfferCardProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** A oferta. Sem ela (`null`), o card mostra o esqueleto de carregamento. */
  offer: Offer | null;
  /** Marca o card como o escolhido: a oferta aberta no painel ao lado. */
  selected?: boolean;
  /** Ações da oferta, no rodapé. A primeira ganha o botão de mais destaque. */
  actions?: ActionItem[];
  /** `card`: bloco de uma grade. `row`: linha de uma lista, com o preço e as ações no fim. */
  layout?: 'card' | 'row';
  /** Nível do título, para o card seguir a hierarquia da página. */
  headingLevel?: HeadingLevel;
  /** Card só de leitura: o título deixa de ser link. As ações continuam. */
  isStatic?: boolean;
  /** A pessoa abriu a oferta. Com `href`, chame `event.preventDefault()` para navegar pelo roteador. */
  onOfferOpen?: (offer: Offer, event: MouseEvent<HTMLElement>) => void;
  /** A pessoa escolheu uma ação. */
  onAction?: (action: ActionItem, offer: Offer) => void;
}

/** Card de uma oferta da vitrine: logo, nome, o que faz, categoria, situação, preço e ações. O card inteiro leva à página da oferta. */
export function OfferCard({ offer, selected, actions = [], layout = 'card', headingLevel = 3, isStatic, onOfferOpen, onAction, className, ...rest }: OfferCardProps) {
  if (!offer) {
    return (
      <article className={cx('mo-card', 'mo-card--subtle', 'mo-offer-card', 'mo-offer-card--loading', layout === 'row' && 'mo-offer-card--row', className)} aria-busy="true" {...rest}>
        <span className="mo-skeleton mo-skeleton--circle" />
        <span className="mo-skeleton mo-skeleton--title" />
        <span className="mo-skeleton" />
        <span className="mo-sr-only">Carregando</span>
      </article>
    );
  }
  const name = isStatic ? (
    offer.name
  ) : offer.href ? (
    <a className="mo-offer-card__link" href={offer.href} aria-current={selected ? 'true' : undefined} onClick={(event) => onOfferOpen?.(offer, event)}>
      {offer.name}
    </a>
  ) : (
    <button type="button" className="mo-offer-card__link" aria-current={selected ? 'true' : undefined} onClick={(event) => onOfferOpen?.(offer, event)}>
      {offer.name}
    </button>
  );
  return (
    <article className={cx('mo-card', 'mo-card--subtle', 'mo-offer-card', layout === 'row' && 'mo-offer-card--row', selected && 'mo-offer-card--selected', !isStatic && 'mo-offer-card--interactive', className)} {...rest}>
      <span className="mo-offer-card__logo" aria-hidden="true">
        {offer.logo ? <img src={offer.logo} alt="" /> : <Icon name={offer.icon ?? 'sparkle'} size={24} />}
      </span>
      <div className="mo-offer-card__body">
        <div className="mo-offer-card__heading">
          {heading(headingLevel, { className: 'mo-offer-card__title' }, name)}
          {offer.status && <span className="mo-badge mo-badge--sm mo-badge--brand">{offer.status}</span>}
        </div>
        {offer.category && <span className="mo-offer-card__category">{offer.category}</span>}
        {offer.description && <p className="mo-offer-card__description">{offer.description}</p>}
      </div>
      {(offer.price || actions.length > 0) && (
        <div className="mo-offer-card__footer">
          {offer.price && <span className="mo-offer-card__price">{offer.price}</span>}
          {actions.length > 0 && (
            <div className="mo-offer-card__actions">
              {actions.map((action, index) => (
                <button key={action.id} type="button" className={cx('mo-button mo-button--sm', index === 0 ? 'mo-button--primary' : 'mo-button--secondary')} disabled={action.disabled} onClick={() => onAction?.(action, offer)}>
                  {action.label}
                  <span className="mo-sr-only">: {offer.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ Ajuda */

export interface HelpResult {
  /** Identificador estável. */
  id: string;
  /** Título do artigo. */
  title: string;
  /** Resumo de uma ou duas linhas. */
  summary?: string;
  /** Id da categoria do artigo. */
  category?: string;
  /** Endereço do artigo. */
  href?: string;
}

export interface HelpCategory {
  /** Identificador da categoria. */
  id: string;
  /** Nome da categoria. */
  label: string;
}

export interface HelpSearchProps extends Omit<HTMLAttributes<HTMLDivElement>, 'results' | 'onSubmit'> {
  /** Texto da busca, avisado depois de uma pausa na digitação e na hora quando a caixa é esvaziada. */
  onQueryChange?: (query: string) => void;
  /** A pessoa buscou com Enter ou com o botão. */
  onSearchSubmit?: (query: string) => void;
  /** Artigos encontrados para a busca atual. `null` enquanto não houve busca: a área de resultados não aparece. */
  results?: HelpResult[] | null;
  /** Categorias da ajuda: dão o nome da etiqueta de cada resultado e o filtro acima da lista. */
  categories?: HelpCategory[];
  /** Categorias marcadas no filtro. Vazia mostra todas. */
  selected?: string[];
  /** Chamada com as categorias marcadas. */
  onSelectedChange?: (selected: string[]) => void;
  /** A busca está em andamento. Com resultados na tela, eles ficam até a resposta nova chegar. */
  searching?: boolean;
  /** A busca falhou: mostra o aviso com "Tentar de novo". */
  error?: boolean;
  /** Buscas sugeridas abaixo da caixa. Escolher uma preenche a caixa e busca. */
  suggestions?: string[];
  /** Nome da busca para o leitor de tela. */
  label?: string;
  /** Texto de exemplo dentro da caixa. */
  placeholder?: string;
  /** `lg` na página inicial da ajuda; `md` nas páginas internas e em painéis. */
  size?: 'md' | 'lg';
  /** Pausa na digitação, em ms, antes de avisar a busca. */
  debounce?: number;
  /** A pessoa pediu para abrir um chamado, quando a busca não acha nada ou falha. Sem a função, o botão não aparece. */
  onEscalate?: (query: string) => void;
  /** Nível do título de cada resultado. */
  headingLevel?: HeadingLevel;
  /** A pessoa abriu um resultado. Chame `event.preventDefault()` para navegar pelo roteador. */
  onResultOpen?: (result: HelpResult, event: MouseEvent<HTMLAnchorElement>) => void;
}

// Marca o termo buscado, sem diferenciar acento nem maiúscula.
function mark(text: string, query: string): ReactNode {
  const wanted = normalizeText(query);
  if (!wanted) return text;
  const folded = normalizeText(text);
  // A comparação só vale quando tirar os acentos não muda o tamanho do texto.
  if (folded.length !== text.trim().length) return text;
  const start = text.indexOf(text.trim());
  const out: ReactNode[] = [];
  let from = 0;
  let at = folded.indexOf(wanted);
  while (at >= 0) {
    out.push(text.slice(from, start + at), <mark key={at}>{text.slice(start + at, start + at + wanted.length)}</mark>);
    from = start + at + wanted.length;
    at = folded.indexOf(wanted, at + wanted.length);
  }
  out.push(text.slice(from));
  return out;
}

/** Busca da central de ajuda: a caixa de busca, as buscas sugeridas e os artigos encontrados, com filtro por categoria e o caminho para abrir um chamado. */
export function HelpSearch({
  onQueryChange,
  onSearchSubmit,
  results = null,
  categories = [],
  selected,
  onSelectedChange,
  searching,
  error,
  suggestions = [],
  label = 'Buscar na ajuda',
  placeholder = 'Descreva sua dúvida',
  size = 'lg',
  debounce = 300,
  onEscalate,
  headingLevel = 3,
  onResultOpen,
  className,
  ...rest
}: HelpSearchProps) {
  const id = useId();
  const [text, setText] = useState('');
  const [picked, setPicked] = useControllable<string[]>(selected, [], onSelectedChange);
  const notify = useRef(onQueryChange);
  notify.current = onQueryChange;
  const first = useRef(true);
  const skip = useRef(false);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (skip.current) {
      skip.current = false;
      return;
    }
    if (text === '') {
      notify.current?.('');
      return;
    }
    const timer = setTimeout(() => notify.current?.(text), debounce);
    return () => clearTimeout(timer);
  }, [text, debounce]);

  const submit = (value: string) => {
    skip.current = value !== text;
    setText(value);
    notify.current?.(value);
    onSearchSubmit?.(value);
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(text);
  };
  const shown = (results ?? []).filter((result) => !picked.length || (result.category && picked.includes(result.category)));
  const used = categories.filter((category) => (results ?? []).some((result) => result.category === category.id));
  const status = error ? 'Não foi possível buscar agora.' : searching ? 'Buscando…' : results === null ? '' : shown.length === 0 ? `Nenhum resultado para “${text}”` : `${shown.length} ${shown.length === 1 ? 'resultado' : 'resultados'} para “${text}”`;

  return (
    <div className={cx('mo-help-search', size === 'md' && 'mo-help-search--md', className)} {...rest}>
      <form className="mo-help-search__form" role="search" aria-label={label} onSubmit={onSubmit}>
        <div className={cx('mo-input', size === 'lg' && 'mo-input--lg', 'mo-help-search__field')}>
          <Icon name="search" />
          <input className="mo-input__control" type="search" aria-label={label} placeholder={placeholder} value={text} onChange={(event) => setText(event.target.value)} />
        </div>
        <button type="submit" className={cx('mo-button mo-button--primary', size === 'lg' && 'mo-button--lg')}>
          Buscar
        </button>
      </form>
      {suggestions.length > 0 && results === null && (
        <div className="mo-help-search__suggestions">
          <span id={`${id}-suggestions`} className="mo-help-search__suggestions-label">
            Buscas frequentes
          </span>
          <ul role="list" aria-labelledby={`${id}-suggestions`}>
            {suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button type="button" className="mo-chip" onClick={() => submit(suggestion)}>
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mo-help-search__summary" role="status" aria-live="polite">
        {status}
      </p>
      {results !== null && !error && (
        <section className="mo-help-search__results" aria-label="Resultados" aria-busy={searching || undefined}>
          {used.length > 1 && <ToggleGroup label="Filtrar por categoria" size="sm" value={picked} onValueChange={setPicked} options={used.map((category) => ({ id: category.id, label: category.label }))} />}
          <ul className="mo-help-search__list" role="list">
            {shown.map((result) => (
              <li key={result.id} className="mo-help-search__result">
                {heading(
                  headingLevel,
                  { className: 'mo-help-search__title' },
                  <a className="mo-link" href={result.href ?? '#'} onClick={(event) => onResultOpen?.(result, event)}>
                    {mark(result.title, text)}
                  </a>,
                )}
                {result.summary && <p>{mark(result.summary, text)}</p>}
                {result.category && <span className="mo-badge mo-badge--sm">{categories.find((category) => category.id === result.category)?.label ?? result.category}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {(error || (results !== null && !searching && shown.length === 0)) && (
        <div className="mo-help-search__empty">
          {error && (
            <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={() => submit(text)}>
              Tentar de novo
            </button>
          )}
          {onEscalate && (
            <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={() => onEscalate(text)}>
              Abrir chamado
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export interface FeedbackReason {
  /** Identificador do motivo. */
  id: string;
  /** Texto do motivo. */
  label: string;
}

export interface ArticleFeedbackValue {
  /** Identificador do artigo avaliado. */
  articleId: string;
  /** O voto: útil ou não. */
  helpful: boolean;
  /** Motivos marcados depois de um "Não". */
  reasons?: string[];
  /** Comentário escrito depois de um "Não". */
  comment?: string;
}

export interface ArticleFeedbackProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSubmit'> {
  /** Identificador do artigo avaliado. Ao trocar de artigo, o componente recomeça. */
  articleId: string;
  /** O voto já dado: `true` (útil), `false` (não útil) ou `null` (ainda não respondeu). */
  value?: boolean | null;
  /** A tela está gravando a resposta. */
  busy?: boolean;
  /** Mensagem quando a gravação falha. */
  error?: string;
  /** Motivos rápidos do "Não". Com a lista vazia, só o comentário. */
  reasons?: FeedbackReason[];
  /** Pergunta os motivos e o comentário depois de um "Não". Desligado, o "Não" só agradece. */
  detailed?: boolean;
  /** A pergunta. */
  question?: string;
  /** Tamanho máximo do comentário. */
  commentMax?: number;
  /** A resposta a gravar. Sai no voto e, depois de um "Não", de novo quando a pessoa envia os motivos e o comentário. */
  onFeedback?: (feedback: ArticleFeedbackValue) => void;
  /** A pessoa pediu para abrir um chamado. Sem a função, o botão não aparece. */
  onEscalate?: (articleId: string) => void;
}

const DEFAULT_REASONS: FeedbackReason[] = [
  { id: 'incompleto', label: 'Faltou informação' },
  { id: 'confuso', label: 'Difícil de entender' },
  { id: 'desatualizado', label: 'Está desatualizado' },
  { id: 'outro', label: 'Não era o que eu procurava' },
];

/** Avaliação no fim de um artigo de ajuda: "Este artigo foi útil?", com Sim e Não, o agradecimento e, no Não, os motivos e um comentário opcionais. */
export function ArticleFeedback({ articleId, value = null, busy, error, reasons = DEFAULT_REASONS, detailed = true, question = 'Este artigo foi útil?', commentMax = 500, onFeedback, onEscalate, className, ...rest }: ArticleFeedbackProps) {
  const id = useId();
  const [vote, setVote] = useState<boolean | null>(value);
  const [sent, setSent] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    setVote(value);
    setSent(false);
    setPicked([]);
    setComment('');
  }, [articleId, value]);

  // O botão usado sai da tela: o foco vai para o texto que entrou no lugar.
  const answer = (helpful: boolean) => {
    setVote(helpful);
    onFeedback?.({ articleId, helpful });
    requestAnimationFrame(() => message.current?.focus());
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    onFeedback?.({ articleId, helpful: false, reasons: picked, comment: comment.trim() });
    setSent(true);
    requestAnimationFrame(() => message.current?.focus());
  };
  const asking = vote === false && detailed && !sent;

  return (
    <div className={cx('mo-article-feedback', className)} {...rest}>
      {vote === null ? (
        <>
          <p className="mo-article-feedback__question" id={`${id}-question`}>
            {question}
          </p>
          <div className="mo-article-feedback__votes" role="group" aria-labelledby={`${id}-question`}>
            <button type="button" className="mo-button mo-button--secondary mo-button--sm" disabled={busy} onClick={() => answer(true)}>
              <Icon name="thumbs-up" />
              Sim
            </button>
            <button type="button" className="mo-button mo-button--secondary mo-button--sm" disabled={busy} onClick={() => answer(false)}>
              <Icon name="thumbs-down" />
              Não
            </button>
          </div>
        </>
      ) : (
        <p ref={message} className="mo-article-feedback__thanks" tabIndex={-1}>
          {vote ? 'Obrigado por avaliar.' : asking ? 'Obrigado. O que faltou?' : 'Obrigado. Sua resposta ajuda a melhorar este artigo.'}
        </p>
      )}
      {asking && (
        <form className="mo-article-feedback__form" onSubmit={send}>
          {reasons.length > 0 && <ToggleGroup label="O que faltou?" size="sm" value={picked} onValueChange={setPicked} options={reasons} />}
          <div className="mo-field">
            <label className="mo-field__label" htmlFor={`${id}-comment`}>
              Comentário (opcional)
            </label>
            <textarea id={`${id}-comment`} className="mo-input" rows={3} maxLength={commentMax} value={comment} onChange={(event) => setComment(event.target.value)} aria-describedby={`${id}-count`} />
            <p className="mo-field__helper" id={`${id}-count`}>
              {comment.length} de {commentMax}
            </p>
          </div>
          <div className="mo-article-feedback__actions">
            <button type="submit" className="mo-button mo-button--primary mo-button--sm" aria-busy={busy || undefined} disabled={busy}>
              Enviar
            </button>
            {onEscalate && (
              <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={() => onEscalate(articleId)}>
                Abrir um chamado
              </button>
            )}
          </div>
        </form>
      )}
      {error && (
        <p className="mo-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Conversa */

export interface MessageAttachment {
  /** Identificador estável. */
  id: string;
  /** Nome do arquivo. */
  name: string;
  /** Endereço para abrir ou baixar. */
  href?: string;
  /** Tamanho já escrito ("482 KB"). */
  size?: string;
}

export interface ConversationMessage {
  /** Identificador estável. */
  id: string;
  /** Quem escreveu. */
  author: { id: string; name: string; role?: string; src?: string };
  /** Texto da mensagem. */
  text: ReactNode;
  /** Quando foi enviada (ISO). */
  sentAt: string;
  /** Nota interna: só a equipe vê. */
  internal?: boolean;
  /** Anexos da mensagem. */
  attachments?: MessageAttachment[];
  /** Situação do envio. */
  status?: 'sending' | 'sent' | 'failed';
}

export interface MessageProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** A mensagem: autor, hora, texto, anexos, visibilidade e situação do envio. */
  message: ConversationMessage | null;
  /** Elemento da raiz. */
  as?: 'li' | 'div';
  /** A mensagem é de quem usa a tela: vai para o fim e o nome vira "Você". */
  own?: boolean;
  /** Idioma da hora. */
  locale?: string;
  /** A pessoa abriu um anexo. */
  onAttachmentOpen?: (attachment: MessageAttachment, event: MouseEvent<HTMLElement>) => void;
  /** A pessoa pediu para mandar de novo uma mensagem que falhou. */
  onRetry?: (message: ConversationMessage) => void;
}

/** Uma mensagem: avatar, quem escreveu (nome, papel e hora), o texto num balão, os anexos e a situação do envio. */
export function Message({ message, as = 'div', own, locale = 'pt-BR', onAttachmentOpen, onRetry, className, ...rest }: MessageProps) {
  if (!message) {
    return createElement(
      as,
      { className: cx('mo-message', 'mo-message--loading', className), ...rest },
      <>
        <span className="mo-skeleton mo-skeleton--circle" aria-hidden="true" />
        <span className="mo-skeleton mo-skeleton--block" aria-hidden="true" />
      </>,
    );
  }
  const date = new Date(message.sentAt);
  const time = isNaN(date.getTime()) ? message.sentAt : new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(date);
  const full = isNaN(date.getTime()) ? undefined : new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short' }).format(date);
  return createElement(
    as,
    { className: cx('mo-message', own && 'mo-message--own', message.internal && 'mo-message--internal', className), ...rest },
    <>
      <Avatar name={message.author.name} src={message.author.src} size="sm" role="presentation" aria-label={undefined} aria-hidden="true" />
      <div className="mo-message__content">
        <div className="mo-message__header">
          <strong>{own ? 'Você' : message.author.name}</strong>
          {message.author.role && !own && <span>{message.author.role}</span>}
          {message.internal && <span className="mo-badge mo-badge--sm mo-badge--warning">Nota interna</span>}
          <time dateTime={message.sentAt} title={full}>
            {time}
          </time>
        </div>
        <div className="mo-message__bubble">{message.text}</div>
        {message.attachments && message.attachments.length > 0 && (
          <ul className="mo-message__attachments" role="list" aria-label="Anexos">
            {message.attachments.map((attachment) => (
              <li key={attachment.id}>
                <a className="mo-message__attachment" href={attachment.href ?? '#'} onClick={(event) => onAttachmentOpen?.(attachment, event)}>
                  <Icon name="attach" />
                  {attachment.name}
                  {attachment.size && <span>{attachment.size}</span>}
                </a>
              </li>
            ))}
          </ul>
        )}
        {message.status === 'sending' && <span className="mo-message__status">Enviando…</span>}
        {message.status === 'failed' && (
          <span className="mo-message__status mo-message__status--failed">
            Não foi enviada.
            {onRetry && (
              <button type="button" className="mo-link mo-link--sm" onClick={() => onRetry(message)}>
                Tentar de novo
              </button>
            )}
          </span>
        )}
      </div>
    </>,
  );
}

export interface ConversationSend {
  /** Texto escrito. */
  text: string;
  /** `reply` para responder a todos, `note` para a nota interna. */
  mode: 'reply' | 'note';
}

export interface ConversationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSubmit'> {
  /** As mensagens, da mais antiga para a mais nova. */
  messages: ConversationMessage[];
  /** O `id` de quem está usando a tela. As mensagens desse autor ficam do lado da pessoa, com "Você". */
  userId?: string;
  /** A primeira busca ainda não voltou: mostra formas no lugar das mensagens. */
  loading?: boolean;
  /** Há mensagens mais antigas para buscar: mostra "Carregar mensagens anteriores" no topo. */
  hasMore?: boolean;
  /** A busca das mensagens anteriores está em andamento. */
  loadingMore?: boolean;
  /** A pessoa pediu as mensagens anteriores. */
  onLoadMore?: () => void;
  /** Nome da lista de mensagens para o leitor de tela. */
  label?: string;
  /** Texto de quando ainda não há mensagem. */
  emptyText?: string;
  /** Ocupa a altura do pai: as mensagens rolam por dentro e o campo de resposta fica embaixo. */
  fill?: boolean;
  /** A pessoa pode escrever nota interna: mostra a escolha entre "Resposta" e "Nota interna". */
  internalNotes?: boolean;
  /** A tela está gravando a mensagem: o botão mostra o andamento e o texto fica travado. */
  sending?: boolean;
  /** Por que o envio falhou. Aparece embaixo do campo, e o texto da pessoa continua lá. */
  error?: string;
  /** Mostra "Resolver" ao lado de "Enviar". Com texto escrito, vira "Enviar e resolver". */
  onResolve?: (send: ConversationSend) => void;
  /** A conversa não aceita mais resposta: o campo dá lugar a um aviso. */
  closed?: boolean;
  /** O texto do aviso de conversa encerrada. */
  closedText?: string;
  /** Texto de exemplo dentro do campo vazio. */
  placeholder?: string;
  /** A pessoa enviou a resposta ou a nota. A tela grava e põe a mensagem nova em `messages`. */
  onSend?: (send: ConversationSend) => void;
  /** A pessoa abriu um anexo de uma mensagem. */
  onAttachmentOpen?: MessageProps['onAttachmentOpen'];
  /** A pessoa pediu para enviar de novo uma mensagem que falhou. */
  onMessageRetry?: (message: ConversationMessage) => void;
  /** Idioma das datas. */
  locale?: string;
}

/** As mensagens de um atendimento, em ordem, com o campo para responder: quem escreveu, quando, notas internas, anexos e "Enviar e resolver". */
export function Conversation({
  messages,
  userId,
  loading,
  hasMore,
  loadingMore,
  onLoadMore,
  label = 'Histórico da conversa',
  emptyText = 'Ainda não há mensagens',
  fill,
  internalNotes,
  sending,
  error,
  onResolve,
  closed,
  closedText = 'Esta conversa foi encerrada.',
  placeholder = 'Escreva sua resposta',
  onSend,
  onAttachmentOpen,
  onMessageRetry,
  locale = 'pt-BR',
  className,
  ...rest
}: ConversationProps) {
  const id = useId();
  const log = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [scrolls, setScrolls] = useState(false);
  const last = messages.at(-1)?.id;
  const count = useRef(messages.length);

  // Mensagem nova no fim: a lista acompanha. O histórico que entra no topo não move a leitura.
  useEffect(() => {
    const element = log.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    setScrolls(element.scrollHeight > element.clientHeight + 1);
  }, [last]);
  // O texto só sai do campo depois que a tela gravou a mensagem.
  useEffect(() => {
    if (messages.length > count.current && !sending) setDraft('');
    count.current = messages.length;
  }, [messages.length, sending]);

  const text = draft.trim();
  const send = () => {
    if (text && !sending) onSend?.({ text, mode });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      send();
    }
  };

  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });
  let lastDay = '';
  return (
    <div className={cx('mo-conversation', fill && 'mo-conversation--fill', className)} {...rest}>
      <div ref={log} className="mo-conversation__log" role="log" aria-label={label} aria-live={loading || loadingMore ? 'off' : 'polite'} tabIndex={scrolls ? 0 : undefined}>
        {hasMore && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-conversation__more" aria-busy={loadingMore || undefined} disabled={loadingMore} onClick={onLoadMore}>
            {loadingMore ? 'Carregando' : 'Carregar mensagens anteriores'}
          </button>
        )}
        {loading ? (
          <>
            <Message message={null} />
            <Message message={null} />
            <span className="mo-sr-only">Carregando</span>
          </>
        ) : messages.length === 0 ? (
          <p className="mo-conversation__empty">{emptyText}</p>
        ) : (
          <ul className="mo-conversation__list" role="list">
            {messages.map((message) => {
              const date = new Date(message.sentAt);
              const key = isNaN(date.getTime()) ? '' : message.sentAt.slice(0, 10);
              const divider = key && key !== lastDay;
              lastDay = key || lastDay;
              return [
                divider && (
                  <li key={`day-${key}`} className="mo-conversation__day">
                    <time dateTime={key}>{day.format(date)}</time>
                  </li>
                ),
                <Message key={message.id} as="li" message={message} own={userId != null && message.author.id === userId} locale={locale} onAttachmentOpen={onAttachmentOpen} onRetry={onMessageRetry} />,
              ];
            })}
          </ul>
        )}
      </div>
      {closed ? (
        <p className="mo-conversation__closed">{closedText}</p>
      ) : (
        <form
          className={cx('mo-conversation__composer', mode === 'note' && 'mo-conversation__composer--note')}
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          {internalNotes && (
            <Segmented
              size="sm"
              label="Tipo de mensagem"
              value={mode}
              onValueChange={setMode}
              options={[
                { id: 'reply', label: 'Resposta' },
                { id: 'note', label: 'Nota interna' },
              ]}
            />
          )}
          <label className="mo-sr-only" htmlFor={`${id}-draft`}>
            {mode === 'note' ? 'Nota interna' : 'Resposta'}
          </label>
          <textarea id={`${id}-draft`} className="mo-input" rows={3} placeholder={mode === 'note' ? 'Só a equipe vê esta nota' : placeholder} value={draft} readOnly={sending} aria-invalid={error ? true : undefined} aria-describedby={`${id}-hint`} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} />
          {error && (
            <p className="mo-field__error" role="alert">
              {error}
            </p>
          )}
          <div className="mo-conversation__actions">
            <span className="mo-conversation__hint" id={`${id}-hint`}>
              Ctrl + Enter envia
            </span>
            {onResolve && (
              <button type="button" className="mo-button mo-button--secondary mo-button--sm" disabled={sending} onClick={() => onResolve({ text, mode })}>
                {text ? 'Enviar e resolver' : 'Resolver'}
              </button>
            )}
            <button type="submit" className="mo-button mo-button--primary mo-button--sm" aria-busy={sending || undefined} disabled={!text || sending}>
              <Icon name="send" />
              {mode === 'note' ? 'Salvar nota' : 'Enviar'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Quadro */

export interface BoardColumn {
  /** Identificador da coluna (a etapa ou a situação). */
  id: string;
  /** Título da coluna. */
  title: string;
  /** Quantos cartões cabem na etapa. Passou disso, a contagem avisa. */
  limit?: number;
}

export interface BoardCardData {
  /** Identificador estável. */
  id: string;
  /** Título do cartão. */
  title: string;
  /** Id da coluna em que o cartão está. */
  columnId: string;
  /** Texto de apoio. */
  description?: ReactNode;
  /** Etiqueta curta. */
  tag?: string;
  /** Nome da pessoa responsável. */
  assignee?: string;
  /** Prazo já escrito ("até 12/01"). */
  due?: string;
}

export interface BoardMove {
  /** O cartão movido. */
  card: BoardCardData;
  /** Coluna de origem. */
  from: string;
  /** Coluna de destino. */
  to: string;
}

export interface BoardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** As colunas, na ordem em que aparecem. */
  columns: BoardColumn[];
  /** Todos os cartões, numa lista só. Dentro de cada coluna, valem na ordem em que vêm. */
  cards: BoardCardData[];
  /** Nome do quadro para o leitor de tela. */
  label: string;
  /** Só para ver: os cartões não se movem. */
  readOnly?: boolean;
  /** Nível do título de cada coluna. */
  headingLevel?: HeadingLevel;
  /** A primeira busca ainda não voltou. */
  loading?: boolean;
  /** Texto da coluna vazia. */
  emptyText?: string;
  /** A pessoa moveu um cartão de etapa. A tela grava e devolve `cards` com a coluna nova. */
  onCardMove?: (move: BoardMove) => void;
  /** A pessoa abriu um cartão. */
  onCardOpen?: (card: BoardCardData) => void;
}

/** Cartão do quadro: título que abre o item, etiqueta, responsável e prazo, com a alça de mover. */
function BoardCardView({ card, columns, readOnly, onMove, onOpen }: { card: BoardCardData; columns: BoardColumn[]; readOnly?: boolean; onMove: (to: string) => void; onOpen?: (card: BoardCardData) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({
    open,
    placement: 'bottom',
    align: 'start',
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') anchorRef.current?.focus();
    },
  });
  const at = useRef<'first' | 'last'>('first');
  useEffect(() => {
    if (!open) return;
    const options = panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]:not([aria-disabled="true"])');
    (at.current === 'last' ? options?.[options.length - 1] : options?.[0])?.focus();
  }, [open, panelRef]);
  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const index = options.indexOf(document.activeElement as HTMLElement);
    const go = (to: number) => {
      event.preventDefault();
      options[(to + options.length) % options.length]?.focus();
    };
    if (event.key === 'ArrowDown') go(index + 1);
    else if (event.key === 'ArrowUp') go(index - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(options.length - 1);
    else if (event.key === 'Tab') setOpen(false);
  };
  return (
    <li
      className="mo-board-card"
      data-card={card.id}
      draggable={!readOnly}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', card.id);
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      {!readOnly && (
        <>
          <button
            ref={anchorRef}
            type="button"
            className="mo-board-card__handle"
            aria-label={`Mover ${card.title}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => {
              at.current = 'first';
              setOpen(!open);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                at.current = event.key === 'ArrowUp' ? 'last' : 'first';
                setOpen(true);
              }
            }}
          >
            <Icon name="grip" />
          </button>
          <div ref={panelRef} id={id} popover="manual" role="menu" aria-label={`Mover ${card.title} para`} className="mo-action-menu" hidden={!open} onKeyDown={onMenuKey}>
            {columns.map((column) => (
              <button
                key={column.id}
                type="button"
                role="menuitemradio"
                aria-checked={column.id === card.columnId}
                tabIndex={-1}
                className="mo-menu__item"
                onClick={() => {
                  setOpen(false);
                  if (column.id !== card.columnId) onMove(column.id);
                  else anchorRef.current?.focus();
                }}
              >
                <span className="mo-menu__label">{column.title}</span>
                {column.id === card.columnId && <Icon name="check" />}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="mo-board-card__body">
        <button type="button" className="mo-board-card__title" onClick={() => onOpen?.(card)}>
          {card.title}
        </button>
        {card.description && <p className="mo-board-card__description">{card.description}</p>}
        {(card.tag || card.assignee || card.due) && (
          <div className="mo-board-card__meta">
            {card.tag && <span className="mo-badge mo-badge--sm">{card.tag}</span>}
            {card.due && <span>{card.due}</span>}
            {card.assignee && <Avatar name={card.assignee} size="xs" />}
          </div>
        )}
      </div>
    </li>
  );
}

/** Quadro: os itens de uma lista em colunas, uma por etapa. A pessoa muda um item de etapa arrastando o cartão ou pelo menu da alça. */
export function Board({ columns, cards, label, readOnly, headingLevel = 3, loading, emptyText = 'Nada nesta etapa', onCardMove, onCardOpen, className, ...rest }: BoardProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState('');
  const [spoken, setSpoken] = useState('');
  const [scrolls, setScrolls] = useState(false);
  const refocus = useRef('');
  const byColumn = useMemo(() => new Map(columns.map((column) => [column.id, cards.filter((card) => card.columnId === column.id)])), [columns, cards]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const measure = () => setScrolls(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [columns.length]);
  // Depois de mover, o foco fica na alça do cartão, já na coluna nova.
  useEffect(() => {
    if (!refocus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(refocus.current)}"] .mo-board-card__handle`)?.focus();
    refocus.current = '';
  }, [cards]);

  const move = (card: BoardCardData, to: string) => {
    if (readOnly || card.columnId === to) return;
    const column = columns.find((item) => item.id === to);
    refocus.current = card.id;
    onCardMove?.({ card, from: card.columnId, to });
    setSpoken(`${card.title} movido para ${column?.title ?? to}`);
  };

  return (
    <div ref={root} className={cx('mo-board', className)} role="group" aria-label={label} aria-busy={loading || undefined} tabIndex={scrolls ? 0 : undefined} {...rest}>
      {columns.map((column) => {
        const list = byColumn.get(column.id) ?? [];
        const full = column.limit != null && list.length > column.limit;
        return (
          <div
            key={column.id}
            className={cx('mo-board__column', over === column.id && 'mo-board__column--over')}
            role="group"
            aria-labelledby={`${id}-${column.id}`}
            onDragOver={(event) => {
              if (readOnly) return;
              event.preventDefault();
              if (over !== column.id) setOver(column.id);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver('');
            }}
            onDrop={(event) => {
              event.preventDefault();
              setOver('');
              const card = cards.find((item) => item.id === event.dataTransfer.getData('text/plain'));
              if (card) move(card, column.id);
            }}
          >
            <div className="mo-board__header">
              {heading(headingLevel, { className: 'mo-board__title', id: `${id}-${column.id}` }, column.title)}
              <span className={cx('mo-counter', full && 'mo-counter--warning')}>
                <span aria-hidden="true">{column.limit != null ? `${list.length}/${column.limit}` : list.length}</span>
                <span className="mo-sr-only">
                  {list.length} {list.length === 1 ? 'item' : 'itens'}
                  {full ? ', acima do limite' : ''}
                </span>
              </span>
            </div>
            {loading ? (
              <span className="mo-skeleton mo-skeleton--block" />
            ) : list.length === 0 ? (
              <p className="mo-board__empty">{emptyText}</p>
            ) : (
              <ul className="mo-board__list" role="list">
                {list.map((card) => (
                  <BoardCardView key={card.id} card={card} columns={columns} readOnly={readOnly} onMove={(to) => move(card, to)} onOpen={onCardOpen} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
      <span className="mo-sr-only" aria-live="polite">
        {spoken}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ Layout */

/** Grade responsiva de cards: uma lista em que cada item recebe um card. */
export function CardList({ min = '16rem', className, style, ...rest }: HTMLAttributes<HTMLUListElement> & {
  /** Largura mínima de cada card antes de a grade quebrar a linha. */
  min?: string;
}) {
  return <ul className={cx('mo-card-list', className)} role="list" style={{ ['--mo-card-list-min' as string]: min, ...style }} {...rest} />;
}

/** Põe duas ou mais seções lado a lado, com a mesma altura, e empilha no tablet e no celular. */
export function SectionGroup({ columns, className, style, ...rest }: HTMLAttributes<HTMLDivElement> & {
  /** Proporção das colunas (`2fr 1fr`). Sem valor, partes iguais. */
  columns?: string;
}) {
  return <div className={cx('mo-section-group', className)} style={columns ? { ['--mo-section-group-columns' as string]: columns, ...style } : style} {...rest} />;
}

export interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Navegação lateral (navbar). */
  nav?: ReactNode;
  /** Barra superior global (`AppHeader`). */
  header?: ReactNode;
  /** Topo do conteúdo (`HeaderContent`): caminho, título e ações da página. */
  headerContent?: ReactNode;
  /** Painel ao lado do conteúdo (detalhe do item aberto). */
  aside?: ReactNode;
  /** `id` do elemento principal, o destino do link "Pular para o conteúdo". */
  mainId?: string;
}

/** O esqueleto de toda tela do app: navegação à esquerda e a coluna principal com a barra superior, o topo do conteúdo e o conteúdo. */
export function PageLayout({ nav, header, headerContent, aside, mainId = 'conteudo', className, children, ...rest }: PageLayoutProps) {
  return (
    <div className={cx('mo-page', Boolean(aside) && 'mo-page--aside', className)} {...rest}>
      {nav && <div className="mo-page__nav">{nav}</div>}
      <div className="mo-page__main">
        {header}
        <main id={mainId} className="mo-page__content" tabIndex={-1}>
          {headerContent}
          {children}
        </main>
      </div>
      {aside && <aside className="mo-page__aside">{aside}</aside>}
    </div>
  );
}
