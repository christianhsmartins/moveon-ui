import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { Icon } from './Icon';

export interface SortableItem {
  /** Identificador estável. */
  id: string;
  /** Nome do item: aparece na linha e no aviso para o leitor de tela. */
  title: string;
  /** Texto de apoio. */
  description?: ReactNode;
  /** Item que não pode ser movido. */
  disabled?: boolean;
}

export interface SortableMove {
  /** Posição de origem, a partir de 0. */
  from: number;
  /** Posição de destino, a partir de 0. */
  to: number;
}

export interface SortableListProps extends Omit<HTMLAttributes<HTMLOListElement>, 'onChange'> {
  /** Itens, na ordem atual. */
  items: readonly SortableItem[];
  /** Nome da lista para o leitor de tela ("Ordem dos módulos"). */
  label: string;
  /** Item movido: reordene a sua lista com esses índices (`moveItem` faz isso). */
  onMove: (move: SortableMove) => void;
  /** Bloqueia mover. */
  disabled?: boolean;
  /** Mostra os botões subir e descer em cada linha. */
  buttons?: boolean;
  /** Ações de cada linha, no fim. */
  renderActions?: (item: SortableItem, index: number) => ReactNode;
  /** Texto anunciado depois de mover: `{item}`, `{position}` e `{total}` são trocados. */
  movedLabel?: string;
  /** Instrução lida pelo leitor de tela ao focar a alça. */
  instructions?: string;
}

/** Devolve uma cópia da lista com o item movido de `from` para `to`. */
export function moveItem<T>(list: readonly T[], { from, to }: SortableMove): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

/** Lista que a pessoa reordena arrastando pela alça, com as setas na alça ou com os botões subir e descer. */
export function SortableList({
  items,
  label,
  onMove,
  disabled,
  buttons = true,
  renderActions,
  movedLabel = '{item} movido para a posição {position} de {total}',
  instructions = 'Use as setas para cima e para baixo para mover. Home leva ao começo e End ao fim.',
  className,
  ...rest
}: SortableListProps) {
  const id = useId();
  const list = useRef<HTMLOListElement>(null);
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const [spoken, setSpoken] = useState('');
  const refocus = useRef<{ id: string; part: string } | null>(null);

  // Depois de mover, o foco fica no mesmo controle do item movido.
  useEffect(() => {
    const target = refocus.current;
    if (!target) return;
    refocus.current = null;
    list.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(target.id)}"] [data-part="${target.part}"]:not(:disabled)`)?.focus() ?? list.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(target.id)}"] [data-part="handle"]`)?.focus();
  }, [items]);

  const move = (from: number, to: number, part: string) => {
    const target = Math.min(Math.max(to, 0), items.length - 1);
    const item = items[from];
    if (!item || target === from || disabled || item.disabled) return;
    refocus.current = { id: item.id, part };
    onMove({ from, to: target });
    setSpoken(movedLabel.replace('{item}', item.title).replace('{position}', String(target + 1)).replace('{total}', String(items.length)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const to = event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null;
    if (to === null) return;
    event.preventDefault();
    move(index, to, 'handle');
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (disabled || items[index]?.disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ from: index, to: index });
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag || !list.current) return;
    // O destino é a linha cujo meio o ponteiro já passou, medido na ordem original.
    const rows = [...list.current.querySelectorAll<HTMLElement>(':scope > li')];
    const order = preview.map((item) => rows.find((row) => row.dataset.item === item.id)).filter((row): row is HTMLElement => Boolean(row));
    let to = order.length - 1;
    for (let index = 0; index < order.length; index++) {
      const box = (order[index] as HTMLElement).getBoundingClientRect();
      if (event.clientY < box.top + box.height / 2) {
        to = index;
        break;
      }
    }
    if (to !== drag.to) setDrag({ from: drag.from, to });
  };
  const onPointerUp = () => {
    if (!drag) return;
    const { from, to } = drag;
    setDrag(null);
    move(from, to, 'handle');
  };

  const preview = drag ? moveItem(items, drag) : [...items];
  const dragged = drag ? items[drag.from]?.id : null;

  return (
    <>
      <ol ref={list} className={cx('mo-sortable', className)} aria-label={label} {...rest}>
        {preview.map((item) => {
          const index = items.indexOf(item);
          const locked = disabled || item.disabled;
          return (
            <li key={item.id} data-item={item.id} className={cx('mo-sortable__item', item.id === dragged && 'mo-sortable__item--dragging', locked && 'mo-sortable__item--disabled')}>
              <button
                type="button"
                data-part="handle"
                className="mo-sortable__handle"
                aria-label={`Mover ${item.title}`}
                aria-describedby={`${id}-help`}
                disabled={locked}
                onKeyDown={(event) => onKeyDown(event, index)}
                onPointerDown={(event) => onPointerDown(event, index)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => setDrag(null)}
              >
                <Icon name="grip" />
              </button>
              <div className="mo-sortable__content">
                <span className="mo-sortable__title">{item.title}</span>
                {item.description && <span className="mo-sortable__description">{item.description}</span>}
              </div>
              <div className="mo-sortable__actions">
                {buttons && (
                  <>
                    <button type="button" data-part="up" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Subir ${item.title}`} disabled={locked || index === 0} onClick={() => move(index, index - 1, 'up')}>
                      <Icon name="arrow-up" />
                    </button>
                    <button type="button" data-part="down" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Descer ${item.title}`} disabled={locked || index === items.length - 1} onClick={() => move(index, index + 1, 'down')}>
                      <Icon name="arrow-down" />
                    </button>
                  </>
                )}
                {renderActions?.(item, index)}
              </div>
            </li>
          );
        })}
      </ol>
      <span className="mo-sr-only" id={`${id}-help`}>
        {instructions}
      </span>
      <span className="mo-sr-only" aria-live="polite">
        {spoken}
      </span>
    </>
  );
}
