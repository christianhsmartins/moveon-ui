// Modelo das páginas da documentação. Toda página é uma lista de seções;
// as de componente seguem sempre a mesma ordem, montada por componentPage().
import type { ReactNode } from 'react';
import { href } from '../lib/router';
import rulesJson from '../data/rules.json';
import { AnatomyTable, ClassesTable, Code, DataTable, Example, PropsTable, TokensTable, api, type ExampleProps, type IconName } from '../ui';

/** Regras de uso e de acessibilidade de cada componente, por slug da página. */
interface Rules {
  use: string[];
  avoid: string[];
  doDont: [string, string][];
  practices: string[];
  writing: string[];
  note: string;
  keyboard: [string, string][];
  aria: [string, string][];
  checklist: string[];
}
const RULES = rulesJson as unknown as Record<string, Rules>;

export interface SectionSpec {
  id: string;
  title: string;
  description?: ReactNode;
  content: ReactNode;
}

export interface Page {
  slug: string;
  title: string;
  description: string;
  icon: IconName;
  /** Texto curto no rodapé do cartão (ex.: a classe do componente). */
  meta: string;
  keywords?: string;
  sections: SectionSpec[];
}

export interface Category {
  slug: string;
  title: string;
  description: string;
  icon: IconName;
  /** Como contar as páginas: ["componente", "componentes"]. */
  unit: [string, string];
  pages: Page[];
  /** Seções extras da página da categoria, depois dos cartões. */
  sections?: SectionSpec[];
}

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export interface ExampleSpec extends Omit<ExampleProps, 'children'> {
  title: string;
  description?: ReactNode;
  preview: ReactNode;
}

export const example = ({ title, description, preview, ...rest }: ExampleSpec): SectionSpec => ({
  id: slugify(title),
  title,
  description,
  content: <Example {...rest}>{preview}</Example>,
});

