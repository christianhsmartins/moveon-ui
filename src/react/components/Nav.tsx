import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface NavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Ícone decorativo antes do texto. */
  icon?: ReactNode;
  /** Página atual: vira aria-current="page". */
  current?: boolean;
  /** Só o ícone. O texto continua existindo para leitor de tela. */
  rail?: boolean;
  /** Contador à direita, como o número de itens pendentes. Some no modo `rail`. */
  count?: ReactNode;
}

export const NavItem = forwardRef<HTMLAnchorElement, NavItemProps>(function NavItem(
  { icon, current, rail, count, className, children, ...rest },
  ref,
) {
  return (
    <a ref={ref} className={cx('mo-nav-item', rail && 'mo-nav-item--rail', className)} aria-current={current ? 'page' : undefined} {...rest}>
      {icon}
      <span className={rail ? 'mo-sr-only' : 'mo-nav-item__label'}>{children}</span>
      {!rail && count != null && <span className="mo-nav-item__count">{count}</span>}
    </a>
  );
});
