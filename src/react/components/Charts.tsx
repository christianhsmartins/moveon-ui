import { useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useControllable } from '../hooks/useControllable';
import { cx } from '../utils/cx';
import type { DataState } from './Display';
import { Icon } from './Icon';

/** Posição no eixo horizontal: texto, número ou data. */
export type ChartX = string | number | Date;

export interface ChartSeries {
  /** Identificador estável: a cor acompanha a série, não a posição na tela. */
  id: string;
  /** Nome da série na legenda, no tooltip e na tabela. */
  label: string;
  /** Valores na ordem de `categories`. `null` é um buraco no dado. */
  data: readonly (number | null)[];
}

export interface ChartThreshold {
  /** Nome da linha de referência ("Meta", "Limite"). */
  label: string;
  /** Valor no eixo vertical. */
  value: number;
}

export interface ChartSegment {
  /** Identificador estável. */
  id: string;
  /** Nome da parte. */
  label: string;
  /** Valor. Negativo conta como zero. */
  value: number;
}

export interface ChartPointEvent {
  /** Índice da posição no eixo horizontal. */
  index: number;
  /** A posição ("Jan"). */
  x: ChartX;
  /** Valor de cada série visível nessa posição. */
  values: { id: string; label: string; value: number | null }[];
}

const SERIES_MAX = 7;
const seriesClass = (index: number) => (index < SERIES_MAX ? `mo-series--${index + 1}` : 'mo-series--other');
const round = (value: number) => Math.round(value * 100) / 100;

const STATE_TEXT: Record<Exclude<DataState, 'ready' | 'loading'>, string> = {
  'no-data': 'Ainda não há dados para mostrar',
  'no-results': 'Nenhum resultado para os filtros',
  error: 'Não foi possível carregar os dados',
  'no-access': 'Você não tem acesso a estes dados',
  unavailable: 'Indisponível no momento',
};

