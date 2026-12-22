// Peças da documentação: ícones, bloco de código, exemplo e as tabelas geradas do código.
import { useEffect, useState, type ReactNode } from 'react';
import apiJson from './generated/api.json';
import { toHtml, toJsx } from './lib/code';
import { href } from './lib/router';

// ------------------------------------------------------------------ ícones

const ICONS = {
  home: 'M3 9l7-6 7 6v8H3z',
  book: 'M4 4h9a3 3 0 013 3v9H7a3 3 0 01-3-3z',
  sun: 'M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4M13 10a3 3 0 11-6 0 3 3 0 016 0z',
  moon: 'M16 11.5A7 7 0 018.5 4 6.5 6.5 0 1016 11.5z',
  bolt: 'M11 2L4 11h5l-1 7 7-9h-5z',
  pencil: 'M13.5 3.5l3 3L7 16H4v-3z',
  sitemap: 'M8 3h4v4H8zM3 13h4v4H3zM13 13h4v4h-4zM10 7v3M5 13v-3h10v3',
  file: 'M5 2h7l4 4v12H5zM12 2v4h4',
  bell: 'M5 14V9a5 5 0 0110 0v5l1.5 2h-13zM8.5 17.5a1.5 1.5 0 003 0',
  spark: 'M10 2l1.8 4.7 4.7 1.8-4.7 1.8L10 15l-1.8-4.7L3.5 8.5l4.7-1.8zM16 14v3M14.5 15.5h3',
  roadmap: 'M3 5h6M3 10h10M3 15h14',
  search: 'M13.5 13.5L17 17M15 9A6 6 0 113 9a6 6 0 0112 0z',
  copy: 'M7 7V4h9v9h-3M4 7h9v9H4z',
  check: 'M4 10.5l4 4 8-9',
  'arrow-right': 'M4 10h12M11 5l5 5-5 5',
  'chevron-left': 'M12 4l-6 6 6 6',
  'chevron-right': 'M8 4l6 6-6 6',
  menu: 'M3 5h14M3 10h14M3 15h14',
  plus: 'M10 4v12M4 10h12',
  inbox: 'M3 11l2-7h10l2 7v5H3zM3 11h4l1 2h4l1-2h4',
  arrow: 'M6 14l8-8M7 6h7v7',
  chat: 'M4 5h12v8H9l-4 3v-3H4z',
  palette: 'M10 2a8 8 0 100 16c1 0 1.5-.7 1.5-1.5 0-1.5 1-2 2-2H15a3 3 0 003-3c0-5-3.6-9.5-8-9.5zM6 9h.01M9 6h.01M13 6.5h.01',
  type: 'M4 5V3h12v2M10 3v14M7 17h6',
  ruler: 'M3 13L13 3l4 4L7 17zM8 8l1.5 1.5M10.5 5.5L12 7M5.5 10.5L7 12',
  radius: 'M3 17V9a6 6 0 016-6h8',
  layers: 'M10 2l8 4-8 4-8-4zM2 10l8 4 8-4M2 14l8 4 8-4',
  motion: 'M3 10h8M3 6h5M3 14h5M13 5l5 5-5 5',
  layout: 'M3 3h14v14H3zM3 8h14M8 8v9',
  code: 'M7 6l-4 4 4 4M13 6l4 4-4 4',
  user: 'M10 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3.5 17a6.5 6.5 0 0113 0',
  download: 'M10 3v10M6 9l4 4 4-4M4 16h12',
} as const;

export type IconName = keyof typeof ICONS;

