import { useCallback, useId, useState, type HTMLAttributes } from 'react';

/**
 * Liga gatilho e dica por aria-describedby e deixa a dica ser dispensada com Esc
 * sem tirar o ponteiro (WCAG 1.4.13). Mostrar e esconder fica por conta do CSS.
 */
export function useTooltip() {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  const reset = useCallback(() => setDismissed(false), []);

  const rootProps: HTMLAttributes<HTMLElement> & { 'data-dismissed'?: '' } = {
    onKeyDown: (event) => {
      if (event.key === 'Escape') setDismissed(true);
    },
    onMouseLeave: reset,
    onBlur: reset,
    ...(dismissed ? { 'data-dismissed': '' as const } : {}),
  };

  return { rootProps, triggerProps: { 'aria-describedby': id }, tooltipProps: { id, role: 'tooltip' as const } };
}
