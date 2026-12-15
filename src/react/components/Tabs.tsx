import { createContext, useContext, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { useTabs, type UseTabsOptions } from '../hooks/useTabs';
import { cx } from '../utils/cx';

type TabsApi = ReturnType<typeof useTabs>;
const TabsContext = createContext<TabsApi | null>(null);

function useTabsContext() {
  const api = useContext(TabsContext);
  if (!api) throw new Error('Tab, TabList e TabPanel precisam ficar dentro de <Tabs>.');
  return api;
}

export interface TabsProps extends UseTabsOptions {
  children: ReactNode;
}

export function Tabs({ children, ...options }: TabsProps) {
  const api = useTabs(options);
  return <TabsContext.Provider value={api}>{children}</TabsContext.Provider>;
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'pill' | 'underline' | 'block';
  vertical?: boolean;
}

export function TabList({ variant = 'pill', vertical, className, ...rest }: TabListProps) {
  const { getListProps } = useTabsContext();
  return (
    <div
      className={cx('mo-tabs', variant !== 'pill' && `mo-tabs--${variant}`, vertical && 'mo-tabs--vertical', className)}
      {...getListProps()}
      {...rest}
    />
  );
}

export function Tab({ value, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const { getTabProps } = useTabsContext();
  return <button className={cx('mo-tabs__tab', className)} {...getTabProps(value)} {...rest} />;
}

export function TabPanel({ value, className, ...rest }: HTMLAttributes<HTMLDivElement> & { value: string }) {
  const { getPanelProps } = useTabsContext();
  return <div className={cx('mo-tabs__panel', className)} {...getPanelProps(value)} {...rest} />;
}
