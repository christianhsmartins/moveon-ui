import type { DataState } from '../components/Display';

/**
 * Traduz a resposta de uma busca no estado que os componentes de dados recebem em `state`.
 * `undefined` é a busca que ainda não voltou, `'forbidden'` é falta de permissão e `null` é falha.
 * Lista vazia vira `no-results` quando há busca ou filtro aplicado (`filtered`), e `no-data` quando não há.
 */
export function dataStateOf(response: unknown, options: { filtered?: boolean } = {}): DataState {
  if (response === undefined) return 'loading';
  if (response === 'forbidden') return 'no-access';
  if (response === null) return 'error';
  if (Array.isArray(response) && response.length === 0) return options.filtered ? 'no-results' : 'no-data';
  return 'ready';
}