function ChartStateBlock({ state, label, onRetry }: { state: Exclude<DataState, 'ready'>; label?: string; onRetry?: () => void }) {
  if (state === 'loading') {
    return (
      <div className="mo-chart-state" role="status">
        <span className="mo-skeleton mo-skeleton--block" />
        <span className="mo-sr-only">Carregando gráfico</span>
      </div>
    );
  }
  return (
    <div className="mo-chart-state" role={state === 'error' ? 'alert' : undefined}>
      <p>{STATE_TEXT[state]}</p>
      {state === 'error' && onRetry && (
        <button type="button" className="mo-button mo-button--secondary mo-button--sm" onClick={onRetry} aria-label={label ? `Tentar de novo: ${label}` : undefined}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

export interface LegendItem {
  /** Identificador da série. */
  id: string;
  /** Nome da série. */
  label: string;
  /** Valor mostrado ao lado do nome. */
  value?: ReactNode;
  /** Posição da cor na paleta, a partir de 0. Sem valor, a ordem dos itens. */
  colorIndex?: number;
}

export interface LegendProps extends Omit<HTMLAttributes<HTMLDivElement>, 'hidden'> {
  /** Os itens, na ordem das séries. */
  items: readonly LegendItem[];
  /** Ids das séries escondidas (controlado). */
  hidden?: readonly string[];
  /** A pessoa escondeu ou mostrou uma série. */
  onItemToggle?: (id: string, hidden: boolean) => void;
  /** Cada item vira um botão que esconde e mostra a série. */
  interactive?: boolean;
  /** Em linha (quebra quando não cabe) ou em coluna, com o valor alinhado à direita. */
  orientation?: 'horizontal' | 'vertical';
  /** Forma da marca: quadrado (barras e partes) ou traço (linhas). */
  mark?: 'bar' | 'line';
  /** Nome da lista para o leitor de tela. */
  label?: string;
}

/** Legenda de gráfico: a marca na cor da série e o nome em texto, para a identidade nunca depender só da cor. */
export function Legend({ items, hidden = [], onItemToggle, interactive, orientation = 'horizontal', mark = 'bar', label = 'Legenda', className, ...rest }: LegendProps) {
  const visible = items.filter((item) => !hidden.includes(item.id)).length;
  return (
    <div className={cx('mo-legend', orientation === 'vertical' && 'mo-legend--vertical', className)} {...rest}>
      <ul className="mo-legend__list" aria-label={label}>
        {items.map((item, index) => {
          const off = hidden.includes(item.id);
          const content = (
            <>
              <span className={cx('mo-legend__mark', `mo-legend__mark--${mark}`, seriesClass(item.colorIndex ?? index))} aria-hidden="true" />
              <span className="mo-legend__label">{item.label}</span>
              {item.value != null && <span className="mo-legend__value">{item.value}</span>}
            </>
          );
          return (
            <li key={item.id} className="mo-legend__item">
              {interactive ? (
                // A última série à vista não pode ser escondida: o gráfico não fica vazio.
                <button type="button" className="mo-legend__button" aria-pressed={!off} disabled={!off && visible <= 1} onClick={() => onItemToggle?.(item.id, !off)}>
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const PLOT_HEIGHT = { xs: 120, sm: 160, md: 240, lg: 320 } as const;

interface PlotBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'hidden'> {
  /** As séries: `id`, `label` e `data` (números na ordem de `categories`). Até 7; acima disso, junte em "Outros". */
  series: readonly ChartSeries[];
  /** As posições do eixo horizontal ("Jan", "Fev"). */
  categories: readonly ChartX[];
  /** Nome do gráfico: entra na descrição para o leitor de tela e no nome da tabela. */
  label: string;
  /** Descrição do que o gráfico mostra, para o leitor de tela. Sem valor, o componente monta uma com séries, intervalo e limites. */
  summary?: string;
  /** Ids das séries escondidas (controlado). */
  hidden?: readonly string[];
  /** Séries escondidas no início. */
  defaultHidden?: readonly string[];
  /** Chamada quando a pessoa esconde ou mostra uma série pela legenda. */
  onHiddenChange?: (hidden: readonly string[]) => void;
  /** Linhas de referência (limite, meta, média), com nome e número. */
  thresholds?: readonly ChartThreshold[];
  /** Como escrever um valor no tooltip, na tabela e nas linhas de referência. Padrão: número no idioma, com `unit`. */
  format?: (value: number) => string;
  /** Como escrever as marcas do eixo vertical. Padrão: número curto ("12 mil") com `unit`. */
  axisFormat?: (value: number) => string;
  /** Unidade dos valores ("%", "ms", "GB"). */
  unit?: string;
  /** Como escrever cada posição do eixo horizontal. */
  xFormat?: (x: ChartX, index: number) => string;
  /** Nome do eixo horizontal ("Mês"): é o cabeçalho da primeira coluna na tabela. */
  xLabel?: string;
  /** Idioma dos números e das datas. */
  locale?: string;
  /** Altura da área do desenho: 120, 160, 240 ou 320. A largura é sempre a da área em que o gráfico está. */
  size?: keyof typeof PLOT_HEIGHT;
  /** Menor valor do eixo vertical. Sem valor, o eixo começa no zero (ou no menor valor negativo). */
  yMin?: number;
  /** Maior valor do eixo vertical. Sem valor, a marca redonda acima do maior dado. */
  yMax?: number;
  /** Onde fica a legenda. Ela só aparece com duas séries ou mais. */
  legend?: 'top' | 'bottom' | 'none';
  /** O gráfico ou a mesma informação em tabela (controlado). */
  view?: 'chart' | 'table';
  /** Chamada quando a pessoa troca entre gráfico e tabela. */
  onViewChange?: (view: 'chart' | 'table') => void;
  /** Mostra o botão que troca entre gráfico e tabela. */
  viewToggle?: boolean;
  /** A pessoa escolheu uma posição (clique ou Enter). */
  onPointSelect?: (point: ChartPointEvent) => void;
  /** Situação dos dados. Fora de `ready`, o gráfico mostra o estado no lugar do desenho. */
  state?: DataState;
  /** A pessoa pediu para tentar de novo, no estado de erro. */
  onRetry?: () => void;
}

export interface BarChartProps extends PlotBaseProps {
  /** Empilha as séries numa barra só por posição, em vez de pôr lado a lado. Para partes que somam um total; negativos contam como zero. */
  stack?: boolean;
}

export interface LineChartProps extends PlotBaseProps {
  /** Preenche de leve a área entre a linha e a base. Para volume acumulado; com muitas séries, prefira só as linhas. */
  area?: boolean;
  /** Curva que passa por todos os pontos sem inventar picos. Padrão: segmentos retos. */
  smooth?: boolean;
  /** Marca cada ponto com um círculo. Para poucas posições (até umas 12). */
  markers?: boolean;
}

type PlotProps = PlotBaseProps & { kind: 'bar' | 'line'; stack?: boolean; area?: boolean; smooth?: boolean; markers?: boolean };

function niceScale(min: number, max: number, count: number) {
  if (min === max) max = min + 1;
  const raw = (max - min) / Math.max(count, 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((factor) => factor * power >= raw) ?? 10) * power;
  const low = Math.floor(min / step) * step;
  const high = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let value = low; value <= high + step / 2; value += step) ticks.push(Math.round(value / step) * step);
  return { min: low, max: high, ticks };
}

// Curva monótona (Fritsch-Carlson): passa por todos os pontos sem criar pico que o dado não tem.
function linePath(points: { x: number; y: number }[], smooth: boolean) {
  const first = points[0];
  if (!first) return '';
  if (!smooth || points.length < 3) return points.map((point, index) => `${index ? 'L' : 'M'}${round(point.x)} ${round(point.y)}`).join('');
  const n = points.length;
  const dx: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = points[i] as { x: number; y: number };
    const b = points[i + 1] as { x: number; y: number };
    dx.push(b.x - a.x);
    slope.push((b.y - a.y) / (b.x - a.x));
  }
  const tangent: number[] = [slope[0] as number];
  for (let i = 1; i < n - 1; i++) {
    const before = slope[i - 1] as number;
    const after = slope[i] as number;
    tangent.push(before * after <= 0 ? 0 : (before + after) / 2);
  }
  tangent.push(slope[n - 2] as number);
  for (let i = 0; i < n - 1; i++) {
    const m = slope[i] as number;
    if (m === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = (tangent[i] as number) / m;
    const b = (tangent[i + 1] as number) / m;
    const sum = a * a + b * b;
    if (sum > 9) {
      const tau = 3 / Math.sqrt(sum);
      tangent[i] = tau * a * m;
      tangent[i + 1] = tau * b * m;
    }
  }
  let path = `M${round(first.x)} ${round(first.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const a = points[i] as { x: number; y: number };
    const b = points[i + 1] as { x: number; y: number };
    const third = (dx[i] as number) / 3;
    path += `C${round(a.x + third)} ${round(a.y + (tangent[i] as number) * third)} ${round(b.x - third)} ${round(b.y - (tangent[i + 1] as number) * third)} ${round(b.x)} ${round(b.y)}`;
  }
  return path;
}

// Barra com a ponta do dado arredondada e a base reta.
function barPath(x: number, y: number, width: number, height: number, down: boolean) {
  const r = Math.min(4, width / 2, height);
  const [l, t, rt, b] = [round(x), round(y), round(x + width), round(y + height)];
  if (down) return `M${l} ${t}H${rt}V${round(b - r)}Q${rt} ${b} ${round(rt - r)} ${b}H${round(l + r)}Q${l} ${b} ${l} ${round(b - r)}Z`;
  return `M${l} ${b}V${round(t + r)}Q${l} ${t} ${round(l + r)} ${t}H${round(rt - r)}Q${rt} ${t} ${rt} ${round(t + r)}V${b}Z`;
}

function Plot({
  kind,
  series,
  categories,
  label,
  summary,
  hidden,
  defaultHidden = [],
  onHiddenChange,
  thresholds = [],
  format,
  axisFormat,
  unit = '',
  xFormat,
  xLabel = 'Posição',
  locale = 'pt-BR',
  size = 'md',
  yMin,
  yMax,
  legend = 'top',
  view,
  onViewChange,
  viewToggle = true,
  onPointSelect,
  state = 'ready',
  onRetry,
  stack,
  area,
  smooth,
  markers,
  className,
  ...rest
}: PlotProps) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [off, setOff] = useControllable<readonly string[]>(hidden, defaultHidden, onHiddenChange);
  const [mode, setMode] = useControllable<'chart' | 'table'>(view, 'chart', onViewChange);
  const [active, setActive] = useState<number | null>(null);
  const [spoken, setSpoken] = useState('');

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => setWidth(Math.floor(entries[0]?.contentRect.width ?? 0)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [mode, state]);

  const number = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
  const compact = useMemo(() => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }), [locale]);
  const text = format ?? ((value: number) => number.format(value) + (unit ? (unit === '%' ? '%' : ` ${unit}`) : ''));
  const axisText = axisFormat ?? ((value: number) => compact.format(value) + (unit === '%' ? '%' : ''));
  const xText = (x: ChartX, index: number) => (xFormat ? xFormat(x, index) : x instanceof Date ? new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(x) : String(x));

  // A cor acompanha a série: o índice é o da lista recebida, não o das visíveis.
  const shown = series.map((item, index) => ({ ...item, colorIndex: index })).filter((item) => !off.includes(item.id));
  const count = categories.length;
  const height = PLOT_HEIGHT[size];

  const values = shown.flatMap((item) => item.data.slice(0, count).filter((value): value is number => value != null));
  const stacked = Boolean(stack) && kind === 'bar';
  const totals = stacked ? categories.map((_, index) => shown.reduce((sum, item) => sum + Math.max(item.data[index] ?? 0, 0), 0)) : [];
  const dataMax = Math.max(...(stacked ? totals : values), ...thresholds.map((item) => item.value), 0);
  const dataMin = Math.min(...(stacked ? [0] : values), 0);
  const scale = niceScale(yMin ?? dataMin, yMax ?? (dataMax || 1), size === 'xs' ? 2 : 4);
  const low = yMin ?? scale.min;
  const high = yMax ?? scale.max;
  const ticks = scale.ticks.filter((tick) => tick >= low && tick <= high);

  const margin = { top: 12, right: 12, bottom: 28, left: Math.max(...ticks.map((tick) => axisText(tick).length), 1) * 7 + 12 };
  const innerW = Math.max(width - margin.left - margin.right, 0);
  const innerH = height - margin.top - margin.bottom;
  const band = count ? innerW / count : 0;
  const xAt = (index: number) => margin.left + band * (index + 0.5);
  const yAt = (value: number) => margin.top + innerH * (1 - (value - low) / (high - low || 1));
  const baseline = yAt(Math.min(Math.max(0, low), high));
  const longest = Math.max(...categories.map((item, index) => xText(item, index).length), 1) * 7 + 16;
  const every = band ? Math.max(Math.ceil(longest / band), 1) : 1;

  const pointOf = (index: number): ChartPointEvent => ({ index, x: categories[index] as ChartX, values: shown.map((item) => ({ id: item.id, label: item.label, value: item.data[index] ?? null })) });
  const describe = (index: number) => `${xText(categories[index] as ChartX, index)}: ${shown.map((item) => `${item.label} ${item.data[index] == null ? 'sem dado' : text(item.data[index] as number)}`).join(', ')}`;

  const description =
    summary ||
    [
      label,
      shown.length ? `Séries: ${shown.map((item) => item.label).join(', ')}` : '',
      count ? `De ${xText(categories[0] as ChartX, 0)} a ${xText(categories[count - 1] as ChartX, count - 1)}` : '',
      values.length ? `Menor valor ${text(Math.min(...values))}, maior valor ${text(Math.max(...values))}` : '',
      thresholds.length ? `Linhas de referência: ${thresholds.map((item) => `${item.label} ${text(item.value)}`).join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('. ');

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!band) return;
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left - margin.left;
    setActive(x < 0 || x > innerW ? null : Math.min(Math.floor(x / band), count - 1));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!count) return;
    const go = (index: number) => {
      event.preventDefault();
      const next = Math.min(Math.max(index, 0), count - 1);
      setActive(next);
      setSpoken(describe(next));
    };
    if (event.key === 'ArrowRight') go((active ?? -1) + 1);
    else if (event.key === 'ArrowLeft') go((active ?? count) - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(count - 1);
    else if (event.key === 'Escape') setActive(null);
    else if ((event.key === 'Enter' || event.key === ' ') && active != null && onPointSelect) {
      event.preventDefault();
      onPointSelect(pointOf(active));
    }
  };

  const legendNode = legend !== 'none' && series.length > 1 && (
    <Legend
      interactive
      mark={kind === 'line' ? 'line' : 'bar'}
      items={series.map((item, index) => ({ id: item.id, label: item.label, colorIndex: index }))}
      hidden={off}
      onItemToggle={(itemId, isHidden) => setOff(isHidden ? [...off, itemId] : off.filter((item) => item !== itemId))}
    />
  );

  let marks: ReactNode = null;
  if (kind === 'bar' && width) {
    if (stacked) {
      const barW = Math.min(24, band * 0.6);
      marks = categories.map((_, index) => {
        let top = baseline;
        const parts = shown.filter((item) => (item.data[index] ?? 0) > 0);
        return parts.map((item, part) => {
          const h = baseline - yAt(low > 0 ? low + (item.data[index] as number) : (item.data[index] as number));
          // 2px na cor do fundo separam os segmentos; só o do topo tem a ponta arredondada.
          const gap = part ? 2 : 0;
          const y = top - h;
          top = y;
          const last = part === parts.length - 1;
          const drawn = Math.max(h - gap, 1);
          return last ? (
            <path key={`${index}-${item.id}`} className={cx('mo-plot__mark', seriesClass(item.colorIndex))} d={barPath(xAt(index) - barW / 2, y, barW, drawn, false)} />
          ) : (
            <rect key={`${index}-${item.id}`} className={cx('mo-plot__mark', seriesClass(item.colorIndex))} x={round(xAt(index) - barW / 2)} y={round(y)} width={round(barW)} height={round(drawn)} />
          );
        });
      });
    } else {
      const m = shown.length || 1;
      const barW = Math.max(Math.min(24, (band * 0.7 - (m - 1) * 2) / m), 1);
      const group = m * barW + (m - 1) * 2;
      marks = categories.map((_, index) =>
        shown.map((item, position) => {
          const value = item.data[index];
          if (value == null) return null;
          const y = yAt(value);
          const down = value < 0;
          const h = Math.max(Math.abs(baseline - y), 1);
          return <path key={`${index}-${item.id}`} className={cx('mo-plot__mark', seriesClass(item.colorIndex))} d={barPath(xAt(index) - group / 2 + position * (barW + 2), down ? baseline : baseline - h, barW, h, down)} />;
        }),
      );
    }
  } else if (kind === 'line' && width) {
    marks = shown.map((item) => {
      // Buraco no dado interrompe a linha em vez de cair a zero.
      const runs: { x: number; y: number }[][] = [];
      let run: { x: number; y: number }[] = [];
      for (let index = 0; index < count; index++) {
        const value = item.data[index];
        if (value == null) {
          if (run.length) runs.push(run);
          run = [];
        } else run.push({ x: xAt(index), y: yAt(value) });
      }
      if (run.length) runs.push(run);
      const showDots = markers && band >= 16;
      return (
        <g key={item.id} className={seriesClass(item.colorIndex)}>
          {runs.map((points, index) => {
            const d = linePath(points, Boolean(smooth));
            const start = points[0] as { x: number; y: number };
            const end = points[points.length - 1] as { x: number; y: number };
            return (
              <g key={index}>
                {area && points.length > 1 && <path className="mo-plot__fill" d={`${d}L${round(end.x)} ${round(baseline)}L${round(start.x)} ${round(baseline)}Z`} />}
                {points.length > 1 ? <path className="mo-plot__line" d={d} /> : <circle className="mo-plot__dot" cx={round(start.x)} cy={round(start.y)} r={4} />}
                {showDots && points.map((point, dot) => <circle key={dot} className="mo-plot__dot" cx={round(point.x)} cy={round(point.y)} r={4} />)}
              </g>
            );
          })}
        </g>
      );
    });
  }

  const tooltipLeft = active != null ? xAt(active) : 0;
  const flip = tooltipLeft > width / 2;

  return (
    <div className={cx('mo-plot', className)} {...rest}>
      {(legendNode || viewToggle) && state === 'ready' && (
        <div className="mo-plot__bar">
          {legend === 'top' ? legendNode : <span />}
          {viewToggle && (
            <button type="button" className="mo-button mo-button--ghost mo-button--sm" aria-pressed={mode === 'table'} onClick={() => setMode(mode === 'table' ? 'chart' : 'table')}>
              <Icon name={mode === 'table' ? 'chart' : 'menu'} />
              {mode === 'table' ? 'Ver gráfico' : 'Ver tabela'}
            </button>
          )}
        </div>
      )}
      {state !== 'ready' ? (
        <div style={{ minHeight: height }} className="mo-plot__state">
          <ChartStateBlock state={state} label={label} onRetry={onRetry} />
        </div>
      ) : mode === 'table' ? (
        <div className="mo-table-container mo-plot__table" tabIndex={0} role="region" aria-label={`Tabela: ${label}`}>
          <div className="mo-table-container__scroll">
            <table className="mo-table mo-table--compact">
              <caption className="mo-sr-only">{label}</caption>
              <thead>
                <tr>
                  <th scope="col">{xLabel}</th>
                  {shown.map((item) => (
                    <th key={item.id} scope="col" className="mo-table__num">
                      {item.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map((category, index) => (
                  <tr key={index}>
                    <th scope="row">{xText(category, index)}</th>
                    {shown.map((item) => (
                      <td key={item.id} className="mo-table__num">
                        {item.data[index] == null ? '—' : text(item.data[index] as number)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          ref={frame}
          className="mo-plot__frame"
          role="img"
          tabIndex={0}
          aria-label={description}
          style={{ height }}
          onPointerMove={onPointer}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
          onClick={() => active != null && onPointSelect?.(pointOf(active))}
        >
          {width > 0 && (
            <svg className="mo-plot__svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
              {ticks.map((tick) => (
                <g key={tick}>
                  <line className="mo-plot__grid" x1={margin.left} x2={width - margin.right} y1={round(yAt(tick))} y2={round(yAt(tick))} />
                  <text className="mo-plot__tick" x={margin.left - 8} y={round(yAt(tick))} textAnchor="end" dominantBaseline="middle">
                    {axisText(tick)}
                  </text>
                </g>
              ))}
              {active != null && kind === 'bar' && <rect className="mo-plot__band" x={round(margin.left + band * active)} y={margin.top} width={round(band)} height={innerH} />}
              {kind === 'bar' && marks}
              {thresholds.map((item) => (
                <g key={item.label}>
                  <line className="mo-plot__limit" x1={margin.left} x2={width - margin.right} y1={round(yAt(item.value))} y2={round(yAt(item.value))} />
                  <text className="mo-plot__limit-label" x={width - margin.right} y={round(yAt(item.value)) - 6} textAnchor="end">
                    {item.label} {text(item.value)}
                  </text>
                </g>
              ))}
              {kind === 'line' && marks}
              {active != null && kind === 'line' && (
                <>
                  <line className="mo-plot__crosshair" x1={round(xAt(active))} x2={round(xAt(active))} y1={margin.top} y2={margin.top + innerH} />
                  {shown.map((item) => (item.data[active] == null ? null : <circle key={item.id} className={cx('mo-plot__dot mo-plot__dot--active', seriesClass(item.colorIndex))} cx={round(xAt(active))} cy={round(yAt(item.data[active] as number))} r={5} />))}
                </>
              )}
              <line className="mo-plot__axis" x1={margin.left} x2={width - margin.right} y1={round(baseline)} y2={round(baseline)} />
              {categories.map((category, index) =>
                index % every === 0 ? (
                  <text key={index} className="mo-plot__tick" x={round(xAt(index))} y={height - 8} textAnchor="middle">
                    {xText(category, index)}
                  </text>
                ) : null,
              )}
            </svg>
          )}
          {active != null && width > 0 && (
            <div className="mo-plot__tooltip" style={flip ? { right: width - tooltipLeft + 12 } : { left: tooltipLeft + 12 }} aria-hidden="true">
              <p className="mo-plot__tooltip-title">{xText(categories[active] as ChartX, active)}</p>
              {shown.map((item) => (
                <p key={item.id} className="mo-plot__tooltip-row">
                  <span className={cx('mo-legend__mark', `mo-legend__mark--${kind === 'line' ? 'line' : 'bar'}`, seriesClass(item.colorIndex))} />
                  <strong>{item.data[active] == null ? '—' : text(item.data[active] as number)}</strong>
                  <span>{item.label}</span>
                </p>
              ))}
              {stacked && shown.length > 1 && (
                <p className="mo-plot__tooltip-row mo-plot__tooltip-row--total">
                  <strong>{text(totals[active] ?? 0)}</strong>
                  <span>Total</span>
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {legend === 'bottom' && state === 'ready' && legendNode}
      <span className="mo-sr-only" aria-live="polite" id={`${id}-live`}>
        {spoken}
      </span>
    </div>
  );
}

/** Barras de pé com eixos, para comparar valores entre categorias, com uma série ou várias lado a lado ou empilhadas. */
export function BarChart(props: BarChartProps) {
  return <Plot kind="bar" {...props} />;
}

/** Linhas com eixos, para mostrar como um valor muda ao longo do tempo ou de uma sequência. Buraco no dado (`null`) interrompe a linha. */
export function LineChart(props: LineChartProps) {
  return <Plot kind="line" {...props} />;
}

function foldOthers(segments: readonly ChartSegment[], max: number, othersLabel: string) {
  const clean = segments.map((item, index) => ({ ...item, value: Math.max(item.value, 0), colorIndex: index }));
  if (clean.length <= max) return clean;
  const ranked = [...clean].sort((a, b) => b.value - a.value);
  const keep = new Set(ranked.slice(0, max - 1).map((item) => item.id));
  const rest = clean.filter((item) => !keep.has(item.id));
  return [...clean.filter((item) => keep.has(item.id)), { id: '__others', label: othersLabel, value: rest.reduce((sum, item) => sum + item.value, 0), colorIndex: SERIES_MAX }];
}

export interface DonutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** As partes do todo: `id`, `label` e `value`. Valores negativos contam como zero. */
  segments: readonly ChartSegment[];
  /** O que é o total ("Ambientes", "Chamados"). Aparece no centro, embaixo do número, e é o nome do gráfico. */
  label: string;
  /** Texto do centro no lugar do total (um percentual, "12 de 40"). */
  centerValue?: string;
  /** Formata os números do jeito da tela (moeda, abreviação). */
  format?: (value: number) => string;
  /** Idioma dos números. */
  locale?: string;
  /** Diâmetro do anel: 120, 160 ou 200. */
  size?: 'sm' | 'md' | 'lg';
  /** Onde fica a legenda: ao lado (desce quando não cabe), embaixo ou sem legenda (só quando a tela já lista as partes). */
  legend?: 'side' | 'bottom' | 'none';
  /** Máximo de partes no anel. Acima disso, as menores viram "Outros". */
  maxSegments?: number;
  /** Nome do grupo das partes juntadas. */
  othersLabel?: string;
  /** A pessoa escolheu uma parte. Com a função, as linhas da legenda viram botões. */
  onSegmentSelect?: (segment: ChartSegment) => void;
  /** O que o gráfico mostra, para o leitor de tela. Sem valor, o `label`. */
  summary?: string;
  /** Situação dos dados. */
  state?: DataState;
  /** A pessoa pediu para tentar de novo, no estado de erro. */
  onRetry?: () => void;
}

/** Partes de um todo num anel, com o total no centro e a legenda com o valor e a fração de cada parte. Use com até 6 partes. */
export function Donut({ segments, label, centerValue, format, locale = 'pt-BR', size = 'md', legend = 'side', maxSegments = 6, othersLabel = 'Outros', onSegmentSelect, summary, state = 'ready', onRetry, className, ...rest }: DonutProps) {
  const number = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
  const percent = useMemo(() => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }), [locale]);
  const text = format ?? ((value: number) => number.format(value));
  const parts = foldOthers(segments, Math.max(maxSegments, 2), othersLabel);
  const total = parts.reduce((sum, item) => sum + item.value, 0);
  const diameter = { sm: 120, md: 160, lg: 200 }[size];
  const radius = 42;
  const length = 2 * Math.PI * radius;
  // Fresta de 2px na cor do fundo entre as fatias, em unidades do desenho (100 de lado).
  const gap = parts.filter((item) => item.value > 0).length > 1 ? (2 * 100) / diameter : 0;
  let offset = 0;

  if (state !== 'ready') {
    return (
      <div className={cx('mo-donut', className)} {...rest}>
        <ChartStateBlock state={state} label={label} onRetry={onRetry} />
      </div>
    );
  }
  return (
    <div className={cx('mo-donut', size !== 'md' && `mo-donut--${size}`, legend === 'bottom' && 'mo-donut--legend-bottom', className)} role="group" aria-label={summary || label} {...rest}>
      <div className="mo-donut__plot" aria-hidden="true">
        <svg className="mo-donut__svg" viewBox="0 0 100 100">
          <circle className="mo-donut__track" cx="50" cy="50" r={radius} />
          {total > 0 &&
            parts.map((item) => {
              const arc = (item.value / total) * length;
              const start = offset;
              offset += arc;
              if (arc <= gap) return null;
              return (
                <circle
                  key={item.id}
                  className={cx('mo-donut__arc', seriesClass(item.colorIndex), onSegmentSelect && item.id !== '__others' && 'mo-donut__arc--action')}
                  cx="50"
                  cy="50"
                  r={radius}
                  strokeDasharray={`${round(arc - gap)} ${round(length - arc + gap)}`}
                  strokeDashoffset={round(-start)}
                  onClick={onSegmentSelect && item.id !== '__others' ? () => onSegmentSelect({ id: item.id, label: item.label, value: item.value }) : undefined}
                />
              );
            })}
        </svg>
        <div className="mo-donut__center">
          <span className="mo-donut__value">{centerValue ?? text(total)}</span>
          <span className="mo-donut__label">{label}</span>
        </div>
      </div>
      {legend !== 'none' && (
        <ul className="mo-donut__legend" aria-label={label}>
          {parts.map((item) => {
            const row = (
              <>
                <span className={cx('mo-legend__mark mo-legend__mark--bar', seriesClass(item.colorIndex))} aria-hidden="true" />
                <span className="mo-legend__label">{item.label}</span>
                <span className="mo-legend__value">{text(item.value)}</span>
                <span className="mo-donut__share">{percent.format(total ? item.value / total : 0)}</span>
              </>
            );
            return (
              <li key={item.id}>
                {onSegmentSelect && item.id !== '__others' ? (
                  <button type="button" className="mo-donut__row mo-donut__row--action" onClick={() => onSegmentSelect({ id: item.id, label: item.label, value: item.value })}>
                    {row}
                  </button>
                ) : (
                  <span className="mo-donut__row">{row}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export interface BarListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Os itens: `id`, `label` e `value`. Valores negativos contam como zero. */
  items: readonly ChartSegment[];
  /** O que a lista mostra, para o leitor de tela ("Chamados por produto"). */
  label: string;
  /** Valor da barra cheia. Sem valor, o maior item. Passe o total para a barra mostrar a fração, ou 100 num percentual. */
  max?: number;
  /** Ordem: do maior para o menor (padrão), do menor para o maior ou a ordem recebida. */
  sort?: 'desc' | 'asc' | 'none';
  /** Quantos itens mostrar. O que passa disso vira uma linha "Outros" no fim. */
  limit?: number;
  /** Nome da linha das partes juntadas. */
  othersLabel?: string;
  /** Cor das barras: 1 a 7 da paleta de gráficos. Todas têm a mesma cor, porque quem identifica o item é o nome. */
  tone?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** `stacked`: nome e valor em cima, barra embaixo (cabe em qualquer largura). `inline`: nome, barra e valor na mesma linha. */
  layout?: 'stacked' | 'inline';
  /** Mostra a fração do total ao lado do valor. */
  showShare?: boolean;
  /** Formata os números do jeito da tela (moeda, abreviação). */
  format?: (value: number) => string;
  /** Idioma dos números. */
  locale?: string;
  /** A pessoa escolheu uma linha. Com a função, cada linha vira um botão. */
  onSegmentSelect?: (segment: ChartSegment) => void;
  /** Situação dos dados. */
  state?: DataState;
  /** A pessoa pediu para tentar de novo, no estado de erro. */
  onRetry?: () => void;
}

/** Barras deitadas, uma por item, do maior para o menor: o jeito mais preciso de comparar tamanhos (ranking, top N). */
export function BarList({ items, label, max, sort = 'desc', limit, othersLabel = 'Outros', tone = 1, layout = 'stacked', showShare, format, locale = 'pt-BR', onSegmentSelect, state = 'ready', onRetry, className, ...rest }: BarListProps) {
  const number = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
  const percent = useMemo(() => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }), [locale]);
  const text = format ?? ((value: number) => number.format(value));
  const clean = items.map((item) => ({ ...item, value: Math.max(item.value, 0) }));
  const ordered = sort === 'none' ? clean : [...clean].sort((a, b) => (sort === 'desc' ? b.value - a.value : a.value - b.value));
  const total = clean.reduce((sum, item) => sum + item.value, 0);
  const rows = limit && ordered.length > limit ? [...ordered.slice(0, limit), { id: '__others', label: othersLabel, value: ordered.slice(limit).reduce((sum, item) => sum + item.value, 0) }] : ordered;
  const full = max ?? Math.max(...rows.map((item) => item.value), 0);

  if (state !== 'ready') {
    return (
      <div className={cx('mo-bar-list', className)} aria-busy={state === 'loading' || undefined} {...rest}>
        <ChartStateBlock state={state} label={label} onRetry={onRetry} />
      </div>
    );
  }
  return (
    <div className={cx('mo-bar-list', layout === 'inline' && 'mo-bar-list--inline', className)} {...rest}>
      <ol className="mo-bar-list__list" aria-label={label}>
        {rows.map((item) => {
          const others = item.id === '__others';
          const content = (
            <>
              <span className="mo-bar-list__label">{item.label}</span>
              <span className="mo-bar-list__value">
                {text(item.value)}
                {showShare && <span className="mo-bar-list__share">{percent.format(total ? item.value / total : 0)}</span>}
              </span>
              <span className="mo-bar-list__track" aria-hidden="true">
                <span className={cx('mo-bar-list__bar', others ? 'mo-series--other' : `mo-series--${tone}`)} style={{ inlineSize: `${round(full ? Math.min(item.value / full, 1) * 100 : 0)}%` }} />
              </span>
            </>
          );
          return (
            <li key={item.id} className="mo-bar-list__item">
              {onSegmentSelect && !others ? (
                <button type="button" className="mo-bar-list__row mo-bar-list__row--action" onClick={() => onSegmentSelect(item)}>
                  {content}
                </button>
              ) : (
                <div className="mo-bar-list__row">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export interface ChartCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Título do gráfico. */
  heading: string;
  /** Texto curto abaixo do título (período, unidade). */
  subtitle?: string;
  /** Ações do card (seletor de período), à direita do título. */
  actions?: ReactNode;
  /** Resumo em texto de um desenho próprio (SVG, canvas), lido pelo leitor de tela. Com gráfico do sistema dentro, não passe: ele já tem o seu. */
  summary?: string;
  /** Nota no rodapé (fonte, última atualização). */
  footer?: ReactNode;
  /** Situação dos dados. Fora de `ready`, a moldura fica e o gráfico dá lugar ao estado. */
  state?: DataState;
  /** A pessoa pediu para tentar de novo, no estado de erro. */
  onRetry?: () => void;
}

/** Moldura padrão de gráfico: título, o que é medido, ações, a área do gráfico e rodapé. */
export function ChartCard({ heading, subtitle, actions, summary, footer, state = 'ready', onRetry, className, children, ...rest }: ChartCardProps) {
  const id = useId();
  return (
    <figure className={cx('mo-chart', className)} aria-labelledby={id} aria-busy={state === 'loading' || undefined} {...rest}>
      <figcaption className="mo-chart__header">
        <div>
          <p className="mo-chart__title" id={id}>
            {heading}
          </p>
          {subtitle && <p className="mo-chart__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="mo-chart__actions">{actions}</div>}
      </figcaption>
      {state !== 'ready' ? (
        <div className="mo-chart__body mo-chart__body--message">
          <ChartStateBlock state={state} label={heading} onRetry={onRetry} />
        </div>
      ) : (
        <div className="mo-chart__body" role={summary ? 'img' : undefined} aria-label={summary || undefined}>
          {children}
        </div>
      )}
      {footer && <p className="mo-chart__footer">{footer}</p>}
    </figure>
  );
}
