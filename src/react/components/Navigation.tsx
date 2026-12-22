import { Children, useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { Icon } from './Icon';

export interface Step {
  /** Nome curto da etapa. */
  label: string;
  /** Texto de apoio abaixo do nome. */
  description?: string;
  /** Etapa que a pessoa não pode alcançar agora. */
  disabled?: boolean;
  /** Etapa com erro: volta a ficar pendente, com indicação clara. */
  error?: boolean;
}

export type StepState = 'complete' | 'current' | 'upcoming' | 'error' | 'disabled';

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Etapas do fluxo. */
  steps: Step[];
  /** Índice da etapa atual, começando em 0. */
  current?: number;
  /** Visual: `steps` (marcadores), `segments` (barras), `dots` (só bolinhas) ou `ring` (anel com contagem). */
  variant?: 'steps' | 'segments' | 'dots' | 'ring';
  /** Direção das etapas. */
  orientation?: 'horizontal' | 'vertical';
  /** Marcador na variante `steps`: número ou bolinha. Concluída e erro mantêm o ícone. */
  marker?: 'number' | 'dot';
  /** Nome da lista para o leitor de tela. */
  label?: string;
  /** Chamada com o índice da etapa concluída que a pessoa clicou para voltar. */
  onStepClick?: (index: number) => void;
}

const STATE_TEXT: Record<StepState, string> = { complete: 'concluída', current: 'atual', upcoming: 'pendente', error: 'com erro', disabled: 'indisponível' };

