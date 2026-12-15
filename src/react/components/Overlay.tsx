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
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface MenuProps {
  /** Texto do botão que abre o menu. */
  label: ReactNode;
  /** Itens da lista: `id`, `label`, `icon`, `disabled` e `onSelect`. */
  items: MenuItem[];
  /** Lado do botão em que a lista se alinha. */
  align?: 'start' | 'end';
  className?: string;
  /** Classe do gatilho. Padrão: mo-menu__trigger. Passe buttonClassName() para um botão. */
  triggerClassName?: string;
}

export function Menu({ label, items, align = 'start', className, triggerClassName = 'mo-menu__trigger' }: MenuProps) {
  const { rootRef, getTriggerProps, getListProps, getItemProps } = useMenu();
  return (
    <div className={cx('mo-menu', className)} ref={rootRef}>
      <button className={triggerClassName} {...getTriggerProps()}>
        {label}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={cx('mo-menu__list', align === 'end' && 'mo-menu__list--end')} {...getListProps()}>
        {items.map((item) => (
          <button key={item.id} className="mo-menu__item" aria-disabled={item.disabled || undefined} {...getItemProps(item.disabled ? undefined : item.onSelect)}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
