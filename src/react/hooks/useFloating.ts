import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export type FloatingPlacement = 'bottom' | 'top' | 'left' | 'right';
export type FloatingAlign = 'start' | 'center' | 'end';

export interface FloatingOptions {
  /** Lado preferido. Sem espaço, o painel vira para o lado oposto. */
  placement?: FloatingPlacement;
  /** Alinhamento em relação ao elemento de origem. */
  align?: FloatingAlign;
  /** Limita a altura ao espaço livre quando o painel não cabe nem acima nem abaixo. */
  fitHeight?: boolean;
  /** Distância até o elemento de origem, em px. */
  gap?: number;
}

/**
 * Posiciona um painel (position: fixed) junto do elemento de origem, sem sair da janela.
 * Devolve o lado em que o painel ficou e grava o mesmo valor em data-side.
 */
export function placeFloating(panel: HTMLElement, anchor: HTMLElement, { placement = 'bottom', align = 'start', fitHeight = false, gap = 8 }: FloatingOptions = {}): FloatingPlacement {
  if (fitHeight) panel.style.maxHeight = '';
  const from = anchor.getBoundingClientRect();
  const size = panel.getBoundingClientRect();
  const view = panel.ownerDocument.documentElement;
  let top: number;
  let left: number;
  if (placement === 'left' || placement === 'right') {
    const before = from.left - size.width - gap;
    const after = from.right + gap;
    left = placement === 'left' ? (before >= gap ? before : after) : after + size.width <= view.clientWidth - gap ? after : before;
    const wanted = align === 'end' ? from.bottom - size.height : align === 'center' ? from.top + (from.height - size.height) / 2 : from.top;
    top = Math.max(gap, Math.min(wanted, view.clientHeight - size.height - gap));
  } else {
    const below = from.bottom + gap;
    const above = from.top - size.height - gap;
    top = placement === 'top' ? above : below;
    if (fitHeight && above < 0 && below + size.height > view.clientHeight) {
      const up = from.top > view.clientHeight - from.bottom;
      const room = Math.max((up ? from.top : view.clientHeight - from.bottom) - gap * 2, 0);
      panel.style.maxHeight = `${room}px`;
      top = up ? from.top - gap - room : below;
    } else if (top < 0) top = below;
    else if (top + size.height > view.clientHeight && above >= 0) top = above;
    const wanted = align === 'end' ? from.right - size.width : align === 'center' ? from.left + (from.width - size.width) / 2 : from.left;
    left = Math.max(gap, Math.min(wanted, view.clientWidth - size.width - gap));
  }
  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
  const side: FloatingPlacement = placement === 'left' || placement === 'right' ? (left < from.left ? 'left' : 'right') : top < from.top ? 'top' : 'bottom';
  panel.dataset.side = side;
  return side;
}

export interface UseFloatingOptions extends FloatingOptions {
  /** Painel aberto. */
  open: boolean;
  /** Chamada quando o painel deve fechar: clique fora, Esc, rolagem da página ou mudança de tamanho da janela. */
  onClose: (reason: 'outside' | 'escape' | 'scroll') => void;
  /** Fecha ao rolar a página ou redimensionar a janela. Padrão: true. */
  closeOnScroll?: boolean;
  /** Fecha com Esc. Padrão: true. */
  closeOnEscape?: boolean;
}

/**
 * Painel flutuante preso a um elemento: posiciona ao abrir, sobe para a camada do topo
 * (atributo popover, quando o navegador tem) e fecha no clique fora, no Esc e na rolagem.
 * Aplique `anchorRef` em quem abre e `panelRef` no painel, que precisa de position: fixed.
 */
export function useFloating<A extends HTMLElement = HTMLElement, P extends HTMLElement = HTMLElement>({
  open,
  onClose,
  closeOnScroll = true,
  closeOnEscape = true,
  placement,
  align,
  fitHeight,
  gap,
}: UseFloatingOptions): { anchorRef: RefObject<A | null>; panelRef: RefObject<P | null>; side: FloatingPlacement; update: () => void } {
  const anchorRef = useRef<A>(null);
  const panelRef = useRef<P>(null);
  const [side, setSide] = useState<FloatingPlacement>(placement ?? 'bottom');
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const update = useCallback(() => {
    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (panel && anchor) setSide(placeFloating(panel, anchor, { placement, align, fitHeight, gap }));
  }, [placement, align, fitHeight, gap]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const top = panel.hasAttribute('popover') && typeof panel.showPopover === 'function';
    if (open) {
      if (top && !panel.matches(':popover-open')) panel.showPopover();
      update();
    } else if (top && panel.matches(':popover-open')) panel.hidePopover();
  }, [open, update]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const view = panel?.ownerDocument.defaultView;
    if (!panel || !view) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.contains(target) && !anchorRef.current?.contains(target)) closeRef.current('outside');
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current('escape');
      }
    };
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && panel.contains(event.target)) return;
      if (closeOnScroll) closeRef.current('scroll');
      else update();
    };
    view.document.addEventListener('pointerdown', onPointerDown, true);
    view.document.addEventListener('keydown', onKeyDown);
    view.addEventListener('scroll', onScroll, { capture: true, passive: true });
    view.addEventListener('resize', onScroll, { passive: true });
    return () => {
      view.document.removeEventListener('pointerdown', onPointerDown, true);
      view.document.removeEventListener('keydown', onKeyDown);
      view.removeEventListener('scroll', onScroll, true);
      view.removeEventListener('resize', onScroll);
    };
  }, [open, closeOnScroll, closeOnEscape, update]);

  return { anchorRef, panelRef, side, update };
}