/** Progresso em um fluxo de etapas. As concluídas podem ser revisitadas. */
export function Stepper({ steps, current = 0, variant = 'steps', orientation = 'horizontal', marker = 'number', label = 'Etapas', onStepClick, className, ...rest }: StepperProps) {
  const list = useRef<HTMLOListElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const stateOf = (step: Step, index: number): StepState => (step.error ? 'error' : step.disabled ? 'disabled' : index < current ? 'complete' : index === current ? 'current' : 'upcoming');
  const now = steps[current];
  const summary = `Etapa ${Math.min(current + 1, steps.length)} de ${steps.length}${now ? `: ${now.label}` : ''}`;

  // Quando as etapas não cabem e rolam de lado, a lista entra na ordem do Tab.
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const check = () => setScrolls(element.scrollWidth > element.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [steps.length, variant]);

  if (variant === 'ring') {
    const radius = 20;
    const length = 2 * Math.PI * radius;
    return (
      <div className={cx('mo-stepper', 'mo-stepper--ring', className)} {...rest}>
        <div className="mo-stepper__ring" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(current + 1, steps.length)} aria-valuetext={summary}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle className="mo-stepper__ring-track" cx="24" cy="24" r={radius} />
            <circle className="mo-stepper__ring-value" cx="24" cy="24" r={radius} strokeDasharray={length} strokeDashoffset={length * (1 - Math.min(current + 1, steps.length) / (steps.length || 1))} />
          </svg>
          <span aria-hidden="true">
            {Math.min(current + 1, steps.length)}/{steps.length}
          </span>
        </div>
        <div className="mo-stepper__text">
          <strong>{now?.label}</strong>
          {steps[current + 1] && <span className="mo-stepper__description">Depois: {steps[current + 1]?.label}</span>}
        </div>
      </div>
    );
  }

  if (variant === 'segments' || variant === 'dots') {
    const part = variant === 'segments' ? 'segment' : 'dot';
    return (
      <div className={cx('mo-stepper', `mo-stepper--${variant}`, className)} {...rest}>
        <div className={`mo-stepper__${variant}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(current + 1, steps.length)} aria-valuetext={summary}>
          {steps.map((step, index) => {
            const state = stateOf(step, index);
            return <span key={index} className={cx(`mo-stepper__${part}`, state === 'complete' && `mo-stepper__${part}--done`, state === 'current' && `mo-stepper__${part}--current`, state === 'error' && `mo-stepper__${part}--error`)} />;
          })}
        </div>
        {variant === 'segments' && <p className="mo-stepper__description">{summary}</p>}
      </div>
    );
  }

  return (
    <div className={cx('mo-stepper', orientation === 'vertical' && 'mo-stepper--vertical', marker === 'dot' && 'mo-stepper--marker-dot', className)} {...rest}>
      <ol ref={list} aria-label={label} tabIndex={scrolls ? 0 : undefined}>
        {steps.map((step, index) => {
          const state = stateOf(step, index);
          const clickable = state === 'complete' && Boolean(onStepClick);
          return (
            <li key={index} className={cx('mo-stepper__step', `mo-stepper__step--${state}`)} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="mo-stepper__marker" aria-hidden="true">
                {state === 'complete' ? <Icon name="check" /> : state === 'error' ? <Icon name="warning" /> : marker === 'number' ? index + 1 : null}
              </span>
              <span className="mo-stepper__text">
                {clickable ? (
                  <button type="button" onClick={() => onStepClick?.(index)}>
                    {step.label}
                  </button>
                ) : (
                  <strong>{step.label}</strong>
                )}
                <span className="mo-sr-only">{STATE_TEXT[state]}</span>
                {step.description && <span className="mo-stepper__description">{step.description}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export interface ChecklistStep {
  /** Identificador estável da etapa. */
  id: string;
  /** Título da etapa. */
  title: string;
  /** O que fazer e por quê. */
  description?: ReactNode;
  /** Texto do botão da etapa. Sem valor, a etapa não tem botão. */
  action?: string;
  /** Etapa concluída. Quem diz é a tela. */
  done?: boolean;
}

export interface ChecklistProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Etapas, na ordem em que devem ser feitas. */
  steps: ChecklistStep[];
  /** Título do checklist ("Primeiros passos"). */
  heading: string;
  /** Título quando todas as etapas estão concluídas ("Tudo pronto"). */
  doneHeading?: string;
  /** Mostra o botão de ocultar o checklist e é chamada no clique. */
  onDismiss?: () => void;
  /** A pessoa acionou o botão de uma etapa. A tela executa a ação e marca `done` quando terminar. */
  onStepAction?: (step: ChecklistStep) => void;
  /** Todas as etapas ficaram concluídas (`true`) ou alguma voltou a ficar pendente (`false`). */
  onCompletedChange?: (completed: boolean) => void;
}

/** Lista curta de etapas para a pessoa completar, com o progresso no topo e a próxima etapa aberta. */
export function Checklist({ steps, heading, doneHeading, onDismiss, onStepAction, onCompletedChange, className, ...rest }: ChecklistProps) {
  const id = useId();
  const done = steps.filter((step) => step.done).length;
  const complete = steps.length > 0 && done === steps.length;
  const next = steps.find((step) => !step.done)?.id ?? null;
  const [open, setOpen] = useState<string | null>(next);
  const title = complete && doneHeading ? doneHeading : heading;
  const text = `${done} de ${steps.length} etapas concluídas`;

  // Ao concluir uma etapa, a seguinte abre.
  useEffect(() => setOpen(next), [next]);
  const notify = useRef(onCompletedChange);
  notify.current = onCompletedChange;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else notify.current?.(complete);
  }, [complete]);

  return (
    <div className={cx('mo-checklist', complete && 'mo-checklist--done', className)} role="group" aria-labelledby={`${id}-title`} {...rest}>
      <div className="mo-checklist__header">
        <p className="mo-checklist__title" id={`${id}-title`}>
          {title}
        </p>
        <span className="mo-checklist__count">{text}</span>
        {onDismiss && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" onClick={onDismiss}>
            <Icon name="close" />
            <span className="mo-sr-only">Ocultar {heading}</span>
          </button>
        )}
      </div>
      <progress className="mo-progress mo-progress--sm" max={steps.length || 1} value={done} aria-label={heading} aria-valuetext={text} />
      <ol className="mo-checklist__list" role="list">
        {steps.map((step) => (
          <li key={step.id} className={cx('mo-checklist__step', step.done && 'mo-checklist__step--done')}>
            <details
              open={open === step.id}
              onToggle={(event) => {
                const isOpen = event.currentTarget.open;
                setOpen((value) => (isOpen ? step.id : value === step.id ? null : value));
              }}
            >
              <summary className="mo-checklist__summary">
                <span className="mo-checklist__mark" aria-hidden="true">
                  {step.done && <Icon name="check" />}
                </span>
                <span className="mo-checklist__step-title">{step.title}</span>
                <span className="mo-sr-only">{step.done ? ', concluída' : ', pendente'}</span>
                <Icon name="chevron-down" className="mo-checklist__chevron" />
              </summary>
              <div className="mo-checklist__body">
                {step.description && <p>{step.description}</p>}
                {step.action && !step.done && (
                  <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={() => onStepAction?.(step)}>
                    {step.action}
                  </button>
                )}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}

export interface SummaryItem {
  /** `id` do elemento da seção na página. */
  id: string;
  /** Texto do link. */
  label: string;
  /** Subseções. */
  children?: SummaryItem[];
}

export interface SummaryProps extends HTMLAttributes<HTMLElement> {
  /** Seções da página: `id` do elemento e rótulo; `children` para subseções. A visível fica marcada. */
  items: SummaryItem[];
  /** Título e nome da navegação. */
  heading?: string;
}

/** "Nesta página": lista as seções e marca a que está visível. */
export function Summary({ items, heading = 'Nesta página', className, ...rest }: SummaryProps) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const ids = items.flatMap((item) => [item.id, ...(item.children?.map((child) => child.id) ?? [])]);
    const elements = ids.map((id) => document.getElementById(id)).filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = ids.find((id) => visible.has(id));
        if (first) setActive(first);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [items]);

  const link = (item: SummaryItem) => (
    <a className="mo-summary__link" href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
      {item.label}
    </a>
  );
  return (
    <nav className={cx('mo-summary', className)} aria-label={heading} {...rest}>
      <p className="mo-summary__title">{heading}</p>
      <ul className="mo-summary__list">
        {items.map((item) => (
          <li key={item.id}>
            {link(item)}
            {item.children && item.children.length > 0 && (
              <ul className="mo-summary__list mo-summary__list--sub">
                {item.children.map((child) => (
                  <li key={child.id}>{link(child)}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface SlidesProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Nome do carrossel para o leitor de tela. */
  label: string;
  /** Slide visível, a partir de 0 (controlado). */
  index?: number;
  /** Slide inicial (não controlado). */
  defaultIndex?: number;
  /** Chamada com o novo slide. */
  onIndexChange?: (index: number) => void;
  /** Nome do botão de voltar. */
  previousLabel?: string;
  /** Nome do botão de avançar. */
  nextLabel?: string;
  /** Um filho por slide. */
  children: ReactNode;
}

/** Carrossel de conteúdo, um slide por vez, sem rotação automática. */
export function Slides({ label, index, defaultIndex = 0, onIndexChange, previousLabel = 'Slide anterior', nextLabel = 'Próximo slide', className, children, ...rest }: SlidesProps) {
  const [current, setCurrent] = useControllable<number>(index, defaultIndex, onIndexChange);
  const slides = Children.toArray(children);
  const last = slides.length - 1;
  const at = Math.min(Math.max(current, 0), Math.max(last, 0));
  return (
    <section className={cx('mo-slides', className)} aria-roledescription="carrossel" aria-label={label} {...rest}>
      <div className="mo-slides__viewport" aria-live="polite">
        {slides.map((slide, i) => (
          <div key={i} className="mo-slides__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${slides.length}`} hidden={i !== at}>
            {slide}
          </div>
        ))}
      </div>
      <div className="mo-slides__controls">
        <button type="button" className="mo-button mo-button--secondary mo-button--sm mo-button--icon mo-slides__control" aria-label={previousLabel} disabled={at === 0} onClick={() => setCurrent(at - 1)}>
          <Icon name="chevron-left" />
        </button>
        <div className="mo-slides__dots">
          {slides.map((_, i) => (
            <button key={i} type="button" className="mo-slides__dot" aria-label={`Ir para o slide ${i + 1}`} aria-current={i === at ? 'true' : undefined} onClick={() => setCurrent(i)} />
          ))}
        </div>
        <button type="button" className="mo-button mo-button--secondary mo-button--sm mo-button--icon mo-slides__control" aria-label={nextLabel} disabled={at === last} onClick={() => setCurrent(at + 1)}>
          <Icon name="chevron-right" />
        </button>
      </div>
    </section>
  );
}

