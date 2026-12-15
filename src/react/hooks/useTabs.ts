import { useCallback, useId, type HTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { useControllable } from './useControllable';
import { useRovingFocus } from './useRovingFocus';

export interface UseTabsOptions {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Comportamento de abas (padrão WAI-ARIA Tabs) sem nenhum visual.
 * Espalhe as props devolvidas em qualquer marcação que use as classes .mo-tabs.
 */
export function useTabs({ value, defaultValue = '', onValueChange, orientation = 'horizontal' }: UseTabsOptions = {}) {
  const baseId = useId();
  const [selected, setSelected] = useControllable(value, defaultValue, onValueChange);

  const onKeyDown = useRovingFocus({
    itemSelector: '[role="tab"]',
    orientation,
    onFocusItem: (el) => {
      const next = el.dataset.value;
      if (next !== undefined) setSelected(next);
    },
  });

  const getListProps = useCallback(
    (): HTMLAttributes<HTMLElement> => ({ role: 'tablist', 'aria-orientation': orientation, onKeyDown }),
    [orientation, onKeyDown],
  );

  const getTabProps = useCallback(
    (tabValue: string): ButtonHTMLAttributes<HTMLButtonElement> & { 'data-value': string } => ({
      type: 'button',
      role: 'tab',
      id: `${baseId}-tab-${tabValue}`,
      'aria-selected': selected === tabValue,
      'aria-controls': `${baseId}-panel-${tabValue}`,
      tabIndex: selected === tabValue ? 0 : -1,
      'data-value': tabValue,
      onClick: () => setSelected(tabValue),
    }),
    [baseId, selected, setSelected],
  );

  const getPanelProps = useCallback(
    (tabValue: string): HTMLAttributes<HTMLElement> => ({
      role: 'tabpanel',
      id: `${baseId}-panel-${tabValue}`,
      'aria-labelledby': `${baseId}-tab-${tabValue}`,
      hidden: selected !== tabValue,
      tabIndex: 0,
    }),
    [baseId, selected],
  );

  return { value: selected, setValue: setSelected, getListProps, getTabProps, getPanelProps };
}
