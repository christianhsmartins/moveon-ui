import { useEffect, useRef, useState } from 'react';

export interface UseCountUpOptions {
  /** Duração da contagem, em ms. Padrão: 600. */
  duration?: number;
  /** Desliga a animação e mostra o valor direto. */
  disabled?: boolean;
}

/**
 * Número que rola: conta do valor anterior até o novo. Com "reduzir movimento"
 * ligado no sistema, o valor aparece pronto.
 */
export function useCountUp(value: number, { duration = 600, disabled = false }: UseCountUpOptions = {}): number {
  const [shown, setShown] = useState(disabled ? value : 0);
  const from = useRef(disabled ? value : 0);

  useEffect(() => {
    const still = disabled || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !Number.isFinite(value)) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = from.current;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min((now - began) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = start + (value - start) * eased;
      from.current = current;
      setShown(t === 1 ? value : current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, disabled]);

  return shown;
}
