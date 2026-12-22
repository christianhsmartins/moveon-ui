import { createElement, useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { CodeBlock } from './Display';
import { Alert } from './Feedback';
import { Icon } from './Icon';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

/* ------------------------------------------------------------------ Editor de código */

interface DiffRow {
  kind: 'same' | 'removed' | 'added' | 'changed';
  left?: { line: number; text: string };
  right?: { line: number; text: string };
}

/** Compara dois textos linha a linha (maior subsequência comum) e devolve as linhas lado a lado. */
export function diffLines(original: string, value: string): DiffRow[] {
  const a = original.split('\n');
  const b = value.split('\n');
  const width = b.length + 1;
  const table = new Uint32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * width + j] = a[i] === b[j] ? (table[(i + 1) * width + j + 1] ?? 0) + 1 : Math.max(table[(i + 1) * width + j] ?? 0, table[i * width + j + 1] ?? 0);
    }
  }
  const rows: DiffRow[] = [];
  const removed: { line: number; text: string }[] = [];
  const added: { line: number; text: string }[] = [];
  // Um trecho trocado vira linhas pareadas: a antiga de um lado, a nova do outro.
  const flush = () => {
    const count = Math.max(removed.length, added.length);
    for (let index = 0; index < count; index++) {
      const left = removed[index];
      const right = added[index];
      rows.push({ kind: left && right ? 'changed' : left ? 'removed' : 'added', left, right });
    }
    removed.length = 0;
    added.length = 0;
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      flush();
      rows.push({ kind: 'same', left: { line: i + 1, text: a[i] ?? '' }, right: { line: j + 1, text: b[j] ?? '' } });
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && (table[(i + 1) * width + j] ?? 0) >= (table[i * width + j + 1] ?? 0))) {
      removed.push({ line: i + 1, text: a[i] ?? '' });
      i++;
    } else {
      added.push({ line: j + 1, text: b[j] ?? '' });
      j++;
    }
  }
  flush();
  return rows;
}

export interface CodeEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Texto do editor (controlado). */
  value?: string;
  /** Texto inicial (não controlado). */
  defaultValue?: string;
  /** Chamada com o texto a cada edição. */
  onValueChange?: (value: string) => void;
  /** Versão anterior, comparada no modo `diff`. */
  original?: string;
  /** `edit` edita; `diff` mostra `original` e o texto atual lado a lado. */
  mode?: 'edit' | 'diff';
  /** Linguagem mostrada no cabeçalho. */
  language?: string;
  /** Nome do editor para o leitor de tela. */
  label?: string;
  /** Só leitura: permite selecionar e copiar, não editar. */
  readOnly?: boolean;
  /** Mensagem de erro no rodapé. Marca o editor como inválido. */
  error?: string | null;
  /** Mostra o cabeçalho com linguagem e ações. */
  showHeader?: boolean;
  /** Mostra o rodapé com posição do cursor e total de linhas (no `diff`, o resumo das mudanças). */
  showFooter?: boolean;
  /** Mostra o botão de copiar. */
  showCopy?: boolean;
  /** Espaços inseridos pelo Tab. */
  indent?: number;
  /** Linhas visíveis antes de rolar. */
  rows?: number;
}

