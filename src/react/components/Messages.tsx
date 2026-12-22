import { useEffect, useId, useRef, useState, useSyncExternalStore, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';

export type MessageTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const TONE_ICON: Record<MessageTone, IconName> = { info: 'info', success: 'success', warning: 'warning', danger: 'error', neutral: 'info' };

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Tom do aviso: define cor e ícone. */
  tone?: MessageTone;
  /** Título em negrito antes do texto. */
  heading?: ReactNode;
  /** Botões ou links do aviso, à direita. */
  actions?: ReactNode;
  /** Mostra o botão de fechar e avisa quando ele é acionado. */
  onClose?: () => void;
  /** Nome acessível do botão de fechar. */
  closeLabel?: string;
  /** Nome da região para o leitor de tela quando não há título. */
  label?: string;
}

/** Faixa de aviso de largura total, para algo que vale para a tela inteira: manutenção, instabilidade, prazo. */
export function Banner({ tone = 'info', heading, actions, onClose, closeLabel = 'Fechar aviso', label = 'Aviso', className, children, ...rest }: BannerProps) {
  const id = useId();
  const critical = tone === 'danger';
  return (
    <div
      // Só o crítico interrompe o leitor de tela; os demais são uma região com nome.
      role={critical ? 'alert' : 'region'}
      aria-labelledby={!critical && heading ? id : undefined}
      aria-label={!critical && !heading ? label : undefined}
      className={cx('mo-alert', 'mo-alert--banner', tone !== 'info' && `mo-alert--${tone}`, className)}
      {...rest}
    >
      <Icon name={TONE_ICON[tone]} />
      <div className="mo-alert__content">
        {heading && (
          <strong className="mo-alert__title" id={id}>
            {heading}
          </strong>
        )}
        {children}
      </div>
      {actions && <div className="mo-alert__actions">{actions}</div>}
      {onClose && (
        <button type="button" className="mo-alert__close" aria-label={closeLabel} onClick={onClose}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}

export interface AnnouncementLink {
  /** Texto do link. */
  label: string;
  /** Destino. */
  href: string;
  /** Abre em nova aba, com aviso para o leitor de tela. */
  external?: boolean;
}

export interface AnnouncementProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Identificador do aviso (o `id` que vem da API). Volta em `onDismiss` e é a chave do `remember`. */
  announcementKey: string;
  /** Cor do aviso: `accent` (novidade, cor da marca), `neutral`, `info` ou `warning`. */
  tone?: 'accent' | 'neutral' | 'info' | 'warning';
  /** Selo curto no início ("Novo", "Beta", "Em breve"). */
  tag?: string;
  /** Título em negrito, antes do texto. */
  heading?: ReactNode;
  /** Link pronto, com texto e destino. */
  link?: AnnouncementLink;
  /** Formato: `bar` ocupa a largura do pai; `pill` tem a largura do conteúdo. */
  layout?: 'bar' | 'pill';
  /** Nome do aviso para o leitor de tela. Sem ele, vale o selo ou "Novidade". */
  label?: string;
  /** Mostra o botão de fechar. */
  dismissible?: boolean;
  /** Aviso fechado (controlado), quando a tela guarda a escolha. */
  dismissed?: boolean;
  /** Guarda neste navegador que o aviso foi fechado: ele não volta nas próximas visitas. */
  remember?: boolean;
  /** Início do período de exibição. Antes dele, o aviso não aparece. */
  startsAt?: Date | string | number;
  /** Fim do período de exibição. A partir dele, o aviso some sozinho. */
  endsAt?: Date | string | number;
  /** A pessoa fechou o aviso. Leva a chave. */
  onDismiss?: (key: string) => void;
}

const STORE_PREFIX = 'mo:announcement:';
const remembered = (key: string) => {
  try {
    return localStorage.getItem(STORE_PREFIX + key) === '1';
  } catch {
    return false;
  }
};
// setTimeout não aceita esperas acima de 2^31 ms: acima disso o aviso é conferido de novo ao fim do limite.
const MAX_WAIT = 2 ** 31 - 1;

/** Aviso curto de novidade em uma linha. Só aparece dentro do período de exibição e pode lembrar que foi fechado. */
export function Announcement({ announcementKey, tone = 'accent', tag, heading, link, layout = 'bar', label, dismissible, dismissed, remember, startsAt, endsAt, onDismiss, className, children, ...rest }: AnnouncementProps) {
  const [closed, setClosed] = useControllable<boolean>(dismissed, false);
  const [stored, setStored] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const start = startsAt != null ? new Date(startsAt).getTime() : null;
  const end = endsAt != null ? new Date(endsAt).getTime() : null;

  useEffect(() => setStored(Boolean(remember) && remembered(announcementKey)), [remember, announcementKey]);
  // Entra e sai sozinho na hora marcada.
  useEffect(() => {
    const next = [start, end].filter((time): time is number => time != null && time > now).sort((a, b) => a - b)[0];
    if (next == null) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(next - now, MAX_WAIT));
    return () => clearTimeout(timer);
  }, [start, end, now]);

  const inPeriod = (start == null || now >= start) && (end == null || now < end);
  if (closed || stored || !inPeriod) return null;

  const dismiss = () => {
    if (remember) {
      try {
        localStorage.setItem(STORE_PREFIX + announcementKey, '1');
      } catch {
        // Sem armazenamento (modo privado): o aviso fecha só nesta visita.
      }
    }
    setClosed(true);
    onDismiss?.(announcementKey);
  };
  const name = typeof heading === 'string' ? heading : (label ?? tag ?? 'Novidade');

  return (
    <div role="note" aria-label={label ?? tag ?? 'Novidade'} className={cx('mo-announcement', tone !== 'accent' && `mo-announcement--${tone}`, layout === 'pill' && 'mo-announcement--pill', className)} {...rest}>
      {tag && <span className="mo-announcement__tag">{tag}</span>}
      <p className="mo-announcement__text">
        {heading && <strong className="mo-announcement__heading">{heading}</strong>}
        {children && <span className="mo-announcement__body">{children}</span>}
      </p>
      {link && (
        <a className="mo-announcement__action" href={link.href} {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link.label}
          {link.external ? (
            <>
              <Icon name="external" />
              <span className="mo-sr-only"> (abre em nova aba)</span>
            </>
          ) : (
            <Icon name="arrow-right" />
          )}
        </a>
      )}
      {dismissible && (
        <button type="button" className="mo-announcement__close" onClick={dismiss}>
          <Icon name="close" />
          <span className="mo-sr-only">Fechar aviso: {name}</span>
        </button>
      )}
    </div>
  );
}

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'loading';

export interface ToastOptions {
  /** Tom da mensagem. Sucesso, informação e neutro somem sozinhos; erro, alerta, carregando e com ação ficam até fechar. */
  tone?: ToastTone;
  /** Texto principal. */
  title: string;
  /** Texto de apoio. */
  description?: string;
  /** Botão de ação ("Desfazer"). */
  action?: { label: string; onClick: () => void };
  /** Tempo na tela em ms. 0 mantém até a pessoa fechar. */
  duration?: number;
}

export interface ToastItem extends ToastOptions {
  /** Identificador gerado pelo `toast.show`. */
  id: number;
}

let toasts: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const EMPTY: ToastItem[] = [];

/** Fila de mensagens breves. Coloque um `<Toaster />` na raiz do app e chame `toast.show()` de qualquer lugar. */
export const toast = {
  /** Mostra uma mensagem e devolve o id. */
  show(options: ToastOptions): number {
    const id = nextId++;
    toasts = [...toasts, { ...options, id }];
    emit();
    return id;
  },
  /** Troca o conteúdo de uma mensagem que já está na tela (carregando que virou sucesso). */
  update(id: number, options: Partial<ToastOptions>) {
    toasts = toasts.map((item) => (item.id === id ? { ...item, ...options } : item));
    emit();
  },
  /** Fecha a mensagem com esse id. */
  dismiss(id: number) {
    toasts = toasts.filter((item) => item.id !== id);
    emit();
  },
  /** Fecha todas as mensagens. */
  dismissAll() {
    toasts = [];
    emit();
  },
};

const TOAST_ICON: Record<ToastTone, IconName> = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'error', loading: 'refresh' };

