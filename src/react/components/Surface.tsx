import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Fundo do card. `glass` é translúcido e pede uma superfície atrás; `subtle` funciona dentro de seções brancas. */
  variant?: 'glass' | 'subtle' | 'inverse' | 'accent';
}

/** Para um card clicável, use um <button> ou <a> com as classes mo-card mo-card--interactive. */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ variant = 'glass', className, ...rest }, ref) {
  return <div ref={ref} className={cx('mo-card', variant !== 'glass' && `mo-card--${variant}`, className)} {...rest} />;
});

export interface TileProps extends HTMLAttributes<HTMLDivElement> {
  /** Cor de fundo do tile. */
  tone?: 'violet' | 'lilac' | 'inverse' | 'surface';
  /** Rótulo no canto superior (ex.: "Jornada"). */
  label: ReactNode;
  /** Número ou valor em destaque. */
  value: ReactNode;
  /** Texto curto abaixo do valor (ex.: "dia de 90"). */
  status?: ReactNode;
  /** Ícone do canto superior direito. Decorativo: a ação é do tile inteiro. */
  icon?: ReactNode;
}

/** Para um tile clicável, use <a> ou <button> com as mesmas classes mo-tile. */
export const Tile = forwardRef<HTMLDivElement, TileProps>(function Tile(
  { tone = 'violet', label, value, status, icon, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('mo-tile', tone !== 'violet' && `mo-tile--${tone}`, className)} {...rest}>
      <div className="mo-tile__header">
        <span className="mo-tile__tag">{label}</span>
        {icon && (
          <span className="mo-tile__go" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div className="mo-tile__body">
        <span className="mo-tile__value">{value}</span>
        {status && <span className="mo-tile__status">{status}</span>}
      </div>
    </div>
  );
});

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Nome do indicador. */
  label: ReactNode;
  /** Número ou valor em destaque. */
  value: ReactNode;
  /** Ícone decorativo ao lado do nome. */
  icon?: ReactNode;
  /** Variação em relação ao período anterior, com o sentido escrito (ex.: "+12% no mês"). */
  delta?: ReactNode;
  /** Sentido da variação. Muda a cor, então o texto precisa dizer o mesmo. */
  deltaDirection?: 'up' | 'down';
  /** Versão menor, para grades densas. */
  compact?: boolean;
}

export function StatCard({ label, value, icon, delta, deltaDirection = 'up', compact, className, ...rest }: StatCardProps) {
  return (
    <div className={cx('mo-stat-card', compact && 'mo-stat-card--compact', className)} {...rest}>
      <div className="mo-stat-card__header">
        {icon && (
          <span className="mo-stat-card__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {label}
      </div>
      <div className="mo-stat-card__value">{value}</div>
      {delta && <span className={cx('mo-stat-card__delta', deltaDirection === 'down' && 'mo-stat-card__delta--down')}>{delta}</span>}
    </div>
  );
}

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Fundo da seção. `plain` não tem fundo nem borda. */
  variant?: 'surface' | 'subtle' | 'plain';
  /** Título da seção. */
  title?: ReactNode;
  /** Texto de apoio abaixo do título. */
  description?: ReactNode;
  /** Botões ou links no canto do cabeçalho. */
  actions?: ReactNode;
  /** Nível do título (h2 por padrão). */
  headingLevel?: 2 | 3 | 4;
}

export function Section({ variant = 'surface', title, description, actions, headingLevel = 2, className, children, ...rest }: SectionProps) {
  const Heading = `h${headingLevel}` as 'h2';
  return (
    <section className={cx('mo-section', variant !== 'surface' && `mo-section--${variant}`, className)} {...rest}>
      {(title || actions) && (
        <header className="mo-section__header">
          <div className="mo-section__heading">
            {title && <Heading className="mo-section__title">{title}</Heading>}
            {description && <p className="mo-section__description">{description}</p>}
          </div>
          {actions && <div className="mo-section__actions">{actions}</div>}
        </header>
      )}
      <div className="mo-section__content">{children}</div>
    </section>
  );
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Nome da pessoa: vira as iniciais e o texto alternativo. */
  name: string;
  /** Endereço da foto. Sem ela aparecem as iniciais. */
  src?: string;
  /** Diâmetro. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export function Avatar({ name, src, size = 'md', className, children, ...rest }: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join('');
  return (
    <span className={cx('mo-avatar', size !== 'md' && `mo-avatar--${size}`, className)} role="img" aria-label={name} {...rest}>
      {src ? <img src={src} alt="" /> : <span aria-hidden="true">{initials}</span>}
      {children}
    </span>
  );
}
