import { useCallback, type KeyboardEvent } from 'react';

export interface RovingFocusOptions {
  /** Seletor dos itens navegáveis dentro do contêiner. */
  itemSelector: string;
  /** Quais setas movem o foco. */
  orientation?: 'horizontal' | 'vertical' | 'both';
  /** Depois do último item, volta ao primeiro. */
  loop?: boolean;
  /** Chamado quando o foco muda de item (as abas usam para ativar junto com o foco). */
  onFocusItem?: (element: HTMLElement) => void;
}

/**
 * Navegação por setas, Home e End entre os itens de um contêiner.
 * Devolve o onKeyDown para colocar no contêiner.
 */
export function useRovingFocus({ itemSelector, orientation = 'horizontal', loop = true, onFocusItem }: RovingFocusOptions) {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(itemSelector)).filter(
        (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
      );
      const current = items.indexOf(document.activeElement as HTMLElement);
      if (current < 0 || items.length === 0) return;

      const prevKeys = orientation === 'vertical' ? ['ArrowUp'] : orientation === 'both' ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft'];
      const nextKeys = orientation === 'vertical' ? ['ArrowDown'] : orientation === 'both' ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight'];

      let next = current;
      if (nextKeys.includes(event.key)) next = current + 1;
      else if (prevKeys.includes(event.key)) next = current - 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = items.length - 1;
      else return;

      if (loop) next = (next + items.length) % items.length;
      else next = Math.max(0, Math.min(items.length - 1, next));

      event.preventDefault();
      const target = items[next];
      if (!target) return;
      target.focus();
      onFocusItem?.(target);
    },
    [itemSelector, orientation, loop, onFocusItem],
  );
}
