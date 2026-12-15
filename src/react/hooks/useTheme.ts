import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'auto';

/**
 * Aplica o tema no atributo data-theme de um elemento (por padrão, <html>).
 * Não grava nada no navegador: quem decide se e onde persistir é o app.
 */
export function useTheme(initial: Theme = 'light', target?: HTMLElement | null) {
  const [theme, setTheme] = useState<Theme>(initial);

  useEffect(() => {
    const element = target ?? document.documentElement;
    element.setAttribute('data-theme', theme);
  }, [theme, target]);

  const toggle = useCallback(() => setTheme((value) => (value === 'dark' ? 'light' : 'dark')), []);
  return { theme, setTheme, toggle };
}
