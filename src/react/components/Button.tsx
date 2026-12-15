import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ai' | 'black' | 'white' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonStyleProps {
  /** Tipo visual. `ai` fica reservado para ações da IA. */
  variant?: ButtonVariant;
  /** Altura e tamanho do texto. */
  size?: ButtonSize;
  /** Botão só com ícone (quadrado). Exige aria-label. */
  iconOnly?: boolean;
  /** Ocupa a largura inteira do contêiner. */
  block?: boolean;
}

/** Classes do botão, para aplicar em <a>, no Link do roteador ou em qualquer elemento. */
export function buttonClassName({ variant = 'primary', size = 'md', iconOnly, block }: ButtonStyleProps = {}, className?: string) {
  return cx(
    'mo-button',
    `mo-button--${variant}`,
    size !== 'md' && `mo-button--${size}`,
    iconOnly && 'mo-button--icon',
    block && 'mo-button--block',
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {
  /** Mostra o spinner no lugar do ícone inicial, aplica aria-busy e ignora novos cliques. */
  loading?: boolean;
  /** Ícone antes do texto. */
  iconStart?: ReactNode;
  /** Ícone depois do texto. */
  iconEnd?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, iconOnly, block, loading, iconStart, iconEnd, className, children, disabled, type = 'button', onClick, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClassName({ variant, size, iconOnly, block }, className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      // Carregando: continua focável e anunciado, mas não dispara de novo.
      aria-disabled={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <span className="mo-spinner mo-spinner--sm mo-spinner--current" aria-hidden="true" /> : iconStart}
      {children}
      {iconEnd}
    </button>
  );
});

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** `brand` para links de ação; `neutral` acompanha a cor do texto ao redor. */
  tone?: 'brand' | 'neutral';
  /** Tamanho do texto. */
  size?: 'sm' | 'md';
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ tone = 'brand', size = 'md', className, ...rest }, ref) {
  return (
    <a ref={ref} className={cx('mo-link', tone === 'neutral' && 'mo-link--neutral', size === 'sm' && 'mo-link--sm', className)} {...rest} />
  );
});
