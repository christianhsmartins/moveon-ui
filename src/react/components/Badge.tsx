import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'ai';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  solid?: boolean;
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', solid, size = 'md', dot, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('mo-badge', tone !== 'neutral' && `mo-badge--${tone}`, solid && 'mo-badge--solid', size === 'sm' && 'mo-badge--sm', className)}
      {...rest}
    >
      {dot && <span className="mo-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
});

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  selected?: boolean;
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
