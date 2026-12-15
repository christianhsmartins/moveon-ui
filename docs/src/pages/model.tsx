// Modelo das páginas da documentação. Toda página é uma lista de seções;
// as de componente seguem sempre a mesma ordem, montada por componentPage().
import type { ReactNode } from 'react';
import { href } from '../lib/router';
import { AnatomyTable, ClassesTable, DataTable, Example, PropsTable, TokensTable, api, type ExampleProps, type IconName } from '../ui';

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

export const tableSection = (title: string, description: ReactNode, head: string[], rows: ReactNode[][]): SectionSpec => ({
  id: slugify(title),
  title,
  description,
  content: <DataTable label={title} head={head} rows={rows} />,
});

export const section = (title: string, description: ReactNode, content: ReactNode): SectionSpec => ({ id: slugify(title), title, description, content });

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
  usage: [string, ReactNode][];
  a11y: [string, ReactNode][];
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
  sections.push(tableSection('Uso', 'Quando usar e quando escolher outro componente.', ['Situação', 'Recomendação'], spec.usage));
  sections.push(tableSection('Acessibilidade', 'Teclado, leitor de tela e contraste.', ['Tema', 'Regra'], spec.a11y));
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
