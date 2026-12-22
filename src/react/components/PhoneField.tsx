import { useEffect, useId, useMemo, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { useMask } from '../hooks/useMask';
import { cx } from '../utils/cx';
import { formatMask } from '../utils/mask';
import { Icon } from './Icon';

export interface PhoneCountry {
  /** Código ISO do país (`BR`). */
  id: string;
  /** Código de discagem, só dígitos (`55`). */
  dial: string;
  /** Formato do número nacional (`0` é um dígito). Sem valor, o número fica sem formato. */
  mask?: string | readonly string[];
  /** Nome do país. Sem valor, vem do navegador (Intl.DisplayNames). */
  name?: string;
}

export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { id: 'BR', dial: '55', mask: ['(00) 0000-0000', '(00) 00000-0000'] },
  { id: 'AR', dial: '54' },
  { id: 'BO', dial: '591' },
  { id: 'CL', dial: '56', mask: '000000000' },
  { id: 'CO', dial: '57', mask: '000 000 0000' },
  { id: 'EC', dial: '593' },
  { id: 'MX', dial: '52', mask: '0000000000' },
  { id: 'PY', dial: '595' },
  { id: 'PE', dial: '51' },
  { id: 'UY', dial: '598' },
  { id: 'US', dial: '1', mask: '(000) 000-0000' },
  { id: 'CA', dial: '1', mask: '(000) 000-0000' },
  { id: 'PT', dial: '351', mask: '000 000 000' },
  { id: 'ES', dial: '34', mask: '000 000 000' },
  { id: 'FR', dial: '33', mask: '0 00 00 00 00' },
  { id: 'DE', dial: '49' },
  { id: 'IT', dial: '39' },
  { id: 'GB', dial: '44' },
];

const OTHER: PhoneCountry = { id: '', dial: '' };
const MAX_DIGITS = 15; // E.164, com o código do país
const MIN_NATIONAL = 4;
const digitsOf = (text: string) => text.replace(/\D/g, '');
const maskOf = (country: PhoneCountry) => country.mask ?? '0'.repeat(MAX_DIGITS - country.dial.length);
const patterns = (country: PhoneCountry) => (typeof maskOf(country) === 'string' ? [maskOf(country) as string] : [...(maskOf(country) as readonly string[])]);

/** Separa um número internacional em país e número nacional. Sem `+`, vale o país atual. */
export function parsePhone(value: string | null | undefined, countries: readonly PhoneCountry[] = PHONE_COUNTRIES, fallback?: string): { country: PhoneCountry; national: string } {
  const text = String(value ?? '').trim();
  const digits = digitsOf(text);
  const current = countries.find((country) => country.id === fallback) ?? countries[0] ?? OTHER;
  if (!text.startsWith('+') || !digits) return { country: current, national: digits };
  const matches = countries.filter((country) => digits.startsWith(country.dial));
  if (!matches.length) return { country: OTHER, national: digits.slice(0, MAX_DIGITS) };
  const longest = Math.max(...matches.map((country) => country.dial.length));
  const best = matches.filter((country) => country.dial.length === longest);
  const country = best.find((item) => item.id === current.id) ?? (best[0] as PhoneCountry);
  return { country, national: digits.slice(country.dial.length) };
}

/** Telefone para mostrar em tabela ou texto: formatPhone('+5511999998888') devolve "+55 (11) 99999-8888". */
export function formatPhone(value: string | null | undefined, countries: readonly PhoneCountry[] = PHONE_COUNTRIES, fallback?: string): string {
  const { country, national } = parsePhone(value, countries, fallback);
  if (!national) return '';
  const local = country.mask ? formatMask(national, country.mask) : national;
  return country.dial ? `+${country.dial} ${local}` : `+${local}`;
}

export interface PhoneValidity {
  /** País escolhido. */
  country: string;
  /** Número internacional, ou vazio. */
  value: string;
  /** Número completo para o formato do país. Campo vazio conta como válido: obrigatório é regra do formulário. */
  valid: boolean;
}

export interface PhoneFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Rótulo do campo. */
  label: string;
  /** Número internacional, com `+` e só dígitos: `+5511999998888` (controlado). */
  value?: string;
  /** Número inicial (não controlado). */
  defaultValue?: string;
  /** Chamada com o número internacional, ou vazio quando não há número. */
  onValueChange?: (value: string) => void;
  /** Código ISO do país escolhido (controlado). Sem valor, vale o primeiro da lista. */
  country?: string;
  /** Chamada quando a pessoa troca o país. */
  onCountryChange?: (country: string) => void;
  /** Países oferecidos, na ordem da lista. Com um país só, o código fica fixo, sem lista. */
  countries?: readonly PhoneCountry[];
  /** Texto de ajuda abaixo do campo. */
  helper?: ReactNode;
  /** Mensagem de erro. Substitui a ajuda e marca o campo como inválido. */
  error?: ReactNode;
  /** Mostra o asterisco de obrigatório. A regra fica no formulário. */
  required?: boolean;
  /** Campo que a pessoa não pode mudar agora. */
  disabled?: boolean;
  /** Altura do campo. */
  size?: 'sm' | 'md' | 'lg';
  /** Exemplo dentro do campo. Sem valor, mostra o formato do país. */
  placeholder?: string;
  /** Nome da lista de países para o leitor de tela. */
  countryLabel?: string;
  /** Idioma dos nomes de país. */
  locale?: string;
  /** Chamada quando o país, o número ou a validade muda. */
  onValidityChange?: (validity: PhoneValidity) => void;
}

