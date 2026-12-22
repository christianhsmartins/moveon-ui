import { useEffect, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useFloating, type FloatingAlign, type FloatingPlacement } from '../hooks/useFloating';
import { useMenu } from '../hooks/useMenu';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';
import { Avatar } from './Surface';

/** Props que o gatilho de um painel flutuante precisa receber. */
export type TriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & { ref: Ref<HTMLButtonElement> };

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Desenha o gatilho. Espalhe as props recebidas em um `<button>`. */
  trigger: (props: TriggerProps) => ReactNode;
  /** Título do painel. Sem ele, informe `label`. */
  heading?: string;
  /** Nome do painel para o leitor de tela quando não há título. */
  label?: string;
  /** Largura do painel. */
  size?: 'sm' | 'md';
  /** Lado do gatilho onde o painel abre. Troca de lado quando não cabe. */
  placement?: FloatingPlacement;
  /** Alinhamento com o gatilho. */
  align?: FloatingAlign;
  /** Mostra o botão de fechar. */
  closable?: boolean;
  /** Impede a abertura pelo gatilho. */
  disabled?: boolean;
  /** Aberto ou fechado (controlado). */
  open?: boolean;
  /** Estado inicial (não controlado). */
  defaultOpen?: boolean;
  /** Chamada quando o painel abre ou fecha. */
  onOpenChange?: (open: boolean) => void;
}

/** Painel leve junto de um elemento: abre no clique e fecha com Esc ou clique fora. Não prende o foco. */
export function Popover({ trigger, heading, label, size = 'sm', placement = 'bottom', align = 'start', closable = true, disabled, open, defaultOpen = false, onOpenChange, className, children, ...rest }: PopoverProps) {
  const id = useId();
  const [isOpen, setOpen] = useControllable<boolean>(open, defaultOpen, onOpenChange);
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({
    open: isOpen,
    placement,
    align,
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') anchorRef.current?.focus();
    },
  });

  // Ao abrir, o foco entra no painel para o Tab seguir pelo conteúdo.
  useEffect(() => {
    if (isOpen) panelRef.current?.focus();
  }, [isOpen, panelRef]);

  const close = () => {
    setOpen(false);
    anchorRef.current?.focus();
  };

  return (
    <>
      {trigger({
        ref: anchorRef,
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
        'aria-controls': id,
        disabled,
        onClick: () => setOpen(!isOpen),
      })}
      <div
        ref={panelRef}
        id={id}
        popover="manual"
        role="dialog"
        tabIndex={-1}
        aria-labelledby={heading ? `${id}-title` : undefined}
        aria-label={heading ? undefined : label}
        className={cx('mo-popover', size === 'md' && 'mo-popover--md', className)}
        hidden={!isOpen}
        {...rest}
      >
        {(heading || closable) && (
          <div className="mo-popover__header">
            {heading && (
              <p className="mo-popover__title" id={`${id}-title`}>
                {heading}
              </p>
            )}
            {closable && (
              <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon mo-popover__close" aria-label="Fechar" onClick={close}>
                <Icon name="close" />
              </button>
            )}
          </div>
        )}
        <div className="mo-popover__body">{children}</div>
      </div>
    </>
  );
}

export interface Command {
  /** Identificador estável. */
  id: string;
  /** Texto do resultado. */
  label: string;
  /** Grupo em que o resultado aparece ("Telas", "Ações"). */
  group?: string;
  /** Ícone à esquerda. */
  icon?: IconName;
  /** Texto de apoio à direita do rótulo. */
  hint?: string;
  /** Atalho mostrado no fim da linha. É só o rótulo: quem liga o atalho é a tela. */
  shortcut?: string;
  /** Palavras que também encontram o comando. */
  keywords?: string[];
  /** Ids dos filtros a que o comando pertence. */
  tags?: string[];
}

export interface CommandFilter {
  /** Identificador do filtro, igual ao usado em `tags` dos comandos. */
  id: string;
  /** Texto do filtro. */
  label: string;
  /** Filtros do mesmo grupo somam; grupos diferentes restringem. */
  group?: string;
}