export interface BreadcrumbItem {
  /** Texto do nível. */
  label: string;
  /** Endereço do nível. O último (página atual) não precisa. */
  href?: string;
}

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Níveis do caminho, do início até a página atual. */
  items: BreadcrumbItem[];
  /** Nome da navegação para o leitor de tela. Troque só quando a página tem dois caminhos. */
  label?: string;
  /** Mostra o primeiro item como ícone de início. */
  homeIcon?: boolean;
  /** Acima desta quantidade, os níveis do meio são recolhidos em "…". */
  maxItems?: number;
  /** Clique em um nível, com o evento original: chame preventDefault para navegar pelo roteador do app. */
  onItemClick?: (item: BreadcrumbItem, event: MouseEvent<HTMLAnchorElement>) => void;
}

/** Caminho até a página atual. Com muitos níveis, os do meio ficam recolhidos. */
export function Breadcrumb({ items, label = 'Caminho', homeIcon = true, maxItems = 4, onItemClick, className, ...rest }: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const collapsed = !expanded && items.length > maxItems;
  const shown: (BreadcrumbItem | null)[] = collapsed ? [items[0] as BreadcrumbItem, null, ...items.slice(-2)] : items;
  return (
    <nav aria-label={label} className={className} {...rest}>
      <ol className="mo-breadcrumb">
        {shown.map((item, index) => {
          if (!item) {
            return (
              <li key="more">
                <button type="button" className="mo-breadcrumb__more" aria-label="Mostrar caminho completo" onClick={() => setExpanded(true)}>
                  …
                </button>
              </li>
            );
          }
          const current = index === shown.length - 1;
          const home = index === 0 && homeIcon;
          return (
            <li key={`${item.label}-${index}`}>
              {current ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <a href={item.href ?? '#'} onClick={(event) => onItemClick?.(item, event)}>
                  {home ? (
                    <>
                      <Icon name="home" />
                      <span className="mo-sr-only">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Página atual, a partir de 1. */
  page: number;
  /** Chamada com a nova página. */
  onPageChange: (page: number) => void;
  /** Itens por página. */
  pageSize?: number;
  /** Chamada com a nova quantidade de itens por página. Volte para a página 1. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Total de registros. Sem ele, informe `totalPages` e o resumo some. */
  total?: number | null;
  /** Total de páginas, quando não há `total`. */
  totalPages?: number | null;
  /** Opções de itens por página. Vazio esconde o seletor. */
  pageSizes?: number[];
  /** `simple` mostra anterior e próxima; `pages` mostra os números. */
  type?: 'simple' | 'pages';
  /** `page`: páginas numeradas. `cursor`: "Carregar mais", para API que devolve só o ponteiro da próxima página. */
  mode?: 'page' | 'cursor';
  /** Em `cursor`: a API ainda tem itens. */
  hasMore?: boolean;
  /** Em `cursor`: a próxima página está sendo buscada. */
  loadingMore?: boolean;
  /** Em `cursor`: quantos itens já estão na tela. */
  count?: number | null;
  /** Em `cursor`: a pessoa pediu a próxima página. */
  onLoadMore?: () => void;
  /** Trava a navegação enquanto a lista é buscada de novo. O resumo continua. */
  disabled?: boolean;
  /** Nome da navegação para o leitor de tela. */
  label?: string;
  /** Idioma dos números. */
  locale?: string;
}

function pageWindow(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const middle = [page - 1, page, page + 1].filter((n) => n > 1 && n < pages);
  const out: (number | null)[] = [1];
  if ((middle[0] ?? pages) > 2) out.push(null);
  out.push(...middle);
  if ((middle.at(-1) ?? 1) < pages - 1) out.push(null);
  out.push(pages);
  return out;
}

/** Paginação com resumo, itens por página e navegação. Em `cursor`, mostra quantos itens já vieram e "Carregar mais". */
export function Pagination({
  page,
  onPageChange,
  pageSize = 15,
  onPageSizeChange,
  total = null,
  totalPages = null,
  pageSizes = [],
  type = 'simple',
  mode = 'page',
  hasMore,
  loadingMore,
  count = null,
  onLoadMore,
  disabled,
  label = 'Paginação',
  locale = 'pt-BR',
  className,
  ...rest
}: PaginationProps) {
  const id = useId();
  const n = (value: number) => value.toLocaleString(locale);
  const pages = Math.max(totalPages ?? (total != null ? Math.ceil(total / pageSize) : 1), 1);

  if (mode === 'cursor') {
    return (
      <nav className={cx('mo-pagination-bar', className)} aria-label={label} {...rest}>
        <p className="mo-pagination-bar__summary" aria-live="polite">
          {count != null && (total != null ? `Exibindo ${n(count)} de ${n(total)} resultados` : `Exibindo ${n(count)} resultados`)}
        </p>
        {hasMore ? (
          <button type="button" className="mo-button mo-button--secondary" aria-busy={loadingMore || undefined} disabled={disabled || loadingMore} onClick={onLoadMore}>
            {loadingMore ? 'Carregando' : 'Carregar mais'}
          </button>
        ) : (
          <p className="mo-pagination-bar__end">Fim da lista</p>
        )}
      </nav>
    );
  }

  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = total != null ? Math.min(page * pageSize, total) : 0;
  return (
    <nav className={cx('mo-pagination-bar', className)} aria-label={label} {...rest}>
      {total != null && (
        <p className="mo-pagination-bar__summary" aria-live="polite">
          {total === 0 ? 'Nenhum resultado' : `${n(from)} a ${n(to)} de ${n(total)} resultados`}
        </p>
      )}
      {pageSizes.length > 0 && (
        <label className="mo-pagination-bar__size" htmlFor={`${id}-size`}>
          Itens por página
          <select id={`${id}-size`} className="mo-input mo-input--sm" value={pageSize} disabled={disabled} onChange={(event) => onPageSizeChange?.(Number(event.target.value))}>
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}
      <ul className="mo-pagination">
        <li>
          <button type="button" className="mo-pagination__item" aria-label="Página anterior" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
            <Icon name="chevron-left" />
          </button>
        </li>
        {type === 'pages' ? (
          pageWindow(page, pages).map((item, index) =>
            item === null ? (
              <li key={`gap-${index}`} aria-hidden="true" className="mo-pagination__gap">
                …
              </li>
            ) : (
              <li key={item}>
                <button type="button" className="mo-pagination__item" aria-label={`Página ${item}`} aria-current={item === page ? 'page' : undefined} disabled={disabled} onClick={() => onPageChange(item)}>
                  {n(item)}
                </button>
              </li>
            ),
          )
        ) : (
          <li className="mo-pagination__status">
            Página {n(page)} de {n(pages)}
          </li>
        )}
        <li>
          <button type="button" className="mo-pagination__item" aria-label="Próxima página" disabled={disabled || page >= pages} onClick={() => onPageChange(page + 1)}>
            <Icon name="chevron-right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

export interface HeaderContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Título da página. É o único h1 da tela. */
  heading: ReactNode;
  /** Texto abaixo do título. */
  description?: ReactNode;
  /** Caminho (breadcrumb) acima do título. */
  breadcrumb?: BreadcrumbItem[];
  /** Selos ao lado do título (status do registro). */
  tags?: ReactNode;
  /** Botões da página, à direita do título. */
  actions?: ReactNode;
  /** Pares rótulo e valor abaixo da descrição. */
  details?: { term: ReactNode; value: ReactNode }[];
  /** Abas da página, no rodapé do cabeçalho. */
  tabs?: ReactNode;
  /** Clique em um nível do caminho, para navegar pelo roteador do app. */
  onBreadcrumbClick?: BreadcrumbProps['onItemClick'];
}

/** Topo do conteúdo de cada página: caminho, título h1 e descrição; opcionalmente selos, ações, detalhes e abas. */
export function HeaderContent({ heading, description, breadcrumb, tags, actions, details, tabs, onBreadcrumbClick, className, children, ...rest }: HeaderContentProps) {
  return (
    <div className={cx('mo-header-content', className)} {...rest}>
      {breadcrumb && breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} onItemClick={onBreadcrumbClick} />}
      <div className="mo-header-content__main">
        <div className="mo-header-content__text">
          <div className="mo-header-content__heading">
            <h1 className="mo-header-content__title">{heading}</h1>
            {tags && <div className="mo-header-content__tags">{tags}</div>}
          </div>
          {description && <p className="mo-header-content__description">{description}</p>}
        </div>
        {actions && <div className="mo-header-content__actions">{actions}</div>}
      </div>
      {details && details.length > 0 && (
        <dl className="mo-header-content__details">
          {details.map((detail, index) => (
            <div key={index}>
              <dt>{detail.term}</dt>
              <dd>{detail.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      {tabs && <div className="mo-header-content__tabs">{tabs}</div>}
    </div>
  );
}

export interface AppHeaderProps extends HTMLAttributes<HTMLElement> {
  /** Início da barra: marca e seletores. */
  start?: ReactNode;
  /** Fim da barra: busca, notificações e conta. */
  end?: ReactNode;
  /** `id` do elemento principal da página. Com valor, a barra inclui o link "Pular para o conteúdo". */
  skipTo?: string;
  /** Texto do link de pular. */
  skipLabel?: string;
}

/** Barra superior global do app. Uma só por página. */
export function AppHeader({ start, end, skipTo, skipLabel = 'Pular para o conteúdo', className, children, ...rest }: AppHeaderProps) {
  return (
    <header className={cx('mo-header', className)} {...rest}>
      {skipTo && (
        <a className="mo-skip-link" href={`#${skipTo}`}>
          {skipLabel}
        </a>
      )}
      <div className="mo-header__start">{start}</div>
      {children && <div className="mo-header__center">{children}</div>}
      <div className="mo-header__end">{end}</div>
    </header>
  );
}
