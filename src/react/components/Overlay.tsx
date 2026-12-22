import { useId, type DialogHTMLAttributes, type ReactNode } from 'react';
import { useDialog } from '../hooks/useDialog';
import { useMenu } from '../hooks/useMenu';
import { cx } from '../utils/cx';

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'onClose'> {
  /** Abre e fecha o diálogo. O estado fica com quem usa o componente. */
  open: boolean;
  /** Chamada ao fechar por Esc, pelo botão de fechar ou pelo clique no fundo. */
  onClose: () => void;
  /** Título. É o nome acessível do diálogo. */
  title: ReactNode;
  /** Texto de apoio abaixo do título, lido junto com ele. */
  description?: ReactNode;
  /** Área das ações, no rodapé. */
  footer?: ReactNode;
  /** Largura máxima. */
  size?: 'sm' | 'md' | 'lg';
  /** Fecha ao clicar fora do diálogo. */
  closeOnBackdrop?: boolean;
  /** Nome acessível do botão de fechar. */
  closeLabel?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  closeLabel = 'Fechar',
  className,
  children,
  ...rest
}: DialogProps) {
  const { dialogProps } = useDialog({ open, onClose, closeOnBackdrop });
  const titleId = useId();
  const descriptionId = useId();
  return (
    <dialog
      className={cx('mo-dialog', size !== 'md' && `mo-dialog--${size}`, className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      {...dialogProps}
      {...rest}
    >
      <header className="mo-dialog__header">
        <div className="mo-dialog__heading">
          <h2 className="mo-dialog__title" id={titleId}>
            {title}
          </h2>
          {description && (
            <p className="mo-dialog__description" id={descriptionId}>
              {description}
            </p>
          )}
        </div>
        <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={closeLabel} onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <div className="mo-dialog__body">{children}</div>
      {footer && <footer className="mo-dialog__footer">{footer}</footer>}
    </dialog>
  );
}

export interface MenuItem {
  /** Identificador estável. */
  id: string;
  /** Texto do item. */
  label: ReactNode;
  /** Ícone à esquerda. */
  icon?: ReactNode;
  /** Atalho de teclado mostrado no fim da linha. É só o rótulo: quem liga o atalho é a tela. */
  shortcut?: string;
  /** Ação destrutiva, em vermelho. */
  danger?: boolean;
  /** Item de marcar: `true` ou `false` transforma o item em caixa de marcação (ou em opção, com `radio`). */
  checked?: boolean;
  /** Com `checked`, o item é uma opção de um conjunto em que só uma fica marcada. */
  radio?: boolean;
  /** Item indisponível. */
  disabled?: boolean;
  /** Chamada quando a pessoa escolhe o item. */
  onSelect?: () => void;
}

export interface MenuGroup {
  /** Título do grupo. */
  label?: string;
  /** Itens do grupo. */
  items: MenuItem[];
}

export interface MenuProps {
  /** Texto do botão que abre o menu. */
  label: ReactNode;
  /** Itens da lista: `id`, `label`, `icon`, `shortcut`, `danger`, `checked`, `disabled` e `onSelect`. */
  items?: MenuItem[];
  /** Itens em grupos separados por linha. Com `groups`, `items` é ignorado. */
  groups?: MenuGroup[];
  /** Lado do botão em que a lista se alinha. */
  align?: 'start' | 'end';
  className?: string;
  /** Classe do gatilho. Padrão: mo-menu__trigger. Passe buttonClassName() para um botão. */
  triggerClassName?: string;
}

export function Menu({ label, items = [], groups, align = 'start', className, triggerClassName = 'mo-menu__trigger' }: MenuProps) {
  const { rootRef, getTriggerProps, getListProps, getItemProps } = useMenu();
  const item = (entry: MenuItem) => {
    const props = getItemProps(entry.disabled ? undefined : entry.onSelect);
    const checkable = entry.checked !== undefined;
    return (
      <button key={entry.id} className={cx('mo-menu__item', entry.danger && 'mo-menu__item--danger')} aria-disabled={entry.disabled || undefined} {...props} role={checkable ? (entry.radio ? 'menuitemradio' : 'menuitemcheckbox') : 'menuitem'} aria-checked={checkable ? entry.checked : undefined}>
        {checkable && (
          <svg className="mo-menu__check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 8.5l3.5 3.5L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {entry.icon}
        <span className="mo-menu__label">{entry.label}</span>
        {entry.shortcut && <kbd className="mo-kbd">{entry.shortcut}</kbd>}
      </button>
    );
  };
  return (
    <div className={cx('mo-menu', className)} ref={rootRef}>
      <button className={triggerClassName} {...getTriggerProps()}>
        {label}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={cx('mo-menu__list', align === 'end' && 'mo-menu__list--end')} {...getListProps()}>
        {groups
          ? groups.map((group, index) => (
              <div key={index} className="mo-menu__group" role="group" aria-label={group.label}>
                {group.label && (
                  <p className="mo-menu__group-title" aria-hidden="true">
                    {group.label}
                  </p>
                )}
                {group.items.map(item)}
              </div>
            ))
          : items.map(item)}
      </div>
    </div>
  );
}