export interface CommandPaletteProps {
  /** Comandos da busca, com rótulo, grupo e atalho. */
  items: Command[];
  /** Aberta ou fechada (controlado). */
  open?: boolean;
  /** Chamada quando a paleta abre ou fecha. */
  onOpenChange?: (open: boolean) => void;
  /** Comando escolhido pela pessoa. */
  onSelect?: (command: Command) => void;
  /** Texto do campo vazio. */
  placeholder?: string;
  /** Texto quando nada é encontrado. */
  emptyText?: string;
  /** Nome do dialog para o leitor de tela. */
  label?: string;
  /** Filtros por tag, mostrados abaixo do campo. */
  filters?: CommandFilter[];
  /** Filtros ligados no início. */
  defaultActiveFilters?: string[];
  /** Nome do grupo de filtros para o leitor de tela. */
  filtersLabel?: string;
  /** Responde a Ctrl+K / ⌘K. Desligue se houver outra instância. */
  shortcut?: boolean;
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Busca global em um dialog, aberta por Ctrl+K ou ⌘K: telas e ações num só lugar, com resultados agrupados. */
export function CommandPalette({ items, open, onOpenChange, onSelect, placeholder = 'Buscar telas e ações', emptyText = 'Nenhum resultado', label = 'Busca', filters = [], defaultActiveFilters = [], filtersLabel = 'Filtrar por', shortcut = true }: CommandPaletteProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useControllable<boolean>(open, false, onOpenChange);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [on, setOn] = useState<string[]>(defaultActiveFilters);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcut, setOpen]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) {
      setQuery('');
      setActive(0);
      element.showModal();
    } else if (!isOpen && element.open) {
      element.close();
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const text = fold(query.trim());
    const groups = new Map<string, string[]>();
    for (const filter of filters) {
      if (!on.includes(filter.id)) continue;
      const key = filter.group ?? filter.id;
      groups.set(key, [...(groups.get(key) ?? []), filter.id]);
    }
    return items.filter((item) => {
      for (const ids of groups.values()) if (!ids.some((tag) => item.tags?.includes(tag))) return false;
      return !text || fold([item.label, item.hint ?? '', ...(item.keywords ?? [])].join(' ')).includes(text);
    });
  }, [items, query, filters, on]);

  const grouped = useMemo(() => {
    const map = new Map<string, Command[]>();
    for (const item of results) map.set(item.group ?? '', [...(map.get(item.group ?? '') ?? []), item]);
    return [...map.entries()];
  }, [results]);
  const ordered = grouped.flatMap(([, list]) => list);
  const current = ordered[Math.min(active, ordered.length - 1)];

  useEffect(() => {
    if (current) document.getElementById(`${id}-${current.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [current, id]);

  const choose = (command: Command) => {
    setOpen(false);
    onSelect?.(command);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((value) => (ordered.length ? (Math.min(value, ordered.length - 1) + step + ordered.length) % ordered.length : 0));
    } else if (event.key === 'Home' && ordered.length) {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End' && ordered.length) {
      event.preventDefault();
      setActive(ordered.length - 1);
    } else if (event.key === 'Enter' && current) {
      event.preventDefault();
      choose(current);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="mo-command"
      aria-label={label}
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className="mo-command__panel">
        <div className="mo-command__search">
          <Icon name="search" />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={current ? `${id}-${current.id}` : undefined}
            aria-autocomplete="list"
            aria-label={placeholder}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd className="mo-kbd">Esc</kbd>
        </div>
        {filters.length > 0 && (
          <div className="mo-command__filters" role="group" aria-label={filtersLabel}>
            {filters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className="mo-chip"
                aria-pressed={on.includes(filter.id)}
                onClick={() => {
                  setOn((value) => (value.includes(filter.id) ? value.filter((item) => item !== filter.id) : [...value, filter.id]));
                  setActive(0);
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
        <div className="mo-command__list" id={`${id}-list`} role="listbox" aria-label="Resultados">
          {grouped.map(([group, list]) => (
            <div key={group} className="mo-command__group" role="group" aria-label={group || undefined}>
              {group && (
                <p className="mo-command__group-title" aria-hidden="true">
                  {group}
                </p>
              )}
              {list.map((item) => (
                <div key={item.id} id={`${id}-${item.id}`} className="mo-command__item" role="option" aria-selected={item === current} onPointerMove={() => setActive(ordered.indexOf(item))} onClick={() => choose(item)}>
                  {item.icon && <Icon name={item.icon} />}
                  <span className="mo-command__label">{item.label}</span>
                  {item.hint && <span className="mo-command__hint">{item.hint}</span>}
                  {item.shortcut && <kbd className="mo-kbd">{item.shortcut}</kbd>}
                </div>
              ))}
            </div>
          ))}
        </div>
        {ordered.length === 0 && <p className="mo-command__empty">{emptyText}</p>}
        <p className="mo-sr-only" role="status">
          {ordered.length === 0 ? emptyText : `${ordered.length} ${ordered.length === 1 ? 'resultado' : 'resultados'}`}
        </p>
        <div className="mo-command__footer" aria-hidden="true">
          <span>
            <kbd className="mo-kbd">↑</kbd>
            <kbd className="mo-kbd">↓</kbd> navegar
          </span>
          <span>
            <kbd className="mo-kbd">Enter</kbd> abrir
          </span>
        </div>
      </div>
    </dialog>
  );
}

export interface NotificationItem {
  /** Identificador estável. */
  id: string;
  /** Título da notificação. */
  title: string;
  /** Texto de apoio. */
  description?: string;
  /** Quando aconteceu, já escrito ("há 5 min", "12/03 às 14:00"). */
  time?: string;
  /** Ainda não lida. */
  unread?: boolean;
}

export interface NotificationPanelProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Notificações da lista. */
  items: NotificationItem[];
  /** Título do painel. */
  heading?: string;
  /** Texto da lista vazia. */
  emptyText?: string;
  /** Clique em uma notificação. */
  onItemClick?: (item: NotificationItem) => void;
  /** Clique em "Marcar todas como lidas". Sem a função, o botão não aparece. */
  onMarkAllRead?: () => void;
  /** Rodapé do painel: link "Ver todas". */
  footer?: ReactNode;
}

/** Lista de notificações lidas e não lidas. */
export function NotificationPanel({ items, heading = 'Notificações', emptyText = 'Nenhuma notificação por aqui', onItemClick, onMarkAllRead, footer, className, ...rest }: NotificationPanelProps) {
  const unread = items.some((item) => item.unread);
  return (
    <aside className={cx('mo-notifications', className)} aria-label={heading} {...rest}>
      <div className="mo-notifications__header">
        <p className="mo-notifications__title">{heading}</p>
        {onMarkAllRead && unread && (
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" onClick={onMarkAllRead}>
            Marcar todas como lidas
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mo-notifications__empty">{emptyText}</p>
      ) : (
        <ul className="mo-notifications__list">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className={cx('mo-notifications__item', item.unread && 'mo-notifications__item--unread')} onClick={() => onItemClick?.(item)}>
                <span className="mo-notifications__dot" aria-hidden="true" />
                <span className="mo-notifications__text">
                  <strong>{item.title}</strong>
                  {item.unread && <span className="mo-sr-only">, não lida</span>}
                  {item.description && <span>{item.description}</span>}
                  {item.time && <time>{item.time}</time>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {footer && <div className="mo-notifications__all">{footer}</div>}
    </aside>
  );
}

export interface NotificationsProps extends NotificationPanelProps {
  /** Lado do sino em que o painel se alinha. */
  align?: FloatingAlign;
}

/** Sino do cabeçalho com o painel de notificações. O nome do botão diz quantas não foram lidas. */
export function Notifications({ align = 'end', heading = 'Notificações', items, onItemClick, ...rest }: NotificationsProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const count = items.filter((item) => item.unread).length;
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({
    open,
    placement: 'bottom',
    align,
    fitHeight: true,
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') anchorRef.current?.focus();
    },
  });
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open, panelRef]);
  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className="mo-button mo-button--ghost mo-button--icon mo-counter-anchor"
        aria-label={count ? `${heading}, ${count} ${count === 1 ? 'não lida' : 'não lidas'}` : heading}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" />
        {count > 0 && (
          <span className="mo-counter mo-counter--danger" aria-hidden="true">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      <div ref={panelRef} id={id} popover="manual" tabIndex={-1} className="mo-notifications-popover" hidden={!open}>
        <NotificationPanel
          heading={heading}
          items={items}
          onItemClick={(item) => {
            setOpen(false);
            anchorRef.current?.focus();
            onItemClick?.(item);
          }}
          {...rest}
        />
      </div>
    </>
  );
}

export interface UserMenuItem {
  /** Identificador estável. */
  id: string;
  /** Texto do item. */
  label: string;
  /** Ícone à esquerda. */
  icon?: IconName;
  /** Atalho mostrado no fim da linha. */
  shortcut?: string;
  /** Item indisponível. */
  disabled?: boolean;
}

export type ThemeChoice = 'light' | 'dark' | 'system';

export interface UserMenuProps {
  /** Nome da pessoa. Aparece no botão e no topo do menu, e gera as iniciais do avatar. */
  name: string;
  /** Linha embaixo do nome no topo do menu: empresa ou perfil de acesso. */
  detail?: string;
  /** Etiqueta curta ao lado do nome: o plano ou o papel da pessoa. */
  tag?: string;
  /** Endereço da foto. Sem foto, o avatar mostra as iniciais. */
  src?: string;
  /** Itens da conta, em grupos separados por linha. */
  groups?: UserMenuItem[][];
  /** Mostra só o avatar no botão; o nome continua para o leitor de tela. */
  compact?: boolean;
  /** Tema em uso. Com valor, o menu mostra a escolha de tema. */
  theme?: ThemeChoice;
  /** Chamada com o tema escolhido. */
  onThemeChange?: (theme: ThemeChoice) => void;
  /** A sessão está sendo encerrada: o item de sair fica indisponível e diz "Saindo…". */
  signingOut?: boolean;
  /** Texto do item de sair. */
  signOutLabel?: string;
  /** A pessoa escolheu "Sair". Sem a função, o item não aparece. */
  onSignOut?: () => void;
  /** A pessoa escolheu um item da conta. */
  onItemSelect?: (item: UserMenuItem) => void;
  /** Nome do botão e do menu para o leitor de tela. Padrão: "Conta de (nome)". */
  label?: string;
  /** Classe extra na raiz. */
  className?: string;
}

const THEMES: { id: ThemeChoice; label: string; icon: IconName }[] = [
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'dark', label: 'Escuro', icon: 'moon' },
  { id: 'system', label: 'Sistema', icon: 'settings' },
];

/** Menu da conta: o botão com avatar e nome abre a identidade da pessoa, os atalhos da conta, o tema e "Sair". */
export function UserMenu({ name, detail, tag, src, groups = [], compact, theme, onThemeChange, signingOut, signOutLabel = 'Sair', onSignOut, onItemSelect, label, className }: UserMenuProps) {
  const { rootRef, getTriggerProps, getListProps, getItemProps } = useMenu();
  const accessible = label ?? `Conta de ${name}`;
  const list = getListProps();
  const onThemeKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const options = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const index = options.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    options[(index + (event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length]?.focus();
  };
  return (
    <div className={cx('mo-menu', 'mo-user-menu', className)} ref={rootRef}>
      <button className={cx('mo-user-menu__trigger', compact && 'mo-user-menu__trigger--compact')} {...getTriggerProps()}>
        <span className="mo-sr-only">{accessible}</span>
        <Avatar name={name} src={src} size="sm" role="presentation" aria-label={undefined} aria-hidden="true" />
        {!compact && (
          <>
            <span className="mo-user-menu__name" aria-hidden="true">
              {name}
            </span>
            <Icon name="chevron-down" className="mo-user-menu__chevron" />
          </>
        )}
      </button>
      <div className="mo-menu__list mo-menu__list--end mo-user-menu__list" aria-label={accessible} {...list}>
        <div className="mo-user-menu__identity">
          <Avatar name={name} src={src} role="presentation" aria-label={undefined} aria-hidden="true" />
          <div className="mo-user-menu__who">
            <strong>
              {name}
              {tag && <span className="mo-badge mo-badge--sm mo-badge--brand">{tag}</span>}
            </strong>
            {detail && <span className="mo-user-menu__detail">{detail}</span>}
          </div>
        </div>
        {groups.map((group, index) => (
          <div key={index} className="mo-menu__group" role="group">
            {group.map((item) => (
              <button key={item.id} className="mo-menu__item" aria-disabled={item.disabled || undefined} {...getItemProps(item.disabled ? undefined : () => onItemSelect?.(item))}>
                {item.icon && <Icon name={item.icon} />}
                <span className="mo-menu__label">{item.label}</span>
                {item.shortcut && <kbd className="mo-kbd">{item.shortcut}</kbd>}
              </button>
            ))}
          </div>
        ))}
        {theme && (
          <div className="mo-menu__group mo-user-menu__choice" role="group" aria-label="Tema" onKeyDown={onThemeKey}>
            <span className="mo-user-menu__choice-label" aria-hidden="true">
              Tema
            </span>
            <div className="mo-user-menu__options">
              {THEMES.map((option) => (
                <button key={option.id} type="button" role="menuitemradio" tabIndex={-1} className="mo-user-menu__option" aria-checked={theme === option.id} onClick={() => onThemeChange?.(option.id)}>
                  <Icon name={option.icon} />
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {onSignOut && (
          <div className="mo-menu__group" role="group">
            <button className="mo-menu__item" aria-disabled={signingOut || undefined} {...getItemProps(signingOut ? undefined : onSignOut)}>
              <Icon name="logout" />
              <span className="mo-menu__label">{signingOut ? 'Saindo…' : signOutLabel}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export interface ActionItem {
  /** Identificador estável. */
  id: string;
  /** Texto da ação. */
  label: string;
  /** Ícone à esquerda. */
  icon?: IconName;
  /** Ação destrutiva: fica por último e em vermelho. */
  danger?: boolean;
  /** Ação indisponível agora. */
  disabled?: boolean;
}

export interface ActionMenuProps {
  /** Ações do menu. */
  items: ActionItem[];
  /** Nome do botão para o leitor de tela ("Ações de Relatório.pdf"). */
  label: string;
  /** A pessoa escolheu uma ação. */
  onSelect: (item: ActionItem) => void;
  /** Aberto ou fechado (controlado), para abrir por atalho como Shift+F10. */
  open?: boolean;
  /** Chamada quando o menu abre ou fecha. */
  onOpenChange?: (open: boolean) => void;
  /** Tira o botão da ordem do Tab, quando ele vive dentro de uma linha que já é o ponto de foco. */
  tabIndex?: number;
  /** Elemento que recebe o foco ao fechar. Padrão: o próprio botão. */
  returnFocus?: () => HTMLElement | null;
  /** Classe extra no botão. */
  className?: string;
}

/** Botão "mais ações" com menu flutuante, para o fim de uma linha de tabela, de árvore ou de cartão. */
export function ActionMenu({ items, label, onSelect, open, onOpenChange, tabIndex, returnFocus, className }: ActionMenuProps) {
  const id = useId();
  const [isOpen, setOpen] = useControllable<boolean>(open, false, onOpenChange);
  const back = () => (returnFocus?.() ?? anchorRef.current)?.focus();
  const { anchorRef, panelRef } = useFloating<HTMLButtonElement, HTMLDivElement>({
    open: isOpen,
    placement: 'bottom',
    align: 'end',
    onClose: (reason) => {
      setOpen(false);
      if (reason === 'escape') back();
    },
  });
  useEffect(() => {
    if (isOpen) panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
  }, [isOpen, panelRef]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')];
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
    <>
      <button
        ref={anchorRef}
        type="button"
        className={cx('mo-button mo-button--ghost mo-button--sm mo-button--icon', className)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={id}
        tabIndex={tabIndex}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(!isOpen);
        }}
      >
        <Icon name="more-vertical" />
      </button>
      <div ref={panelRef} id={id} popover="manual" role="menu" aria-label={label} className="mo-action-menu" hidden={!isOpen} onKeyDown={onKeyDown} onClick={(event) => event.stopPropagation()}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={cx('mo-menu__item', item.danger && 'mo-menu__item--danger')}
            aria-disabled={item.disabled || undefined}
            onClick={() => {
              if (item.disabled) return;
              setOpen(false);
              back();
              onSelect(item);
            }}
          >
            {item.icon && <Icon name={item.icon} />}
            <span className="mo-menu__label">{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
