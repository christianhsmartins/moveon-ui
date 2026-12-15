import { forwardRef, type HTMLAttributes, type ProgressHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cloneElement } from 'react';
import { useTooltip } from '../hooks/useTooltip';
import { cx } from '../utils/cx';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'ai';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Tipo do aviso. `danger` e `warning` interrompem o leitor de tela (role alert); os demais esperam a vez (role status). */
  tone?: AlertTone;
  /** Título em destaque, acima do texto. */
  title?: ReactNode;
  /** Ícone decorativo no início. */
  icon?: ReactNode;
  /** Faixa de largura total, sem cantos arredondados, para o topo da página. */
  banner?: boolean;
  /** Mostra o botão de fechar e avisa quando ele é acionado. */
  onClose?: () => void;
  /** Nome acessível do botão de fechar. */
  closeLabel?: string;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { tone = 'info', title, icon, banner, onClose, closeLabel = 'Fechar aviso', className, children, role, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      // Erro e alerta interrompem o leitor de tela; os demais esperam a vez.
      role={role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status')}
      className={cx('mo-alert', tone !== 'info' && `mo-alert--${tone}`, banner && 'mo-alert--banner', className)}
      {...rest}
    >
      {icon}
      <div className="mo-alert__content">
        {title && <strong className="mo-alert__title">{title}</strong>}
        {children}
      </div>
      {onClose && (
        <button type="button" className="mo-alert__close" aria-label={closeLabel} onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
});

export interface ProgressProps extends ProgressHTMLAttributes<HTMLProgressElement> {
  /** Cor do preenchimento. */
  tone?: 'brand' | 'accent';
  /** Espessura da barra. */
  size?: 'sm' | 'md' | 'lg';
}

/** Exige um nome acessível: aria-label ou aria-labelledby. */
export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { tone = 'brand', size = 'md', max = 100, className, ...rest },
  ref,
) {
  return (
    <progress
      ref={ref}
      max={max}
      className={cx('mo-progress', tone === 'accent' && 'mo-progress--accent', size !== 'md' && `mo-progress--${size}`, className)}
      {...rest}
    />
  );
});

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Diâmetro. */
  size?: 'sm' | 'md' | 'lg';
  /** Cor. `current` herda a cor do texto, para usar dentro de botões. */
  tone?: 'brand' | 'neutral' | 'current';
  /** Texto para leitor de tela. Sem ele o spinner é decorativo. */
  label?: string;
}

export function Spinner({ size = 'md', tone = 'brand', label, className, ...rest }: SpinnerProps) {
  return (
    <span
      className={cx('mo-spinner', size !== 'md' && `mo-spinner--${size}`, tone !== 'brand' && `mo-spinner--${tone}`, className)}
      {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    />
  );
}

export function Skeleton({ shape = 'text', className, ...rest }: HTMLAttributes<HTMLSpanElement> & {
  /** Forma do conteúdo que ainda vai carregar. */
  shape?: 'text' | 'title' | 'circle' | 'block';
}) {
  return <span aria-hidden="true" className={cx('mo-skeleton', shape !== 'text' && `mo-skeleton--${shape}`, className)} {...rest} />;
}

export interface TooltipProps {
  /** Texto da dica. Curto e sem controles dentro. */
  content: ReactNode;
  /** Lado em que a dica aparece. */
  placement?: 'top' | 'bottom';
  /** O gatilho: um único elemento focável. */
  children: ReactElement<Record<string, unknown>>;
}

export function Tooltip({ content, placement = 'top', children }: TooltipProps) {
  const { rootProps, triggerProps, tooltipProps } = useTooltip();
  return (
    <span className={cx('mo-tooltip', placement === 'bottom' && 'mo-tooltip--bottom')} {...rootProps}>
      {cloneElement(children, triggerProps)}
      <span className="mo-tooltip__body" {...tooltipProps}>
        {content}
      </span>
    </span>
  );
}

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Frase curta que diz o que está vazio. */
  title: ReactNode;
  /** Explica o motivo e o próximo passo. */
  description?: ReactNode;
  /** Ilustração ou ícone decorativo. */
  icon?: ReactNode;
  /** Botões para sair do estado vazio. */
  actions?: ReactNode;
}

export function EmptyState({ title, description, icon, actions, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx('mo-empty-state', className)} {...rest}>
      {icon && (
        <div className="mo-empty-state__media" aria-hidden="true">
          {icon}
        </div>
      )}
      <div className="mo-empty-state__text">
        <p className="mo-empty-state__title">{title}</p>
        {description && <p className="mo-empty-state__description">{description}</p>}
      </div>
      {actions && <div className="mo-empty-state__actions">{actions}</div>}
    </div>
  );
}
