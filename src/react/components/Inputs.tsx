import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type ClipboardEvent, type HTMLAttributes, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useMask, type UseMaskOptions } from '../hooks/useMask';
import { cx } from '../utils/cx';
import { generatePassword, passwordRules, passwordStrength, type PasswordRule, type PasswordRules, type PasswordStrengthResult } from '../utils/password';
import { Icon } from './Icon';

type ControlSize = 'sm' | 'md' | 'lg';
const sizeClass = (size: ControlSize = 'md') => size !== 'md' && `mo-input--${size}`;

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Altura do campo. */
  size?: ControlSize;
  /** Marca o campo com erro (aria-invalid). */
  invalid?: boolean;
  /** Mostra o botão que gera uma senha forte. Use só quando a tela cria a senha. */
  generate?: boolean | PasswordRules;
  /** Chamada com a senha gerada, já escrita no campo. */
  onGenerate?: (password: string) => void;
  /** Nome do botão quando a senha está escondida. */
  showLabel?: string;
  /** Nome do botão quando a senha está à mostra. */
  hideLabel?: string;
  /** Nome do botão de gerar. */
  generateLabel?: string;
}

/** Campo de senha com mostrar e esconder e, opcionalmente, gerar uma senha forte. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { size, invalid, generate, onGenerate, showLabel = 'Mostrar senha', hideLabel = 'Esconder senha', generateLabel = 'Gerar senha', className, ...rest },
  ref,
) {
  const [shown, setShown] = useState(false);
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);

  const fill = () => {
    const input = inner.current;
    if (!input) return;
    const password = generatePassword(typeof generate === 'object' ? generate : {});
    // Passa pelo setter nativo e dispara `input` para formulários controlados perceberem a mudança.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, password);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    setShown(true);
    onGenerate?.(password);
  };

  return (
    <div className={cx('mo-input', sizeClass(size), className)}>
      <input ref={inner} className="mo-input__control" type={shown ? 'text' : 'password'} aria-invalid={invalid || undefined} autoComplete="current-password" {...rest} />
      {generate && (
        <button type="button" className="mo-input__action" aria-label={generateLabel} title={generateLabel} disabled={rest.disabled} onClick={fill}>
          <Icon name="refresh" />
        </button>
      )}
      <button
        type="button"
        className="mo-input__action"
        aria-pressed={shown}
        aria-label={shown ? hideLabel : showLabel}
        title={shown ? hideLabel : showLabel}
        disabled={rest.disabled}
        onClick={() => setShown((value) => !value)}
      >
        <Icon name={shown ? 'eye-off' : 'eye'} />
      </button>
    </div>
  );
});

export interface PasswordLevel {
  /** Nome do nível, escrito ao lado do título. */
  label: string;
  /** Cor do nível. O nome é que informa; a cor só reforça. */
  tone: 'danger' | 'warning' | 'info' | 'success';
}

const LEVELS: PasswordLevel[] = [
  { label: 'Fraca', tone: 'danger' },
  { label: 'Razoável', tone: 'warning' },
  { label: 'Boa', tone: 'info' },
  { label: 'Forte', tone: 'success' },
];

export interface PasswordStrengthProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Senha a medir. */
  value: string | null | undefined;
  /** Regras: o mesmo objeto que gera a senha (`{ length: 12, special: false }`) ou a lista da tela (`{ id, label, test }`). */
  rules?: PasswordRules | readonly PasswordRule[];
  /** Níveis do medidor, do mais fraco ao mais forte. */
  levels?: readonly PasswordLevel[];
  /** Título do medidor. */
  label?: string;
  /** Esconde a lista de regras e deixa só o medidor. */
  hideRules?: boolean;
  /** Chamada quando muda o nível ou alguma regra. */
  onStrengthChange?: (strength: PasswordStrengthResult & { label: string }) => void;
}

/**
 * Força de senha: medidor e lista de regras, marcadas enquanto a pessoa digita.
 * Dê um `id` e aponte o campo para ele com `aria-describedby`.
 */
