import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../utils/cx';

type ControlSize = 'sm' | 'md' | 'lg';
const sizeClass = (size: ControlSize = 'md') => size !== 'md' && `mo-input--${size}`;

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size, invalid, iconStart, iconEnd, className, ...rest },
  ref,
) {
  const aria = invalid ? { 'aria-invalid': true as const } : {};
  if (!iconStart && !iconEnd) {
    return <input ref={ref} className={cx('mo-input', sizeClass(size), className)} {...aria} {...rest} />;
  }
  return (
    <div className={cx('mo-input', sizeClass(size), className)}>
      {iconStart}
      <input ref={ref} className="mo-input__control" {...aria} {...rest} />
      {iconEnd}
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ invalid, className, ...rest }, ref) {
  return <textarea ref={ref} className={cx('mo-input', className)} aria-invalid={invalid || undefined} {...rest} />;
});

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ size, invalid, className, ...rest }, ref) {
  return <select ref={ref} className={cx('mo-input', sizeClass(size), className)} aria-invalid={invalid || undefined} {...rest} />;
});

export interface FieldProps {
  label: ReactNode;
  helper?: ReactNode;
  /** Mensagem de erro. Quando existe, o controle recebe aria-invalid. */
  error?: ReactNode;
  required?: boolean;
  className?: string;
  /** Um único controle (Input, Textarea, Select). Recebe id e aria-describedby automaticamente. */
  children: ReactElement<Record<string, unknown>>;
}

/** Rótulo, ajuda e erro ligados ao controle por id e aria-describedby. */
export function Field({ label, helper, error, required, className, children }: FieldProps) {
  const generated = useId();
  const id = (isValidElement(children) && (children.props.id as string | undefined)) || generated;
  const helperId = helper ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cx('mo-field', className)}>
      <label className="mo-field__label" htmlFor={id}>
        {label}
        {required && (
          <span className="mo-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {cloneElement(children, {
        id,
        'aria-describedby': describedBy,
        ...(required ? { required: true } : {}),
        ...(error ? { invalid: true } : {}),
      })}
      {error && (
        <p className="mo-field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
      {helper && (
        <p className="mo-field__helper" id={helperId}>
          {helper}
        </p>
      )}
    </div>
  );
}

type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & { label: ReactNode; invalid?: boolean };

export const Checkbox = forwardRef<HTMLInputElement, ToggleProps & { indeterminate?: boolean }>(function Checkbox(
  { label, invalid, indeterminate, className, ...rest },
  ref,
) {
  return (
    <label className={cx('mo-checkbox', className)}>
      <input
        ref={(el) => {
          if (el) el.indeterminate = Boolean(indeterminate);
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        type="checkbox"
        aria-invalid={invalid || undefined}
        {...rest}
      />
      {label}
    </label>
  );
});

export const Radio = forwardRef<HTMLInputElement, ToggleProps>(function Radio({ label, invalid, className, ...rest }, ref) {
  return (
    <label className={cx('mo-radio', className)}>
      <input ref={ref} type="radio" aria-invalid={invalid || undefined} {...rest} />
      {label}
    </label>
  );
});

export const Switch = forwardRef<HTMLInputElement, Omit<ToggleProps, 'invalid'> & { size?: 'sm' | 'md' }>(function Switch(
  { label, size = 'md', className, ...rest },
  ref,
) {
  return (
    <label className={cx('mo-switch', size === 'sm' && 'mo-switch--sm', className)}>
      <input ref={ref} type="checkbox" role="switch" {...rest} />
      {label}
    </label>
  );
});
