import { useId, useLayoutEffect, useRef, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';

export interface ChoiceOption<T extends string = string> {
  /** Valor da opção. */
  id: T;
  /** Texto da opção. Com `iconOnly`, vira o nome acessível e a dica. */
  label: string;
  /** Ícone antes do texto. */
  icon?: IconName;
  /** Quantidade ao lado do texto. */
  count?: number;
  /** Opção desabilitada. */
  disabled?: boolean;
}

interface GroupProps<T extends string> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Opções, na ordem em que aparecem. */
  options: readonly ChoiceOption<T>[];
  /** Nome do grupo para o leitor de tela. Obrigatório quando não há título visível (`aria-labelledby`). */
  label?: string;
  /** Altura das opções: acompanha campos e botões. */
  size?: 'sm' | 'md' | 'lg';
  /** Mostra só o ícone; o texto continua como nome acessível. Todas as opções precisam de `icon`. */
  iconOnly?: boolean;
  /** Desabilita o grupo inteiro. */
  disabled?: boolean;
  /** Atributo `name` dos inputs, para envio em formulário nativo. Sem valor, é gerado. */
  name?: string;
  /** Idioma da contagem (separador de milhar). */
  locale?: string;
}

export interface SegmentedProps<T extends string = string> extends GroupProps<T> {
  /** `id` da opção marcada (controlado). */
  value?: T;
  /** Opção marcada no início (não controlado). Sempre há uma marcada: sem valor, vale a primeira. */
  defaultValue?: T;
  /** Chamada com o `id` da nova opção. */
  onValueChange?: (value: T) => void;
  /** Ocupa a largura do pai e divide o espaço por igual. */
  block?: boolean;
}

/**
 * Segmented control: escolha única entre 2 a 5 opções que trocam o que a mesma área mostra.
 * Cada opção é um radio nativo: as setas trocam a opção, o Tab entra e sai do grupo.
 */
export function Segmented<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  size = 'md',
  block,
  iconOnly,
  disabled,
  name,
  locale = 'pt-BR',
  className,
  ...rest
}: SegmentedProps<T>) {
  const generated = useId();
  const [current, setCurrent] = useControllable<T>(value, defaultValue ?? (options[0]?.id as T), onValueChange);
  const rootRef = useRef<HTMLDivElement>(null);

  // Fundo que desliza até a opção marcada: o CSS lê a posição e a largura nestas duas propriedades.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const option = root?.querySelector<HTMLElement>('.mo-segmented__option:has(input:checked)');
    if (!root || !option) return;
    const place = () => {
      root.style.setProperty('--_x', `${option.offsetLeft}px`);
      root.style.setProperty('--_w', `${option.offsetWidth}px`);
      root.dataset.indicator = '';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(root);
    return () => observer.disconnect();
  }, [current, options, size, block, iconOnly]);

  return (
    <div
      ref={rootRef}
      className={cx('mo-segmented', size !== 'md' && `mo-segmented--${size}`, block && 'mo-segmented--block', className)}
      role="radiogroup"
      aria-label={label}
      {...rest}
    >
      {options.map((option) => (
        <label key={option.id} className="mo-segmented__option" title={iconOnly ? option.label : undefined}>
          <input
            className="mo-segmented__input"
            type="radio"
            name={name ?? generated}
            value={option.id}
            checked={current === option.id}
            disabled={disabled || option.disabled}
            aria-label={iconOnly ? option.label : undefined}
            onChange={() => setCurrent(option.id)}
          />
          {option.icon && <Icon name={option.icon} />}
          {!iconOnly && <span className="mo-segmented__label">{option.label}</span>}
          {option.count != null && <span className="mo-segmented__count">{option.count.toLocaleString(locale)}</span>}
        </label>
      ))}
    </div>
  );
}

export interface ToggleGroupProps<T extends string = string> extends GroupProps<T> {
  /** Lista dos `id` marcados (controlado). */
  value?: T[];
  /** Marcados no início (não controlado). */
  defaultValue?: T[];
  /** Chamada com a nova lista de marcados. */
  onValueChange?: (value: T[]) => void;
}

/**
 * Toggle group: opções com desenho de botão que ligam e desligam, várias ao mesmo tempo.
 * Cada opção é um checkbox nativo. Para uma opção só marcada, use Segmented.
 */
export function ToggleGroup<T extends string = string>({
  options,
  value,
  defaultValue = [],
  onValueChange,
  label,
  size = 'md',
  iconOnly,
  disabled,
  name,
  locale = 'pt-BR',
  className,
  ...rest
}: ToggleGroupProps<T>) {
  const generated = useId();
  const [current, setCurrent] = useControllable<T[]>(value, defaultValue, onValueChange);
  return (
    <div className={cx('mo-toggle-group', className)} role="group" aria-label={label} {...rest}>
      {options.map((option) => {
        const checked = current.includes(option.id);
        return (
          <label key={option.id} className={cx('mo-toggle', size !== 'md' && `mo-toggle--${size}`, iconOnly && 'mo-toggle--icon')} title={iconOnly ? option.label : undefined}>
            <input
              className="mo-toggle__input"
              type="checkbox"
              name={name ?? generated}
              value={option.id}
              checked={checked}
              disabled={disabled || option.disabled}
              aria-label={iconOnly ? option.label : undefined}
              onChange={() => setCurrent(checked ? current.filter((id) => id !== option.id) : [...current, option.id])}
            />
            {option.icon ? <Icon name={option.icon} /> : checked && <Icon name="check" className="mo-toggle__check" />}
            {!iconOnly && <span className="mo-toggle__label">{option.label}</span>}
            {option.count != null && <span className="mo-toggle__count">{option.count.toLocaleString(locale)}</span>}
          </label>
        );
      })}
    </div>
  );
}

export interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'title' | 'size'> {
  /** `radio` para uma escolha no grupo (mesmo `name`); `checkbox` para várias. */
  type?: 'radio' | 'checkbox';
  /** Título da opção. */
  title: ReactNode;
  /** Texto de apoio abaixo do título. */
  description?: ReactNode;
  /** Ícone, imagem ou preço ao lado do conteúdo. */
  media?: ReactNode;
}

/** Cartão selecionável: um `<label>` em volta de um radio ou checkbox nativo. Agrupe em `<fieldset>` com `<legend>`. */
export function ChoiceCard({ type = 'radio', title, description, media, className, children, ...rest }: ChoiceCardProps) {
  return (
    <label className={cx('mo-choice-card', className)}>
      <span className={type === 'radio' ? 'mo-radio' : 'mo-checkbox'}>
        <input type={type} {...rest} />
      </span>
      <span className="mo-choice-card__content">
        <span className="mo-choice-card__title">{title}</span>
        {description && <span className="mo-choice-card__description">{description}</span>}
        {children}
      </span>
      {media && <span className="mo-choice-card__media">{media}</span>}
    </label>
  );
}