export function PasswordStrength({ value, rules = {}, levels = LEVELS, label = 'Força da senha', hideRules, onStrengthChange, className, ...rest }: PasswordStrengthProps) {
  const list = useMemo(() => (Array.isArray(rules) ? (rules as readonly PasswordRule[]) : passwordRules(rules as PasswordRules)), [rules]);
  const strength = useMemo(() => passwordStrength(value, list, levels.length), [value, list, levels.length]);
  const level = strength.level ? levels[strength.level - 1] : undefined;
  const notify = useRef(onStrengthChange);
  notify.current = onStrengthChange;
  const signature = `${strength.level}|${strength.met.join(',')}`;
  useEffect(() => {
    notify.current?.({ ...strength, label: level?.label ?? '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return (
    <div className={cx('mo-password-strength', level && `mo-password-strength--${level.tone}`, className)} {...rest}>
      <p className="mo-password-strength__header" role="status">
        <span className="mo-password-strength__label">{label}</span>
        <span className="mo-password-strength__level">{level?.label}</span>
      </p>
      <div className="mo-password-strength__bar" aria-hidden="true">
        {levels.map((item, index) => (
          <span key={item.label} className={cx('mo-password-strength__segment', index < strength.level && 'mo-password-strength__segment--on')} />
        ))}
      </div>
      {!hideRules && (
        <ul className="mo-password-strength__rules" aria-label="Requisitos da senha">
          {list.map((rule) => {
            const met = strength.met.includes(rule.id);
            return (
              <li key={rule.id} className={cx('mo-password-strength__rule', met && 'mo-password-strength__rule--met')}>
                <span className="mo-password-strength__mark" aria-hidden="true">
                  {met && <Icon name="check" />}
                </span>
                {rule.label}
                <span className="mo-sr-only">{met ? ': cumprida' : ': falta'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export interface MaskedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onInput' | 'onChange'>, UseMaskOptions {
  /** Altura do campo. */
  size?: ControlSize;
  /** Marca o campo com erro (aria-invalid). */
  invalid?: boolean;
}

/** Campo com máscara: formata CPF, CNPJ, CEP, telefone ou um padrão seu enquanto a pessoa digita. */
export function MaskedInput({ mask, value, defaultValue, onValueChange, onComplete, unmask, uppercase, size, invalid, className, ...rest }: MaskedInputProps) {
  const { inputProps } = useMask({ mask, value, defaultValue, onValueChange, onComplete, unmask, uppercase });
  return <input className={cx('mo-input', sizeClass(size), className)} aria-invalid={invalid || undefined} {...rest} {...inputProps} />;
}

export interface MultiInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Itens digitados (controlado). */
  values?: string[];
  /** Itens no início (não controlado). */
  defaultValues?: string[];
  /** Chamada com a nova lista. */
  onValuesChange?: (values: string[]) => void;
  /** Texto de exemplo no campo vazio. */
  placeholder?: string;
  /** Altura do campo. */
  size?: 'md' | 'sm';
  /** Desabilita o campo. */
  disabled?: boolean;
  /** Marca o campo como inválido. */
  invalid?: boolean;
  /** Regra do valor (ex.: e-mail). Valor recusado fica no texto e sai em `onRejected`. */
  validate?: (value: string) => boolean;
  /** Limite de itens; 0 é sem limite. */
  max?: number;
  /** Chamada com o item recusado pela validação ou pelo limite. */
  onRejected?: (value: string) => void;
  /** Nome da lista de valores para o leitor de tela. */
  listLabel?: string;
  /** Início do nome do botão de remover; o valor vem em seguida. */
  removeLabel?: string;
  /** Liga o campo de texto a um texto de ajuda ou erro. O Field preenche sozinho. */
  'aria-describedby'?: string;
}

/**
 * Campo com vários valores curtos (e-mails, nomes): cada um vira um selo removível.
 * Enter, vírgula ou ponto e vírgula adicionam; colar uma lista separa os itens; Backspace no texto vazio tira o último.
 */
export function MultiInput({
  values,
  defaultValues = [],
  onValuesChange,
  placeholder,
  size = 'md',
  disabled,
  invalid,
  validate = () => true,
  max = 0,
  onRejected,
  listLabel = 'Valores adicionados',
  removeLabel = 'Remover',
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: MultiInputProps) {
  const [list, setList] = useControllable<string[]>(values, defaultValues, onValuesChange);
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const add = (raw: string): boolean => {
    const parts = raw
      .split(/[,;\n]/)
      .map((part) => part.trim())
      .filter(Boolean);
    const next = [...list];
    const refused: string[] = [];
    for (const part of parts) {
      if (next.includes(part)) continue;
      if (!validate(part) || (max > 0 && next.length >= max)) refused.push(part);
      else next.push(part);
    }
    if (next.length !== list.length) setList(next);
    refused.forEach((part) => onRejected?.(part));
    setText(refused.join(', '));
    return parts.length > 0;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      if (text.trim()) {
        event.preventDefault();
        add(text);
      } else if (event.key !== 'Enter') event.preventDefault();
    } else if (event.key === 'Backspace' && !text && list.length) {
      setList(list.slice(0, -1));
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text');
    if (/[,;\n]/.test(pasted)) {
      event.preventDefault();
      add(text + pasted);
    }
  };

  return (
    <div
      className={cx('mo-input', 'mo-multi-input', size === 'sm' && 'mo-input--sm', disabled && 'mo-multi-input--disabled', className)}
      onClick={(event) => {
        if (event.target === event.currentTarget) input.current?.focus();
      }}
      {...rest}
    >
      {list.length > 0 && (
        <ul className="mo-multi-input__list" aria-label={listLabel}>
          {list.map((item) => (
            <li key={item} className="mo-badge">
              {item}
              <button
                type="button"
                className="mo-badge__remove"
                aria-label={`${removeLabel} ${item}`}
                disabled={disabled}
                onClick={() => {
                  setList(list.filter((value) => value !== item));
                  input.current?.focus();
                }}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        id={id}
        className="mo-input__control mo-multi-input__input"
        type="text"
        value={text}
        placeholder={list.length ? undefined : placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => text.trim() && add(text)}
      />
    </div>
  );
}

export type SliderValue = number | [number, number];

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Rótulo do controle. */
  label: ReactNode;
  /** Valor, ou `[mínimo, máximo]` para faixa (controlado). */
  value?: SliderValue;
  /** Valor inicial (não controlado). Passe um par para faixa. */
  defaultValue?: SliderValue;
  /** Chamada a cada mudança. */
  onValueChange?: (value: SliderValue) => void;
  /** Valor mínimo. */
  min?: number;
  /** Valor máximo. */
  max?: number;
  /** Passo entre valores. */
  step?: number;
  /** Texto depois do número, como "%" ou " GB". */
  unit?: string;
  /** Desabilita o controle. */
  disabled?: boolean;
  /** Nomes dos dois controles da faixa, para o leitor de tela. */
  rangeLabels?: [string, string];
}

/** Um valor, ou uma faixa quando o valor é `[mínimo, máximo]`, sobre `<input type="range">` nativo. */
export function Slider({ label, value, defaultValue = 0, onValueChange, min = 0, max = 100, step = 1, unit = '', disabled, rangeLabels = ['Mínimo', 'Máximo'], className, ...rest }: SliderProps) {
  const id = useId();
  const [current, setCurrent] = useControllable<SliderValue>(value, defaultValue, onValueChange);
  const range = Array.isArray(current);
  const [low, high] = range ? current : [min, current];
  const percent = (n: number) => `${((n - min) / (max - min || 1)) * 100}%`;
  const text = (n: number) => `${n}${unit}`;

  return (
    <div className={cx('mo-slider', range && 'mo-slider--range', disabled && 'mo-slider--disabled', className)} {...rest}>
      <div className="mo-slider__header">
        <label className="mo-slider__label" htmlFor={range ? undefined : id} id={`${id}-label`}>
          {label}
        </label>
        <output className="mo-slider__value" htmlFor={id}>
          {range ? `${text(low)} a ${text(high)}` : text(high)}
        </output>
      </div>
      <div className="mo-slider__track" style={{ '--_from': percent(low), '--_to': percent(high) } as React.CSSProperties}>
        {range && (
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={low}
            disabled={disabled}
            aria-label={`${typeof label === 'string' ? `${label}: ` : ''}${rangeLabels[0]}`}
            aria-valuetext={text(low)}
            onChange={(event) => setCurrent([Math.min(Number(event.target.value), high), high])}
          />
        )}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          aria-label={range ? `${typeof label === 'string' ? `${label}: ` : ''}${rangeLabels[1]}` : undefined}
          aria-valuetext={text(high)}
          onChange={(event) => {
            const next = Number(event.target.value);
            setCurrent(range ? [low, Math.max(next, low)] : next);
          }}
        />
      </div>
      <div className="mo-slider__limits" aria-hidden="true">
        <span>{text(min)}</span>
        <span>{text(max)}</span>
      </div>
    </div>
  );
}
