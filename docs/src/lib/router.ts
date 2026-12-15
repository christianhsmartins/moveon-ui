import { useEffect, useState } from 'react';

export interface Route {
  /** Caminho da página, sem barra inicial: "", "acoes" ou "acoes/button". */
  path: string;
  /** Seção dentro da página (âncora). */
  section?: string;
}

/** Link para uma página da documentação. As rotas ficam no hash para funcionar em qualquer servidor estático. */
export const href = (path: string, section?: string) => `#/${path}${section ? `?secao=${section}` : ''}`;

function read(): Route {
  const [rawPath = '', query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const path = decodeURIComponent(rawPath).replace(/\/+$/, '');
  const section = new URLSearchParams(query).get('secao') ?? undefined;
  return { path, section };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
