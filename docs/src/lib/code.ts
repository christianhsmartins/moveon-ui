// Gera o código mostrado nos exemplos a partir do próprio exemplo renderizado,
// para que o que se lê seja sempre o que está rodando na página.
import { Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

type AnyType = { displayName?: string; name?: string; render?: { displayName?: string; name?: string } };

function nameOf(type: unknown): string {
  if (typeof type === 'string') return type;
  const t = type as AnyType;
  return t.displayName ?? t.render?.displayName ?? t.render?.name ?? t.name ?? 'Componente';
}

function literal(value: unknown): string {
  if (typeof value === 'string') return `'${value}'`;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'function') return '() => {}';
  if (isValidElement(value)) return toJsx(value).trim();
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    return `{ ${entries.map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: ${literal(v)}`).join(', ')} }`;
  }
  return String(value);
}

function attributes(props: Record<string, unknown>): string[] {
  const out: string[] = [];
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || value === undefined || value === null) continue;
    if (value === false && !key.startsWith('aria-')) continue;
    if (typeof value === 'string') out.push(`${key}="${value}"`);
    else if (value === true) out.push(key);
    else out.push(`${key}={${literal(value)}}`);
  }
  return out;
}

// Contêineres que só arrumam o exemplo na página da documentação (classes docs-*) não fazem parte do código a copiar.
const onlyDocsClasses = (value: unknown) => typeof value === 'string' && value.trim() !== '' && value.trim().split(/\s+/).every((c) => c.startsWith('docs-'));

function childrenOf(node: ReactNode): ReactNode[] {
  if (node == null || typeof node === 'boolean') return [];
  if (Array.isArray(node)) return node.flatMap(childrenOf);
  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode; className?: unknown };
    if (node.type === Fragment || (typeof node.type === 'string' && onlyDocsClasses(props.className))) return childrenOf(props.children);
  }
  return [node];
}

/** Elemento React de volta para JSX legível. */
export function toJsx(node: ReactNode, depth = 0): string {
  const pad = '  '.repeat(depth);
  return childrenOf(node)
    .map((child) => {
      if (!isValidElement(child)) return pad + String(child).trim();
      const element = child as ReactElement<Record<string, unknown>>;
      const name = nameOf(element.type);
      const attrs = attributes(element.props);
      const children = childrenOf(element.props.children as ReactNode);
      let open = `${pad}<${name}${attrs.length ? ` ${attrs.join(' ')}` : ''}`;
      const wrapped = open.length > 96 && attrs.length > 1;
      if (wrapped) open = `${pad}<${name}\n${attrs.map((a) => `${pad}  ${a}`).join('\n')}\n${pad}`;
      if (!children.length) return `${open}${wrapped ? '' : ' '}/>`;
      if (children.every((c) => !isValidElement(c))) {
        const text = children.join('').trim();
        if (!wrapped && open.length + text.length < 96) return `${open}>${text}</${name}>`;
      }
      return `${open}>\n${children.map((c) => toJsx(c, depth + 1)).join('\n')}\n${pad}</${name}>`;
    })
    .join('\n');
}

const VOID = /^<(input|img|br|hr|meta|link|source|col)\b/;
const TAG = /^(<[a-zA-Z][\w-]*)([\s\S]*?)(\s*\/?>)$/;
const ATTRIBUTE = /([a-zA-Z_:][\w:.-]*)(="[^"]*")?/g;

/** O React escreve alguns atributos em camelCase (autoComplete); em HTML o nome vai em minúsculas. */
function lowerAttributes(tag: string): string {
  return tag.replace(TAG, (_, start: string, attrs: string, end: string) => start + attrs.replace(ATTRIBUTE, (_m, name: string, value = '') => name.toLowerCase() + value) + end);
}

const WIDTH = 100;

/** Tag longa: os atributos continuam na linha de baixo, recuados, para caber sem rolagem. */
function breakTag(tag: string, pad: string): string[] {
  const parts = TAG.exec(tag);
  const attrs = parts?.[2]?.match(ATTRIBUTE) ?? [];
  if (!parts || pad.length + tag.length <= WIDTH || attrs.length < 2) return [pad + tag];
  const lines = [pad + parts[1]!];
  for (const attr of attrs) {
    const last = lines.length - 1;
    if (lines[last]!.length + attr.length + 1 > WIDTH) lines.push(`${pad}  ${attr}`);
    else lines[last] += ` ${attr}`;
  }
  lines[lines.length - 1] += parts[3]!.trim();
  return lines;
}

/** HTML estático do exemplo, indentado e sem o ruído que não interessa copiar. */
export function toHtml(node: ReactNode): string {
  const ids = new Map<string, string>();
  const html = renderToStaticMarkup(node)
    .replace(/<svg[\s\S]*?<\/svg>/g, '<svg aria-hidden="true">…</svg>')
    .replace(/=""/g, '')
    .replace(/«\w+»|:r\w*:|_[rR]_\w+?_/g, (id) => ids.get(id) ?? (ids.set(id, `id-${ids.size + 1}`), ids.get(id)!));
  const tokens = (html.match(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g) ?? []).map((token) => (/^<[a-zA-Z]/.test(token) ? lowerAttributes(token).replace(/\s*\/>$/, ' />') : token));
  const lines: string[] = [];
  // Uma entrada por elemento aberto: true quando é um contêiner só da documentação, que fica fora do código.
  const open: boolean[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]!;
    const pad = () => '  '.repeat(Math.max(depth, 0));
    if (token.startsWith('</')) {
      if (open.pop()) continue;
      depth--;
      lines.push(pad() + token);
    } else if (token.startsWith('<') && !token.startsWith('<!--')) {
      const selfClosing = VOID.test(token) || token.endsWith('/>');
      const next = tokens[i + 1];
      const after = tokens[i + 2];
      if (!selfClosing && onlyDocsClasses(/\sclass="([^"]*)"/.exec(token)?.[1])) {
        open.push(true);
        continue;
      }
      const tag = breakTag(token, pad());
      const last = tag.length - 1;
      if (!selfClosing && next?.startsWith('</')) {
        tag[last] += next;
        i += 1;
      } else if (!selfClosing && next && !next.startsWith('<') && after?.startsWith('</') && tag[last]!.length + next.trim().length + after.length <= WIDTH + 10) {
        tag[last] += next.trim() + after;
        i += 2;
      } else if (!selfClosing) {
        open.push(false);
        depth++;
      }
      lines.push(...tag);
    } else if (token.trim()) lines.push(pad() + token.trim());
  }
  return lines.join('\n');
}