const durationOf = (item: ToastItem) => item.duration ?? (item.action || item.tone === 'danger' || item.tone === 'warning' || item.tone === 'loading' ? 0 : 5000);

export interface ToasterProps {
  /** Quantas mensagens a pilha recolhida mostra, de 1 a 3. As demais entram na contagem. */
  max?: number;
  /** Nome da região para o leitor de tela. */
  label?: string;
}

/** Região das mensagens breves. Existe desde o início, para os leitores de tela anunciarem as novas. */
export function Toaster({ max = 3, label = 'Notificações' }: ToasterProps) {
  const items = useSyncExternalStore(subscribe, () => toasts, () => EMPTY);
  const region = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const limit = Math.min(Math.max(max, 1), 3);
  const front = items.at(-1);
  const hidden = expanded ? 0 : Math.max(items.length - limit, 0);
  const visible = hidden ? items.slice(-limit) : items;

  // O tempo só conta para a mensagem da frente; a de trás aparece com o tempo inteiro para ser lida.
  const frontId = front?.id;
  const frontDuration = front ? durationOf(front) : 0;
  useEffect(() => {
    if (frontId == null || !frontDuration || paused) return;
    const timer = setTimeout(() => toast.dismiss(frontId), frontDuration);
    return () => clearTimeout(timer);
  }, [frontId, frontDuration, paused]);
  useEffect(() => {
    if (items.length <= limit) setExpanded(false);
  }, [items.length, limit]);

  // F6 leva o foco à região.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'F6' || !toasts.length) return;
      event.preventDefault();
      region.current?.querySelector<HTMLElement>('button')?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, item: ToastItem) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    const element = event.currentTarget;
    const neighbour = (element.previousElementSibling ?? element.nextElementSibling) as HTMLElement | null;
    toast.dismiss(item.id);
    neighbour?.querySelector<HTMLElement>('button')?.focus();
  };

  return (
    <div
      ref={region}
      className="mo-toast-region"
      role="region"
      aria-label={label}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      {(hidden > 0 || expanded) && (
        <button type="button" className="mo-button mo-button--secondary mo-button--sm mo-toast-region__toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Mostrar menos' : `Mostrar mais ${hidden}`}
        </button>
      )}
      <div className="mo-toast-region__pile" role="status" aria-live="polite" aria-atomic="false">
        {visible.map((item) => {
          const tone = item.tone ?? 'neutral';
          return (
            <div key={item.id} className={cx('mo-toast', tone !== 'neutral' && tone !== 'loading' && `mo-toast--${tone}`)} role={tone === 'danger' ? 'alert' : undefined} aria-atomic="true" onKeyDown={(event) => onKeyDown(event, item)}>
              {tone === 'loading' ? <span className="mo-spinner mo-spinner--sm" aria-hidden="true" /> : <Icon name={TOAST_ICON[tone]} />}
              <div className="mo-alert__content">
                <strong className="mo-alert__title">{item.title}</strong>
                {item.description}
              </div>
              {item.action && (
                <button
                  type="button"
                  className="mo-button mo-button--ghost mo-button--sm"
                  onClick={() => {
                    item.action?.onClick();
                    toast.dismiss(item.id);
                  }}
                >
                  {item.action.label}
                </button>
              )}
              <button type="button" className="mo-alert__close" aria-label="Fechar notificação" onClick={() => toast.dismiss(item.id)}>
                <Icon name="close" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Conteúdo solto de uma mensagem, para montar um toast estático fora da fila. */
export function ToastMessage({ tone = 'neutral', title, children, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Tom da mensagem. */
  tone?: Exclude<ToastTone, 'loading'>;
  /** Texto principal. */
  title: ReactNode;
}) {
  return (
    <div className={cx('mo-toast', tone !== 'neutral' && `mo-toast--${tone}`, className)} {...rest}>
      <Icon name={TOAST_ICON[tone]} />
      <div className="mo-alert__content">
        <strong className="mo-alert__title">{title}</strong>
        {children}
      </div>
    </div>
  );
}
