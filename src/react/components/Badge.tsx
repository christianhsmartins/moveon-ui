import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import { Icon } from './Icon';

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'ai';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Significado da cor. Não dependa só dela: o texto precisa dizer o status. */
  tone?: Tone;
  /** Fundo cheio, para mais destaque. */
  solid?: boolean;
  /** Só contorno, para categoria sem peso de status. */
  outline?: boolean;
  /** Altura do selo. */
  size?: 'sm' | 'md' | 'lg';
  /** Mostra um ponto decorativo antes do texto. */
  dot?: boolean;
  /** Mostra o botão de remover e é chamada no clique. Quem usa tira o badge da lista. */
  onRemove?: () => void;
  /** Nome do botão de remover. Diga o que sai: "Remover filtro Status: ativo". */
  removeLabel?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', solid, outline, size = 'md', dot, onRemove, removeLabel = 'Remover', className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('mo-badge', tone !== 'neutral' && `mo-badge--${tone}`, solid && 'mo-badge--solid', outline && 'mo-badge--outline', size !== 'md' && `mo-badge--${size}`, className)}
      {...rest}
    >
      {dot && <span className="mo-badge__dot" aria-hidden="true" />}
      {children}
      {onRemove && (
        <button type="button" className="mo-badge__remove" aria-label={removeLabel} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
});

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  /** Estado ligado. Vira aria-pressed no botão. */
  selected?: boolean;
  /** Chamada com o novo estado quando a pessoa liga ou desliga o filtro. */
  onSelectedChange?: (selected: boolean) => void;
}

/** Filtro que liga e desliga (aria-pressed). */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { selected = false, onSelectedChange, onClick, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('mo-chip', className)}
      aria-pressed={selected}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onSelectedChange?.(!selected);
      }}
      {...rest}
    />
  );
});