/** Texto com trechos entre crases vira texto com código: "use `state`" mostra state como código. */
export const rich = (text: ReactNode): ReactNode =>
  typeof text === 'string' && text.includes('`') ? text.split(/`([^`]+)`/).map((part, index) => (index % 2 ? <Code key={index}>{part}</Code> : part)) : text;

export const tableSection = (title: string, description: ReactNode, head: string[], rows: ReactNode[][]): SectionSpec => ({
  id: slugify(title),
  title,
  description: rich(description),
  content: <DataTable label={title} head={head} rows={rows.map((row) => row.map(rich))} />,
});

export const section = (title: string, description: ReactNode, content: ReactNode): SectionSpec => ({ id: slugify(title), title, description: rich(description), content });

export interface ComponentSpec {
  slug: string;
  title: string;
  description: string;
  icon?: IconName;
  /** Blocos de CSS que a página documenta (ex.: mo-button). */
  blocks: string[];
  /** Componentes e hooks React correspondentes. */
  components?: string[];
  hooks?: string[];
  /** Para que serve cada parte, na tabela de anatomia. */
  parts?: Record<string, string>;
  /** O primeiro exemplo é a configuração padrão; os demais, uma variação por seção. */
  examples: ExampleSpec[];
  /** Linhas próprias da tabela de uso. As regras do componente entram depois delas. */
  usage?: [string, ReactNode][];
  /** Linhas próprias da tabela de acessibilidade. */
  a11y?: [string, ReactNode][];
  /** Slug das regras, quando é diferente do slug da página. `false` deixa a página sem regras. */
  rules?: string | false;
  /** [caminho, nome, quando usar] */
  related?: [string, string, string][];
}

export function componentPage(spec: ComponentSpec): Page {
  const [first, ...variations] = spec.examples;
  const hasParts = spec.blocks.length > 1 || spec.blocks.some((name) => (api.blocks[name]?.elements.length ?? 0) > 0);
  const hasTokens = spec.blocks.some((name) => (api.blocks[name]?.tokens.length ?? 0) > 0);
  const react = [...(spec.components ?? []), ...(spec.hooks ?? [])];
  const sections: SectionSpec[] = [];

  if (first) sections.push(example({ ...first, title: 'Exemplo', description: first.description ?? 'Configuração padrão e o código para copiar.' }));
  if (hasParts) {
    sections.push(section('Anatomia', 'Partes internas e a classe de cada uma.', <AnatomyTable blocks={spec.blocks} parts={spec.parts} />));
  }
  sections.push(...variations.map(example));
  if (react.length) {
    sections.push(
      section(
        'Propriedades',
        'Do componente React. Em HTML puro, o equivalente está na seção Classes.',
        <div className="docs-stack docs-stack--lg">
          {(spec.components ?? []).map((name) => (
            <PropsTable key={name} name={name} />
          ))}
          {(spec.hooks ?? []).map((name) => (
            <PropsTable key={name} name={name} hook />
          ))}
        </div>,
      ),
    );
  }
  sections.push(section('Classes', 'Classe base, modificadores (--), elementos (__) e os atributos que o CSS lê como estado.', <ClassesTable blocks={spec.blocks} />));
  if (hasTokens) {
    sections.push(section('Tokens', 'Tokens de componente que este CSS usa. O valor acompanha o tema e a largura da janela.', <TokensTable blocks={spec.blocks} />));
  }
  const rules = spec.rules === false ? undefined : RULES[spec.rules ?? spec.slug];
  const usage: [string, ReactNode][] = [...(spec.usage ?? []), ...(rules?.use ?? []).map((text): [string, ReactNode] => ['Quando usar', text]), ...(rules?.avoid ?? []).map((text): [string, ReactNode] => ['Quando evitar', text])];
  const a11y: [string, ReactNode][] = [...(spec.a11y ?? []), ...(rules?.note ? [['Resumo', rules.note] as [string, ReactNode]] : [])];
  if (usage.length) sections.push(tableSection('Uso', 'Quando usar e quando escolher outro componente.', ['Situação', 'Recomendação'], usage));
  if (rules?.doDont.length) sections.push(tableSection('Faça e não faça', 'O que funciona e o que atrapalha.', ['Faça', 'Não faça'], rules.doDont));
  if (rules?.practices.length) sections.push(tableSection('Boas práticas', 'Regras de uso que valem para todas as telas.', ['Regra'], rules.practices.map((text) => [text])));
  if (rules?.writing.length) sections.push(tableSection('Escrita', 'Como escrever os textos do componente.', ['Regra'], rules.writing.map((text) => [text])));
  if (a11y.length) sections.push(tableSection('Acessibilidade', 'Teclado, leitor de tela e contraste.', ['Tema', 'Regra'], a11y));
  if (rules?.keyboard.length) sections.push(tableSection('Teclado', 'O que cada tecla faz.', ['Tecla', 'Ação'], rules.keyboard));
  if (rules?.aria.length) sections.push(tableSection('Leitor de tela', 'Papéis e atributos que o componente precisa ter.', ['Caso', 'Como fica'], rules.aria));
  if (rules?.checklist.length) sections.push(tableSection('Checklist', 'Confira antes de publicar a tela.', ['Item'], rules.checklist.map((text) => [text])));
  if (spec.related?.length) {
    sections.push(
      tableSection(
        'Relacionados',
        'Componentes que resolvem casos vizinhos.',
        ['Componente', 'Quando usar'],
        spec.related.map(([path, title, when]) => [
          <a className="mo-link" href={href(path)}>
            {title}
          </a>,
          when,
        ]),
      ),
    );
  }

  return {
    slug: spec.slug,
    title: spec.title,
    description: spec.description,
    icon: spec.icon ?? 'code',
    meta: spec.blocks.map((b) => `.${b}`).join(', '),
    keywords: [...spec.blocks, ...react].join(' '),
    sections,
  };
}
