import { useCallback, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent } from 'react';
import { useRovingFocus } from './useRovingFocus';

/**
 * Menu suspenso (padrão WAI-ARIA Menu Button): abre no clique ou seta para baixo,
 * fecha no Esc, no clique fora e ao escolher um item; setas andam entre os itens.
 */
export function useMenu() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement | null>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  const roving = useRovingFocus({ itemSelector: '[role^="menuitem"]', orientation: 'vertical' });

  const getTriggerProps = useCallback(
    (): ButtonHTMLAttributes<HTMLButtonElement> & { ref: typeof triggerRef } => ({
      ref: triggerRef,
      type: 'button',
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': id,
      onClick: () => setOpen((value) => !value),
      onKeyDown: (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setOpen(true);
        }
      },
    }),
    [open, id],
  );

  const getListProps = useCallback(
    (): HTMLAttributes<HTMLElement> & { ref: (el: HTMLElement | null) => void } => ({
      ref: (el) => {
        listRef.current = el;
      },
      id,
      role: 'menu',
      hidden: !open,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          close();
        } else if (event.key === 'Tab') {
          close(false);
        } else {
          roving(event);
        }
      },
    }),
    [id, open, close, roving],
  );

  const getItemProps = useCallback(
    (onSelect?: () => void): ButtonHTMLAttributes<HTMLButtonElement> => ({
      type: 'button',
      role: 'menuitem',
      tabIndex: -1,
      onClick: () => {
        onSelect?.();
        close();
      },
    }),
    [close],
  );

  return { open, setOpen, rootRef, getTriggerProps, getListProps, getItemProps };
}