/** Ícone de exemplo da documentação. No app, use o ícone da sua biblioteca no lugar. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

// ------------------------------------------------------------------ código

export interface CodeSample {
  label: string;
  code: string;
}

export function CodeBlock({ samples }: { samples: CodeSample[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const sample = samples[active] ?? samples[0]!;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    void navigator.clipboard?.writeText(sample.code).then(() => setCopied(true));
  };

  return (
    <div className="docs-code">
      <div className="docs-code__bar">
        {samples.length > 1 ? (
          <div className="mo-segmented" role="group" aria-label="Formato do código">
            {samples.map((s, index) => (
              <button key={s.label} type="button" className="mo-segmented__item" aria-pressed={index === active} onClick={() => setActive(index)}>
                {s.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="docs-code__label">{sample.label}</span>
        )}
        <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Copiar código ${sample.label}`} onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} />
        </button>
        <span className="mo-sr-only" role="status">
          {copied ? 'Código copiado' : ''}
        </span>
      </div>
      <pre className="docs-code__pre" tabIndex={0}>
        <code>{sample.code}</code>
      </pre>
    </div>
  );
}

// ------------------------------------------------------------------ exemplo

export interface ExampleProps {
  /** Como os itens do exemplo se distribuem. */
  layout?: 'row' | 'stack' | 'grid' | 'block';
  /** Código React escrito à mão, para exemplos com estado. Sem ele, o JSX é gerado do próprio exemplo. */
  code?: string;
  /** Altura mínima da área de exemplo, para o que abre por cima (menu, dica). */
  minHeight?: string;
  children: ReactNode;
}

/** Exemplo ao vivo com o código que o produz, em HTML (classes) e em React. */
export function Example({ layout = 'row', code, minHeight, children }: ExampleProps) {
  return (
    <>
      <div className={`docs-stage docs-stage--${layout}`} style={minHeight ? { minHeight } : undefined}>
        {children}
      </div>
      <CodeBlock
        samples={[
          { label: 'HTML', code: toHtml(children) },
          { label: 'React', code: code?.trim() ?? toJsx(children) },
        ]}
      />
    </>
  );
}

// ------------------------------------------------------------------ tabelas