/** Editor de código leve, sem dependência: números de linha, Tab que indenta, posição do cursor e comparação de duas versões. Para sair com o teclado, Esc e depois Tab. */
export function CodeEditor({ value, defaultValue = '', onValueChange, original = '', mode = 'edit', language = '', label = 'Editor de código', readOnly, error, showHeader = true, showFooter = true, showCopy = true, indent = 2, rows = 10, className, ...rest }: CodeEditorProps) {
  const id = useId();
  const [text, setText] = useControllable<string>(value, defaultValue, onValueChange);
  const area = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const selection = useRef<[number, number] | null>(null);
  const [position, setPosition] = useState({ line: 1, column: 1 });
  const { copied, copy } = useClipboard();
  const lines = text.split('\n').length;
  const diff = useMemo(() => (mode === 'diff' ? diffLines(original, text) : []), [mode, original, text]);
  const addedCount = diff.filter((row) => row.kind === 'added' || row.kind === 'changed').length;
  const removedCount = diff.filter((row) => row.kind === 'removed' || row.kind === 'changed').length;

  // Depois de indentar, a seleção volta para onde a pessoa estava.
  useEffect(() => {
    if (!selection.current || !area.current) return;
    area.current.setSelectionRange(selection.current[0], selection.current[1]);
    selection.current = null;
  }, [text]);

  const track = () => {
    const element = area.current;
    if (!element) return;
    const before = element.value.slice(0, element.selectionStart);
    setPosition({ line: before.split('\n').length, column: before.length - before.lastIndexOf('\n') });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      leaving.current = true;
      return;
    }
    if (event.key !== 'Tab' || leaving.current || readOnly) {
      if (event.key !== 'Shift') leaving.current = false;
      return;
    }
    event.preventDefault();
    const element = event.currentTarget;
    const { selectionStart: start, selectionEnd: end } = element;
    const pad = ' '.repeat(indent);
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    if (start === end && !event.shiftKey) {
      selection.current = [start + indent, start + indent];
      setText(text.slice(0, start) + pad + text.slice(end));
      return;
    }
    const block = text.slice(lineStart, end).split('\n');
    const changed = block.map((line) => (event.shiftKey ? line.replace(new RegExp(`^ {1,${indent}}`), '') : pad + line));
    const first = (changed[0]?.length ?? 0) - (block[0]?.length ?? 0);
    const next = changed.join('\n');
    selection.current = [Math.max(lineStart, start + first), lineStart + next.length];
    setText(text.slice(0, lineStart) + next + text.slice(end));
  };

  return (
    <div className={cx('mo-code-editor', mode === 'diff' && 'mo-code-editor--diff', error && 'mo-code-editor--invalid', className)} {...rest}>
      {showHeader && (
        <div className="mo-code-editor__header">
          <span className="mo-code-editor__language">{language || (mode === 'diff' ? 'Comparação' : 'Texto')}</span>
          {showCopy && (
            <button type="button" className="mo-button mo-button--ghost mo-button--sm" aria-label="Copiar código" onClick={() => copy(text)}>
              <Icon name={copied ? 'check' : 'copy'} />
              <span aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          )}
        </div>
      )}
      {mode === 'diff' ? (
        <div className="mo-code-editor__scroll" tabIndex={0} role="group" aria-label={label}>
          <table className="mo-code-editor__diff">
            <caption className="mo-sr-only">{label}: versão anterior e versão atual</caption>
            <colgroup>
              <col className="mo-code-editor__col-number" />
              <col />
              <col className="mo-code-editor__col-number" />
              <col />
            </colgroup>
            <thead className="mo-sr-only">
              <tr>
                <th scope="col">Linha anterior</th>
                <th scope="col">Versão anterior</th>
                <th scope="col">Linha atual</th>
                <th scope="col">Versão atual</th>
              </tr>
            </thead>
            <tbody>
              {diff.map((row, index) => (
                <tr key={index} className={`mo-code-editor__row mo-code-editor__row--${row.kind}`}>
                  <td className="mo-code-editor__number">{row.left?.line}</td>
                  <td className={cx('mo-code-editor__cell', row.left && row.kind !== 'same' && 'mo-code-editor__cell--removed')}>
                    {row.left && row.kind !== 'same' && <span className="mo-code-editor__sign">−<span className="mo-sr-only"> removida: </span></span>}
                    {row.left?.text}
                  </td>
                  <td className="mo-code-editor__number">{row.right?.line}</td>
                  <td className={cx('mo-code-editor__cell', row.right && row.kind !== 'same' && 'mo-code-editor__cell--added')}>
                    {row.right && row.kind !== 'same' && <span className="mo-code-editor__sign">+<span className="mo-sr-only"> incluída: </span></span>}
                    {row.right?.text}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mo-code-editor__body" style={{ ['--mo-code-editor-rows' as string]: rows }}>
          <div ref={gutter} className="mo-code-editor__gutter" aria-hidden="true">
            {Array.from({ length: lines }, (_, index) => (
              <span key={index} className={index + 1 === position.line ? 'mo-code-editor__line--current' : undefined}>
                {index + 1}
              </span>
            ))}
          </div>
          <textarea
            ref={area}
            className="mo-code-editor__input"
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            readOnly={readOnly}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            onKeyUp={track}
            onClick={track}
            onSelect={track}
            onBlur={() => (leaving.current = false)}
            onScroll={(event) => {
              if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop;
            }}
          />
        </div>
      )}
      {(showFooter || error) && (
        <div className="mo-code-editor__footer">
          {error ? (
            <span className="mo-code-editor__error" id={`${id}-error`} role="alert">
              <Icon name="error" />
              {error}
            </span>
          ) : (
            <span />
          )}
          {showFooter &&
            (mode === 'diff' ? (
              <span>
                {addedCount} {addedCount === 1 ? 'linha incluída' : 'linhas incluídas'}, {removedCount} {removedCount === 1 ? 'removida' : 'removidas'}
              </span>
            ) : (
              <span>
                Lin {position.line}, Col {position.column} · {lines} {lines === 1 ? 'linha' : 'linhas'}
              </span>
            ))}
        </div>
      )}
      {mode === 'edit' && (
        <span className="mo-sr-only" id={`${id}-hint`}>
          Tab indenta. Para sair do editor, pressione Esc e depois Tab.
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Markdown */

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'quote'; tone: string; blocks: Block[] }
  | { type: 'list'; ordered: boolean; start: number; items: { task: boolean | null; blocks: Block[] }[] }
  | { type: 'table'; head: string[]; align: ('left' | 'center' | 'right' | undefined)[]; rows: string[][] }
  | { type: 'rule' };

const ALERTS: Record<string, { tone: 'info' | 'success' | 'warning' | 'danger'; title: string }> = {
  NOTE: { tone: 'info', title: 'Nota' },
  TIP: { tone: 'success', title: 'Dica' },
  IMPORTANT: { tone: 'info', title: 'Importante' },
  WARNING: { tone: 'warning', title: 'Atenção' },
  CAUTION: { tone: 'danger', title: 'Cuidado' },
};

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, '|'));
const isDivider = (line: string) => /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(line) && line.includes('-') && line.includes('|');
const LIST = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;

/** Lê um subconjunto do Markdown (GFM) e devolve os blocos. Nada do texto vira HTML: o que não é reconhecido sai como texto. */
export function parseMarkdown(source: string): { meta: [string, string][]; blocks: Block[] } {
  let text = source.replace(/\r\n?/g, '\n');
  const meta: [string, string][] = [];
  const front = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (front) {
    for (const line of (front[1] ?? '').split('\n')) {
      const pair = /^([\w-]+):\s*(.*)$/.exec(line);
      if (pair) meta.push([pair[1] ?? '', (pair[2] ?? '').replace(/^["']|["']$/g, '')]);
    }
    text = text.slice(front[0].length);
  }
  return { meta, blocks: parseBlocks(text.split('\n')) };
}

function parseBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  const line = (index: number) => lines[index] ?? '';
  while (i < lines.length) {
    const current = line(i);
    if (!current.trim()) {
      i++;
      continue;
    }
    const fence = /^\s*(```+|~~~+)\s*([\w+-]*)/.exec(current);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !line(i).trim().startsWith(fence[1] ?? '```')) body.push(line(i++));
      i++;
      blocks.push({ type: 'code', language: fence[2] ?? '', code: body.join('\n') });
      continue;
    }
    const title = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(current);
    if (title) {
      blocks.push({ type: 'heading', level: (title[1] ?? '#').length, text: title[2] ?? '' });
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(current)) {
      blocks.push({ type: 'rule' });
      i++;
      continue;
    }
    if (/^\s*>/.test(current)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(line(i))) body.push(line(i++).replace(/^\s*>\s?/, ''));
      const alert = /^\[!(\w+)\]\s*$/.exec(body[0] ?? '');
      const tone = alert && ALERTS[(alert[1] ?? '').toUpperCase()] ? (alert[1] ?? '').toUpperCase() : '';
      blocks.push({ type: 'quote', tone, blocks: parseBlocks(tone ? body.slice(1) : body) });
      continue;
    }
    if (current.includes('|') && isDivider(line(i + 1))) {
      const head = cells(current);
      const align = cells(line(i + 1)).map((cell) => (cell.startsWith(':') && cell.endsWith(':') ? 'center' : cell.endsWith(':') ? 'right' : cell.startsWith(':') ? 'left' : undefined));
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && line(i).includes('|') && line(i).trim()) rows.push(cells(line(i++)));
      blocks.push({ type: 'table', head, align, rows });
      continue;
    }
    const bullet = LIST.exec(current);
    if (bullet) {
      const base = (bullet[1] ?? '').length;
      const ordered = /\d/.test(bullet[2] ?? '');
      const items: { task: boolean | null; blocks: Block[] }[] = [];
      while (i < lines.length) {
        const match = LIST.exec(line(i));
        if (!match || (match[1] ?? '').length !== base || /\d/.test(match[2] ?? '') !== ordered) break;
        const body = [match[3] ?? ''];
        i++;
        // O que vem mais recuado (ou em branco seguido de recuo) pertence ao item.
        while (i < lines.length) {
          const next = line(i);
          const depth = next.length - next.trimStart().length;
          if (!next.trim()) {
            const after = line(i + 1);
            if (after.trim() && after.length - after.trimStart().length > base) {
              body.push('');
              i++;
              continue;
            }
            break;
          }
          if (depth <= base) break;
          body.push(next.slice(Math.min(depth, base + 2)));
          i++;
        }
        const task = /^\[([ xX])\]\s+/.exec(body[0] ?? '');
        if (task) body[0] = (body[0] ?? '').slice(task[0].length);
        items.push({ task: task ? task[1] !== ' ' : null, blocks: parseBlocks(body) });
      }
      blocks.push({ type: 'list', ordered, start: ordered ? Number.parseInt(bullet[2] ?? '1', 10) : 1, items });
      continue;
    }
    const body: string[] = [];
    while (i < lines.length && line(i).trim() && !/^\s*(```|~~~|#{1,6}\s|>)/.test(line(i)) && !LIST.test(line(i)) && !(line(i).includes('|') && isDivider(line(i + 1)))) body.push(line(i++).trim());
    if (body.length) blocks.push({ type: 'paragraph', text: body.join('\n') });
    else i++;
  }
  return blocks;
}

// Só endereços que não executam nada: http(s), e-mail, telefone, âncora e caminho relativo.
const safeUrl = (url: string) => (/^(https?:|mailto:|tel:|#|\/|\.{1,2}\/)/i.test(url) || !/^[a-z][a-z0-9+.-]*:/i.test(url) ? url : undefined);
const INLINE = /(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\*\*([\s\S]+?)\*\*|__([\s\S]+?)__|~~([\s\S]+?)~~|\*([^*\s][\s\S]*?)\*|\b_([^_\s][\s\S]*?)_\b|<(https?:\/\/[^>\s]+)>| {2,}\n|\\\n/g;

function inline(text: string, key = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let from = 0;
  let n = 0;
  for (const match of text.matchAll(INLINE)) {
    const at = match.index ?? 0;
    if (at > from) out.push(text.slice(from, at));
    const k = `${key}-${n++}`;
    if (match[1]) out.push(<code key={k}>{match[2]}</code>);
    else if (match[4] !== undefined && match[0].startsWith('!')) {
      const src = safeUrl(match[4]);
      out.push(src ? <img key={k} src={src} alt={match[3] ?? ''} loading="lazy" /> : (match[3] ?? ''));
    } else if (match[6] !== undefined) {
      const href = safeUrl(match[6]);
      const label = inline(match[5] ?? '', k);
      out.push(
        href ? (
          <a key={k} href={href} {...(/^https?:/i.test(href) ? { rel: 'noreferrer' } : {})}>
            {label}
          </a>
        ) : (
          <span key={k}>{label}</span>
        ),
      );
    } else if (match[7] !== undefined || match[8] !== undefined) out.push(<strong key={k}>{inline(match[7] ?? match[8] ?? '', k)}</strong>);
    else if (match[9] !== undefined) out.push(<del key={k}>{inline(match[9], k)}</del>);
    else if (match[10] !== undefined || match[11] !== undefined) out.push(<em key={k}>{inline(match[10] ?? match[11] ?? '', k)}</em>);
    else if (match[12] !== undefined) out.push(<a key={k} href={match[12]} rel="noreferrer">{match[12]}</a>);
    else out.push(<br key={k} />);
    from = at + match[0].length;
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

const plain = (text: string) => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_~]/g, '');
const slug = (text: string) =>
  plain(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export interface MarkdownProps extends HTMLAttributes<HTMLDivElement> {
  /** Texto do Markdown. */
  source?: string | null;
  /** Endereço do .md: o componente baixa quando `source` não vem. */
  src?: string | null;
  /** Nome do arquivo. Com ele, o texto ganha a moldura de arquivo, com as abas Visualizar e Código. */
  file?: string;
  /** Endereço do "Baixar" (padrão: `src`). */
  download?: string | null;
  /** Nível do `#` do Markdown na página: 2 quando o texto fica abaixo do h1 da tela. */
  headingStart?: number;
  /** Prefixo dos ids dos títulos, para não colidir com os ids da página. */
  idPrefix?: string;
}

/** Lê um Markdown e mostra o texto pronto para ler: títulos com âncora, tabelas, código com copiar, avisos, listas de tarefa e o front matter em tabela. Nenhum HTML do texto é executado. */
export function Markdown({ source, src, file, download, headingStart = 1, idPrefix = 'md-', className, ...rest }: MarkdownProps) {
  const [fetched, setFetched] = useState<{ text: string; failed: boolean; loading: boolean }>({ text: '', failed: false, loading: false });
  const { copied, copy } = useClipboard();
  useEffect(() => {
    if (source != null || !src) return;
    const control = new AbortController();
    setFetched({ text: '', failed: false, loading: true });
    fetch(src, { signal: control.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
      .then((text) => setFetched({ text, failed: false, loading: false }))
      .catch((reason: unknown) => {
        if (!control.signal.aborted) setFetched({ text: '', failed: true, loading: false });
        return reason;
      });
    return () => control.abort();
  }, [source, src]);

  const text = source ?? fetched.text;
  const parsed = useMemo(() => parseMarkdown(text), [text]);
  const used = new Map<string, number>();
  const render = (blocks: Block[], key: string): ReactNode[] =>
    blocks.map((block, index) => {
      const k = `${key}-${index}`;
      switch (block.type) {
        case 'heading': {
          const base = slug(block.text) || 'secao';
          const count = used.get(base) ?? 0;
          used.set(base, count + 1);
          const anchor = `${idPrefix}${base}${count ? `-${count}` : ''}`;
          return createElement(
            `h${Math.min(block.level + headingStart - 1, 6)}`,
            { key: k, id: anchor, className: 'mo-markdown__heading' },
            inline(block.text, k),
            <a key="anchor" className="mo-markdown__anchor" href={`#${anchor}`} aria-label={`Link para ${plain(block.text)}`}>
              <Icon name="link" />
            </a>,
          );
        }
        case 'paragraph':
          return <p key={k}>{inline(block.text, k)}</p>;
        case 'code':
          return <CodeBlock key={k} code={block.code} language={block.language} />;
        case 'rule':
          return <hr key={k} />;
        case 'quote': {
          const alert = ALERTS[block.tone];
          return alert ? (
            <Alert key={k} tone={alert.tone} title={alert.title} role="note">
              {render(block.blocks, k)}
            </Alert>
          ) : (
            <blockquote key={k}>{render(block.blocks, k)}</blockquote>
          );
        }
        case 'list': {
          const tasks = block.items.some((item) => item.task !== null);
          const children = block.items.map((item, at) => {
            const [first, ...others] = item.blocks;
            // Item de uma linha só não ganha parágrafo.
            const lead = first?.type === 'paragraph' ? inline(first.text, `${k}-${at}`) : first ? render([first], `${k}-${at}-f`) : null;
            return (
              <li key={at} className={item.task !== null ? 'mo-markdown__task' : undefined}>
                {item.task !== null ? (
                  <label>
                    <input type="checkbox" className="mo-checkbox__input" checked={item.task} disabled readOnly />
                    <span>{lead}</span>
                  </label>
                ) : (
                  lead
                )}
                {render(others, `${k}-${at}`)}
              </li>
            );
          });
          return block.ordered ? (
            <ol key={k} start={block.start !== 1 ? block.start : undefined}>
              {children}
            </ol>
          ) : (
            <ul key={k} className={tasks ? 'mo-markdown__tasks' : undefined}>
              {children}
            </ul>
          );
        }
        case 'table':
          return (
            <div key={k} className="mo-table-container">
              <div className="mo-table-container__scroll" tabIndex={0} role="group" aria-label="Tabela">
              <table className="mo-table">
                <thead>
                  <tr>
                    {block.head.map((cell, at) => (
                      <th key={at} scope="col" style={block.align[at] ? { textAlign: block.align[at] } : undefined}>
                        {inline(cell, `${k}-h${at}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {block.head.map((_, at) => (
                        <td key={at} style={block.align[at] ? { textAlign: block.align[at] } : undefined}>
                          {inline(row[at] ?? '', `${k}-${r}-${at}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          );
      }
    });

  const body = fetched.loading ? (
    <p className="mo-markdown__state" role="status">
      <span className="mo-spinner mo-spinner--sm" aria-hidden="true" /> Carregando
    </p>
  ) : fetched.failed ? (
    <Alert tone="danger" title="Não foi possível carregar o arquivo" />
  ) : (
    <div className="mo-prose mo-markdown__body">
      {parsed.meta.length > 0 && (
        <table className="mo-table mo-markdown__meta">
          <caption className="mo-sr-only">Dados do arquivo</caption>
          <tbody>
            {parsed.meta.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {render(parsed.blocks, 'b')}
    </div>
  );

  if (!file) {
    return (
      <div className={cx('mo-markdown', className)} {...rest}>
        {body}
      </div>
    );
  }
  const link = download ?? src;
  return (
    <div className={cx('mo-markdown', 'mo-markdown--file', className)} {...rest}>
      <Tabs defaultValue="preview">
        <div className="mo-markdown__header">
          <span className="mo-markdown__file">
            <Icon name="file" />
            {file}
          </span>
          <TabList variant="underline" aria-label={`Modo de ${file}`}>
            <Tab value="preview">Visualizar</Tab>
            <Tab value="code">Código</Tab>
          </TabList>
          <div className="mo-markdown__actions">
            <button type="button" className="mo-button mo-button--ghost mo-button--sm" aria-label={`Copiar o conteúdo de ${file}`} onClick={() => copy(text)}>
              <Icon name={copied ? 'check' : 'copy'} />
              <span aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            {link && (
              <a className="mo-button mo-button--ghost mo-button--sm" href={link} download={file}>
                <Icon name="download" />
                Baixar
              </a>
            )}
          </div>
        </div>
        <TabPanel value="preview">{body}</TabPanel>
        <TabPanel value="code">
          <CodeBlock code={text} language="markdown" header={false} />
        </TabPanel>
      </Tabs>
    </div>
  );
}
