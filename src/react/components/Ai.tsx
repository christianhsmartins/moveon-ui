import { forwardRef, type FormEvent, type HTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface AiPromptProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onSubmit'> {
  /** Nome acessível do campo. */
  label: string;
  /** Chamada com o texto, sem espaços nas pontas, quando a pessoa envia. Não dispara com o campo vazio nem durante `loading`. */
  onSubmit?: (value: string) => void;
  /** Resposta em andamento: troca o ícone de enviar pelo spinner e bloqueia novo envio. */
  loading?: boolean;
  /** Marca o campo com erro (aria-invalid). */
  invalid?: boolean;
  /** Nome acessível do botão de enviar. */
  sendLabel?: string;
  /** Ações extras à esquerda do botão de enviar (anexar, microfone). */
  actions?: ReactNode;
}

/** Campo de pergunta para a IA. Enter envia, Shift+Enter quebra linha. */
export const AiPrompt = forwardRef<HTMLTextAreaElement, AiPromptProps>(function AiPrompt(
  { label, onSubmit, loading, invalid, sendLabel = 'Enviar', actions, className, disabled, rows = 1, onKeyDown, ...rest },
  ref,
) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem('prompt') as HTMLTextAreaElement | null;
    const value = field?.value.trim();
    if (value && !loading) onSubmit?.(value);
  };
  return (
    <form
      className={cx('mo-ai-prompt', className)}
      onSubmit={submit}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
    >
      <textarea
        ref={ref}
        name="prompt"
        rows={rows}
        className="mo-ai-prompt__input"
        aria-label={label}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        {...rest}
      />
      <div className="mo-ai-prompt__actions">
        {actions}
        <button type="submit" className="mo-ai-prompt__action mo-ai-prompt__action--send" aria-label={sendLabel} disabled={disabled || loading}>
          {loading ? (
            <span className="mo-spinner mo-spinner--sm mo-spinner--current" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 13V3M4 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
});

export interface ChatMessageProps extends HTMLAttributes<HTMLLIElement> {
  /** Quem falou. Define o lado e a cor do balão; `system` vira um aviso centralizado. */
  author: 'user' | 'agent' | 'system';
  /** Quem falou, para leitor de tela ("Você", "Assistente"). */
  authorLabel?: string;
  /** Avatar decorativo, mostrado só nas mensagens do assistente. */
  avatar?: ReactNode;
  /** Linha de apoio dentro do balão, como o horário. */
  meta?: ReactNode;
}

export function ChatMessage({ author, authorLabel, avatar, meta, className, children, ...rest }: ChatMessageProps) {
  if (author === 'system') {
    return (
      <li className={cx('mo-chat-message mo-chat-message--system', className)} {...rest}>
        {children}
      </li>
    );
  }
  return (
    <li className={cx('mo-chat-message', `mo-chat-message--${author}`, className)} {...rest}>
      {author === 'agent' && avatar && (
        <span className="mo-chat-message__avatar" aria-hidden="true">
          {avatar}
        </span>
      )}
      <div className="mo-chat-message__bubble">
        {authorLabel && <span className="mo-sr-only">{authorLabel}: </span>}
        {children}
        {meta && <span className="mo-chat-message__meta">{meta}</span>}
      </div>
    </li>
  );
}