/** Telefone com país: a pessoa escolhe o país, digita no formato dele e a tela recebe o número internacional. */
export function PhoneField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  country: countryProp,
  onCountryChange,
  countries = PHONE_COUNTRIES,
  helper,
  error,
  required,
  disabled,
  size = 'md',
  placeholder,
  countryLabel = 'País',
  locale = 'pt-BR',
  onValidityChange,
  className,
  ...rest
}: PhoneFieldProps) {
  const id = useId();
  const [current, setCurrent] = useControllable<string>(value, defaultValue, onValueChange);
  const [countryId, setCountryId] = useControllable<string>(countryProp, parsePhone(current, countries).country.id || (countries[0]?.id ?? ''), onCountryChange);
  const parsed = parsePhone(current, countries, countryId);
  const country = countries.find((item) => item.id === countryId) ?? parsed.country;
  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: 'region' });
    } catch {
      return null;
    }
  }, [locale]);
  const nameOf = (item: PhoneCountry) => item.name ?? names?.of(item.id) ?? item.id;
  const input = useRef<HTMLInputElement>(null);

  const complete = (national: string) => (country.mask ? patterns(country).some((pattern) => pattern.replace(/[^0]/g, '').length === national.length) : national.length >= MIN_NATIONAL);
  const emit = (national: string, to: PhoneCountry) => setCurrent(national ? `+${to.dial}${national}` : '');

  const { inputProps } = useMask({
    mask: maskOf(country),
    value: parsed.national,
    onValueChange: (national) => emit(national, country),
  });

  // Número internacional colado: o país muda junto.
  const onPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text').trim();
    if (!text.startsWith('+')) return;
    event.preventDefault();
    const next = parsePhone(text, countries, countryId);
    if (next.country.id) setCountryId(next.country.id);
    emit(next.national, next.country.id ? next.country : country);
  };

  const valid = !parsed.national || complete(parsed.national);
  const notify = useRef(onValidityChange);
  notify.current = onValidityChange;
  useEffect(() => {
    notify.current?.({ country: country.id, value: current, valid });
  }, [country.id, current, valid]);

  const single = countries.length <= 1;
  const describedBy = [error ? `${id}-error` : helper ? `${id}-helper` : '', single ? `${id}-country` : ''].filter(Boolean).join(' ') || undefined;
  const example = patterns(country).at(-1) ?? '';

  return (
    <div className={cx('mo-field', 'mo-phone-field', className)} {...rest}>
      <label className="mo-field__label" htmlFor={`${id}-input`} id={`${id}-label`}>
        {label}
        {required && (
          <span className="mo-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className={cx('mo-input', size !== 'md' && `mo-input--${size}`, 'mo-phone-field__box')} role="group" aria-labelledby={`${id}-label`} aria-disabled={disabled || undefined}>
        <span className="mo-phone-field__country">
          <span className="mo-phone-field__dial" aria-hidden="true">
            {country.id} +{country.dial}
            {!single && <Icon name="chevron-down" />}
          </span>
          {single ? (
            <span className="mo-sr-only" id={`${id}-country`}>
              {nameOf(country)} (+{country.dial})
            </span>
          ) : (
            <select
              className="mo-phone-field__select"
              aria-label={countryLabel}
              value={country.id}
              disabled={disabled}
              onChange={(event) => {
                const next = countries.find((item) => item.id === event.target.value) ?? country;
                setCountryId(next.id);
                const limit = Math.max(...patterns(next).map((pattern) => pattern.replace(/[^0]/g, '').length));
                emit(parsed.national.slice(0, limit), next);
                input.current?.focus();
              }}
            >
              {countries.map((item) => (
                <option key={item.id} value={item.id}>
                  {nameOf(item)} (+{item.dial})
                </option>
              ))}
            </select>
          )}
        </span>
        <input
          {...inputProps}
          ref={(node) => {
            inputProps.ref.current = node;
            input.current = node;
          }}
          id={`${id}-input`}
          className="mo-input__control"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder ?? (country.mask ? example : undefined)}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          onPaste={onPaste}
        />
      </div>
      {error ? (
        <p className="mo-field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : (
        helper && (
          <p className="mo-field__helper" id={`${id}-helper`}>
            {helper}
          </p>
        )
      )}
    </div>
  );
}
