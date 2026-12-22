import { useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';
import { ActionMenu, type ActionItem } from './Popover';

export interface TreeNode {
  /** Identificador estável e único na árvore. */
  id: string;
  /** Texto do item. */
  label: string;
  /** Ícone antes do texto. */
  icon?: IconName;
  /** Informação curta no fim da linha (contagem, tamanho). */
  meta?: ReactNode;
  /** Filhos do item. */
  children?: TreeNode[];
  /** O item tem filhos que ainda não foram buscados: ao abrir, a árvore chama `onLoadChildren`. */
  hasChildren?: boolean;
  /** Item indisponível. */
  disabled?: boolean;
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'defaultChecked'> {
  /** Nós da árvore, com filhos em `children`. Recomendado até 3 níveis. */
  nodes: TreeNode[];
  /** Nome da árvore para o leitor de tela. */
  label: string;
  /** Como a pessoa escolhe: `single` (padrão), `multiple` (caixas de marcação em cascata) ou `none` (só navega). */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** Id do nó selecionado na seleção única (controlado). */
  selected?: string;
  /** Seleção inicial (não controlado). */
  defaultSelected?: string;
  /** Chamada com o id selecionado. */
  onSelectedChange?: (id: string) => void;
  /** Ids dos nós abertos (controlado). */
  expanded?: string[];
  /** Nós abertos no início (não controlado). */
  defaultExpanded?: string[];
  /** Chamada com os ids abertos. */
  onExpandedChange?: (ids: string[]) => void;
  /** Ids marcados na seleção múltipla, pais inteiros incluídos (controlado). */
  checked?: string[];
  /** Marcados no início (não controlado). */
  defaultChecked?: string[];
  /** Chamada com os ids marcados. */
  onCheckedChange?: (ids: string[]) => void;
  /** Altura das linhas. */
  size?: 'sm' | 'md';
  /** Linhas guia ligando cada nível ao pai. Ajudam em árvores fundas e listas longas. */
  connectors?: boolean;
  /** Ações de cada item, num menu no fim da linha (Shift+F10 pelo teclado). */
  actions?: ActionItem[];
  /** A pessoa escolheu uma ação no menu do item. */
  onNodeAction?: (action: ActionItem, node: TreeNode) => void;
  /** A pessoa abriu um item com `hasChildren` e sem `children`: busque os filhos e devolva o nó com eles. */
  onLoadChildren?: (node: TreeNode) => void;
  /** A primeira busca ainda não voltou: mostra formas no lugar das linhas. */
  loading?: boolean;
  /** Texto da árvore sem itens. */
  emptyText?: string;
}

interface Flat {
  node: TreeNode;
  level: number;
  parent: string | null;
  index: number;
  size: number;
}

const descendants = (node: TreeNode): string[] => (node.children ?? []).flatMap((child) => [child.id, ...descendants(child)]);

/** Hierarquia navegável por teclado: seleção única ou múltipla em cascata, linhas guia, ações por item e filhos sob demanda. */
export function Tree({
  nodes,
  label,
  selectionMode = 'single',
  selected,
  defaultSelected = '',
  onSelectedChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  checked,
  defaultChecked = [],
  onCheckedChange,
  size = 'md',
  connectors,
  actions = [],
  onNodeAction,
  onLoadChildren,
  loading,
  emptyText = 'Nada por aqui',
  className,
  ...rest
}: TreeProps) {
  const id = useId();
  const root = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useControllable<string>(selected, defaultSelected, onSelectedChange);
  const [open, setOpen] = useControllable<string[]>(expanded, defaultExpanded, onExpandedChange);
  const [marks, setMarks] = useControllable<string[]>(checked, defaultChecked, onCheckedChange);
  const [focusId, setFocusId] = useState('');
  const [pending, setPending] = useState<string[]>([]);
  const [menu, setMenu] = useState('');
  const typed = useRef({ text: '', at: 0 });

  // Todos os nós, com pai e posição; e só os visíveis, na ordem da tela.
  const { all, visible } = useMemo(() => {
    const all = new Map<string, Flat>();
    const visible: Flat[] = [];
    const walk = (list: TreeNode[], level: number, parent: string | null, shown: boolean) => {
      list.forEach((node, index) => {
        const flat = { node, level, parent, index, size: list.length };
        all.set(node.id, flat);
        if (shown) visible.push(flat);
        if (node.children) walk(node.children, level + 1, node.id, shown && open.includes(node.id));
      });
    };
    walk(nodes, 1, null, true);
    return { all, visible };
  }, [nodes, open]);

  // Filhos chegaram: o item deixa de estar carregando.
  useEffect(() => {
    setPending((value) => {
      const next = value.filter((item) => !all.get(item)?.node.children);
      return next.length === value.length ? value : next;
    });
  }, [all]);

  const marked = useMemo(() => new Set(marks), [marks]);
  const checkState = (node: TreeNode): 'true' | 'false' | 'mixed' => {
    if (marked.has(node.id)) return 'true';
    return descendants(node).some((item) => marked.has(item)) ? 'mixed' : 'false';
  };
  const hasKids = (node: TreeNode) => Boolean(node.children?.length) || Boolean(node.hasChildren && !node.children);
  const tabStop = all.has(focusId) && visible.some((item) => item.node.id === focusId) ? focusId : (visible.find((item) => item.node.id === current) ?? visible[0])?.node.id;

  const focus = (nodeId: string | undefined) => {
    if (!nodeId) return;
    setFocusId(nodeId);
    root.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(nodeId)}"]`)?.focus();
  };
  const toggle = (node: TreeNode, to?: boolean) => {
    if (!hasKids(node)) return;
    const isOpen = open.includes(node.id);
    const next = to ?? !isOpen;
    if (next === isOpen) return;
    if (next && node.hasChildren && !node.children) {
      setPending((value) => [...value, node.id]);
      onLoadChildren?.(node);
    }
    setOpen(next ? [...open, node.id] : open.filter((item) => item !== node.id));
  };
  const toggleCheck = (node: TreeNode) => {
    const next = new Set(marked);
    const on = !marked.has(node.id);
    for (const item of [node.id, ...descendants(node)]) {
      if (on) next.add(item);
      else next.delete(item);
    }
    // Sobe marcando o pai inteiro quando todos os filhos estão marcados, e desmarcando no caso contrário.
    let parent = all.get(node.id)?.parent;
    while (parent) {
      const flat = all.get(parent);
      if (!flat) break;
      if ((flat.node.children ?? []).every((child) => next.has(child.id))) next.add(parent);
      else next.delete(parent);
      parent = flat.parent;
    }
    setMarks([...next]);
  };
  const choose = (node: TreeNode) => {
    if (node.disabled) return;
    if (selectionMode === 'single') setCurrent(node.id);
    else if (selectionMode === 'multiple') toggleCheck(node);
    else toggle(node);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if ((event.target as HTMLElement).getAttribute('role') !== 'treeitem') return;
    const index = visible.findIndex((item) => item.node.id === tabStop);
    const flat = visible[index];
    if (!flat) return;
    const { node } = flat;
    const isOpen = open.includes(node.id);
    const done = () => event.preventDefault();
    switch (event.key) {
      case 'ArrowDown':
        done();
        focus(visible[index + 1]?.node.id);
        break;
      case 'ArrowUp':
        done();
        focus(visible[index - 1]?.node.id);
        break;
      case 'ArrowRight':
        done();
        if (hasKids(node) && !isOpen) toggle(node, true);
        else if (isOpen) focus(node.children?.[0]?.id);
        break;
      case 'ArrowLeft':
        done();
        if (hasKids(node) && isOpen) toggle(node, false);
        else focus(flat.parent ?? undefined);
        break;
      case 'Home':
        done();
        focus(visible[0]?.node.id);
        break;
      case 'End':
        done();
        focus(visible.at(-1)?.node.id);
        break;
      case 'Enter':
      case ' ':
        done();
        choose(node);
        break;
      case '*': {
        done();
        const siblings = flat.parent ? (all.get(flat.parent)?.node.children ?? []) : nodes;
        const ids = siblings.filter((item) => hasKids(item) && item.children).map((item) => item.id);
        setOpen([...new Set([...open, ...ids])]);
        break;
      }
      case 'F10':
        if (event.shiftKey && actions.length) {
          done();
          setMenu(node.id);
        }
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const now = Date.now();
          typed.current = { text: now - typed.current.at > 600 ? event.key : typed.current.text + event.key, at: now };
          const text = typed.current.text.toLowerCase();
          const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          focus(order.find((item) => item.node.label.toLowerCase().startsWith(text))?.node.id);
        }
    }
  };

  if (loading) {
    return (
      <div className={cx('mo-tree', size === 'sm' && 'mo-tree--sm', className)} role="status" aria-label={`${label}: carregando`}>
        {[60, 45, 52, 38].map((width, index) => (
          <span key={index} className="mo-skeleton" style={{ width: `${width}%`, marginInlineStart: index % 2 ? 'var(--mo-space-24)' : undefined }} />
        ))}
      </div>
    );
  }
  if (!nodes.length) return <p className="mo-tree__empty">{emptyText}</p>;

  const render = (list: TreeNode[], level: number): ReactNode =>
    list.map((node, index) => {
      const kids = hasKids(node);
      const isOpen = kids && open.includes(node.id);
      const busy = pending.includes(node.id);
      const state = selectionMode === 'multiple' ? checkState(node) : null;
      return (
        <li
          key={node.id}
          role="treeitem"
          data-node={node.id}
          id={`${id}-${node.id}`}
          tabIndex={node.id === tabStop ? 0 : -1}
          aria-level={level}
          aria-posinset={index + 1}
          aria-setsize={list.length}
          aria-expanded={kids ? isOpen : undefined}
          aria-selected={selectionMode === 'single' ? current === node.id : undefined}
          aria-checked={state ?? undefined}
          aria-disabled={node.disabled || undefined}
          aria-busy={busy || undefined}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusId(node.id);
          }}
        >
          <div
            className="mo-tree__item"
            style={{ ['--_level' as string]: level }}
            onClick={() => {
              setFocusId(node.id);
              choose(node);
            }}
          >
            {kids ? (
              <span
                className="mo-tree__chevron"
                aria-hidden="true"
                onClick={(event) => {
                  event.stopPropagation();
                  toggle(node);
                }}
              >
                {busy ? <span className="mo-spinner mo-spinner--sm" /> : <Icon name="chevron-right" />}
              </span>
            ) : (
              <span className="mo-tree__chevron" aria-hidden="true" />
            )}
            {state && <span className="mo-tree__check" data-state={state} aria-hidden="true" />}
            {node.icon && <Icon name={node.icon} />}
            <span className="mo-tree__label">{node.label}</span>
            {node.meta != null && <span className="mo-tree__meta">{node.meta}</span>}
            {actions.length > 0 && (
              <ActionMenu
                className="mo-tree__action"
                items={actions}
                label={`Ações de ${node.label}`}
                tabIndex={-1}
                open={menu === node.id}
                onOpenChange={(value) => setMenu(value ? node.id : '')}
                returnFocus={() => root.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(node.id)}"]`) ?? null}
                onSelect={(action) => onNodeAction?.(action, node)}
              />
            )}
          </div>
          {kids && node.children && (
            <ul role="group" hidden={!isOpen}>
              {isOpen && render(node.children, level + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul ref={root} role="tree" aria-label={label} aria-multiselectable={selectionMode === 'multiple' || undefined} className={cx('mo-tree', size === 'sm' && 'mo-tree--sm', connectors && 'mo-tree--connectors', className)} onKeyDown={onKeyDown} {...rest}>
      {render(nodes, 1)}
    </ul>
  );
}
