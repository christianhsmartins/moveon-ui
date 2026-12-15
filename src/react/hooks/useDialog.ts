import { useCallback, useEffect, useRef, type MouseEvent } from 'react';

export interface UseDialogOptions {
  /** Abre e fecha o diálogo. */
  open: boolean;
  /** Chamada ao fechar por Esc ou pelo clique no fundo. */
  onClose: () => void;
  /** Fecha ao clicar no fundo. Padrão: true. */
  closeOnBackdrop?: boolean;
}

/**
 * Liga um <dialog> nativo ao estado do React. O navegador cuida do foco preso,
 * do Esc e de devolver o foco ao elemento que abriu.
 */
export function useDialog({ open, onClose, closeOnBackdrop = true }: UseDialogOptions) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const onClick = useCallback(
    (event: MouseEvent<HTMLDialogElement>) => {
      if (closeOnBackdrop && event.target === event.currentTarget) onClose();
    },
    [closeOnBackdrop, onClose],
  );

  return { ref, dialogProps: { ref, onClose, onClick } };
}
