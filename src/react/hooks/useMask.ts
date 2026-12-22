import { useCallback, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { applyMask, caretAfter, editMask, isNumericMask, parseMask, resolveMask, type MaskValue, type Masked } from '../utils/mask';

export interface UseMaskOptions {
  /** Máscara pronta (`cpf`, `cnpj`, `cpf-cnpj`, `cep`, `phone`), um padrão livre (`0` número, `A` letra ou número, `S` letra) ou vários padrões. */
  mask: MaskValue;
  /** Valor controlado, com ou sem máscara. */
  value?: string;
  /** Valor inicial quando não controlado. */
  defaultValue?: string;
  /** Chamada a cada edição com o valor sem máscara (ou com ela, se `unmask` for false) e o resultado completo. */
  onValueChange?: (value: string, masked: Masked) => void;
  /** Chamada quando a máscara é preenchida até o fim. */
  onComplete?: (value: string) => void;
  /** Entrega só o que foi digitado, sem pontos e traços. Padrão: true. */
  unmask?: boolean;
  /** Passa as letras para maiúsculas. */
  uppercase?: boolean;
}

/**
 * Máscara de campo: formata a cada tecla, mantém o cursor no lugar e aceita valor colado.
 * Espalhe `inputProps` em qualquer `<input>`.
 */
export function useMask({ mask: maskValue, value, defaultValue = '', onValueChange, onComplete, unmask = true, uppercase = false }: UseMaskOptions) {
  const mask = useMemo(() => resolveMask(maskValue, uppercase), [maskValue, uppercase]);
  const [inner, setInner] = useState<Masked>(() => parseMask(mask, value ?? defaultValue));
  const current = useMemo(() => (value !== undefined ? parseMask(mask, value) : applyMask(mask, inner.raw)), [mask, value, inner.raw]);
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  // Depois de cada edição, o cursor volta para onde a pessoa estava digitando.
  useLayoutEffect(() => {
    const input = ref.current;
    if (caret.current === null || !input || input.ownerDocument.activeElement !== input) return;
    const at = caretAfter(current, caret.current);
    caret.current = null;
    try {
      input.setSelectionRange(at, at);
    } catch {
      // tipos de input sem seleção
    }
  });

  const onInput = useCallback(
    (event: FormEvent<HTMLInputElement>) => {
      const native = event.nativeEvent as InputEvent;
      if (native.isComposing) return;
      const input = event.currentTarget;
      const { result, caretCount } = editMask(mask, current, input.value, input.selectionStart ?? input.value.length, native.inputType);
      caret.current = caretCount;
      input.value = result.text;
      setInner(result);
      const out = unmask ? result.raw : result.text;
      if (out !== (unmask ? current.raw : current.text)) {
        onValueChange?.(out, result);
        if (result.complete) onComplete?.(out);
      }
    },
    [mask, current, unmask, onValueChange, onComplete],
  );

  const inputProps: InputHTMLAttributes<HTMLInputElement> & { ref: typeof ref } = {
    ref,
    value: current.text,
    onInput,
    onChange: () => undefined, // o valor é tratado no onInput; evita o aviso de campo controlado sem onChange
    inputMode: isNumericMask(mask) ? 'numeric' : undefined,
  };

  return { inputProps, text: current.text, raw: current.raw, complete: current.complete };
}