export function DataTable({ label, head, rows }: { label: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mo-table-container">
      <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label={label}>
        <table className={`mo-table mo-table--compact docs-table${head.length > 2 ? ' docs-table--wide' : ''}`}>
          <thead>
            <tr>
              {head.map((cell) => (
                <th scope="col" key={cell}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) => (
                  <td key={column}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Código no meio do texto. `wrap` deixa quebrar nos espaços (tipos longos). */
const C = ({ children, wrap }: { children: ReactNode; wrap?: boolean }) => (
  <code className={`docs-inline-code${wrap ? ' docs-inline-code--wrap' : ''}`}>{children}</code>
);
export { C as Code };

/** Texto vindo dos comentários do código: o que está entre crases vira código. */
const rich = (text: string): ReactNode => text.split('`').map((part, index) => (index % 2 ? <C key={index}>{part}</C> : part));

const codeList = (items: string[]) =>
  items.length
    ? items.map((item, index) => (
        <span key={item}>
          {index > 0 && ', '}
          <C>{item}</C>
        </span>
      ))
    : '—';

interface BlockApi {
  file: string;
  modifiers: string[];
  elements: string[];
  states: string[];
  tokens: string[];
  theme: string[];
}
interface PropApi {
  name: string;
  type: string;
  optional: boolean;
  doc: string;
  default: string;
}
interface ComponentApi {
  doc: string;
  natives: string[];
  props: PropApi[];
}

export const api = apiJson as unknown as {
  blocks: Record<string, BlockApi>;
  components: Record<string, ComponentApi>;
  hooks: Record<string, ComponentApi>;
};

const blockOf = (name: string): BlockApi => api.blocks[name] ?? { file: '', modifiers: [], elements: [], states: [], tokens: [], theme: [] };

/** Propriedades de um componente React, lidas do .tsx. */
export function PropsTable({ name, hook }: { name: string; hook?: boolean }) {
  const component = (hook ? api.hooks : api.components)[name];
  if (!component) return null;
  return (
    <div className="docs-stack">
      <p className="docs-note">
        <C>{hook ? `${name}()` : `<${name}>`}</C>
        {component.doc && <> {rich(component.doc)}</>}
        {component.natives.length > 0 && ` Aceita também os atributos nativos de <${component.natives.join('>, <')}>, como className.`}
      </p>
      {component.props.length > 0 && (
        <DataTable
          label={`Propriedades de ${name}`}
          head={[hook ? 'Opção' : 'Propriedade', 'Tipo', 'Padrão', 'Descrição']}
          rows={component.props.map((prop) => [
            <>
              <C>{prop.name}</C>
              {!prop.optional && <span className="docs-required"> obrigatória</span>}
            </>,
            <C wrap>{prop.type}</C>,
            prop.default ? <C>{prop.default}</C> : '—',
            prop.doc ? rich(prop.doc) : '—',
          ])}
        />
      )}
    </div>
  );
}

/** Partes internas do componente: a classe raiz e cada elemento. */
export function AnatomyTable({ blocks, parts = {} }: { blocks: string[]; parts?: Record<string, string> }) {
  const rows: ReactNode[][] = [];
  for (const name of blocks) {
    rows.push([name === blocks[0] ? 'Raiz' : name.replace(/^mo-/, ''), <C>.{name}</C>, parts[name] ?? 'O próprio componente.']);
    for (const element of blockOf(name).elements) {
      const part = element.split('__')[1] ?? element;
      rows.push([part, <C>.{element}</C>, parts[part] ?? '—']);
    }
  }
  return <DataTable label="Anatomia" head={['Parte', 'No código', 'Para que serve']} rows={rows} />;
}

/** Classes, modificadores, elementos e estados, lidos do CSS compilado. */
export function ClassesTable({ blocks }: { blocks: string[] }) {
  const rows: ReactNode[][] = [];
  for (const name of blocks) {
    const block = blockOf(name);
    rows.push([<C>.{name}</C>, 'base', 'Obrigatória. Os modificadores entram ao lado dela.']);
    if (block.modifiers.length) rows.push([<C>.{name}--*</C>, 'modificador', codeList([...new Set(block.modifiers.map((m) => (m.startsWith(name) ? m.slice(name.length) : `--${m.split('--')[1]}`)))])]);
    if (block.elements.length) rows.push([<C>.{name}__*</C>, 'elemento', codeList(block.elements.map((e) => `__${e.split('__')[1]}`))]);
    if (block.states.length) rows.push([<C>.{name}</C>, 'estado (atributo HTML)', codeList(block.states)]);
  }
  return <DataTable label="Classes" head={['Classe', 'Tipo', 'Valores']} rows={rows} />;
}

/** Valor atual de custom properties, relido quando o tema ou a largura da janela mudam. */
export function useCssValues(names: string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  const key = names.join(' ');
  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement);
      setValues(Object.fromEntries(key.split(' ').map((name) => [name, style.getPropertyValue(name).trim()])));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', read);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', read);
    };
  }, [key]);
  return values;
}

/** Tokens de componente que o CSS do bloco usa, com o valor em vigor agora. */
export function TokensTable({ blocks }: { blocks: string[] }) {
  const names = [...new Set(blocks.flatMap((name) => blockOf(name).tokens))];
  const theme = [...new Set(blocks.flatMap((name) => blockOf(name).theme))];
  const values = useCssValues(names);
  return (
    <div className="docs-stack">
      {names.length > 0 && <DataTable label="Tokens" head={['Token', 'Valor agora']} rows={names.map((name) => [<C>{name}</C>, values[name] || '—'])} />}
      {theme.length > 0 && (
        <p className="docs-note">
          Também usa tokens de tema e primitivos: {codeList(theme.slice(0, 12))}
          {theme.length > 12 && ` e mais ${theme.length - 12}.`}
        </p>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ cartões de navegação

export function CardLink({ to, icon, title, description, meta }: { to: string; icon: IconName; title: string; description: string; meta: string }) {
  return (
    <a className="mo-card mo-card--subtle mo-card--interactive docs-card" href={href(to)}>
      <span className="docs-card__icon">
        <Icon name={icon} />
      </span>
      <span className="docs-card__body">
        <span className="mo-card__title">{title}</span>
        <span className="mo-card__description">{description}</span>
      </span>
      <span className="docs-card__footer">
        <span>{meta}</span>
        <span className="docs-card__go">
          <Icon name="arrow-right" />
        </span>
      </span>
    </a>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="docs-cards">{children}</div>;
}
