import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { useClipboard } from '../hooks/useClipboard';
import { useCountUp } from '../hooks/useCountUp';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface StatusProps extends HTMLAttributes<HTMLSpanElement> {
  /** Cor do ponto. O texto é que diz o estado; a cor só reforça. */
  tone?: StatusTone;
  /** Tamanho do ponto e do texto. */
  size?: 'md' | 'sm';
  /** Forma do ponto: `ring` para parado, `square` para erro ou bloqueio, `diamond` para atenção. */
  shape?: 'dot' | 'ring' | 'square' | 'diamond';
  /** Halo pulsando, para o que está acontecendo agora. Para com "reduzir movimento". */
  pulse?: boolean;
  /** Mostra só o ponto. O texto continua na página para o leitor de tela. */
  dotOnly?: boolean;
}

/** Estado de um recurso: ponto colorido e texto. O texto é obrigatório. */
export function Status({ tone = 'neutral', size = 'md', shape = 'dot', pulse, dotOnly, className, children, ...rest }: StatusProps) {
  return (
    <span
      className={cx(
        'mo-status',
        tone !== 'neutral' && `mo-status--${tone}`,
        shape !== 'dot' && `mo-status--${shape}`,
        size === 'sm' && 'mo-status--sm',
        pulse && 'mo-status--pulse',
        dotOnly && 'mo-status--dot-only',
        className,
      )}
      {...rest}
    >
      <span className="mo-status__dot" aria-hidden="true" />
      <span className="mo-status__label">{children}</span>
    </span>
  );
}

export interface CounterProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Quantidade. Sem valor ou com zero (sem `showZero`), o counter some. No modo `dot`, sem valor o ponto aparece. */
  value?: number | null;
  /** Maior número mostrado por inteiro. Acima dele aparece "99+". */
  max?: number;
  /** Mostra o zero em vez de sumir. */
  showZero?: boolean;
  /** Cor: `neutral` para contagem comum, `danger` para o que pede ação, `brand` para destaque. */
  tone?: 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger';
  /** Tamanho. `sm` para botão pequeno e item de menu denso. */
  size?: 'md' | 'sm';
  /** Só um ponto, sem número: avisa que há algo novo. */
  dot?: boolean;
  /** Prende o counter no canto de cima do pai, que leva a classe `mo-counter-anchor`. */
  floating?: boolean;
  /** Frase completa para o leitor de tela, como "12 aprovações pendentes". Sem ela, só o número é lido. */
  label?: string;
  /** Idioma dos números (BCP 47). */
  locale?: string;
}

/** Quantidade pequena ao lado de um rótulo ou no canto de um ícone. */
export function Counter({ value, max = 99, showZero, tone = 'neutral', size = 'md', dot, floating, label, locale = 'pt-BR', className, ...rest }: CounterProps) {
  const empty = value == null || (value === 0 && !showZero);
  const hidden = dot ? value === 0 && !showZero : empty;
  const text = value == null ? '' : value > max ? `${max.toLocaleString(locale)}+` : value.toLocaleString(locale);
  return (
    <span
      className={cx('mo-counter', tone !== 'neutral' && `mo-counter--${tone}`, size === 'sm' && 'mo-counter--sm', dot && 'mo-counter--dot', floating && 'mo-counter--floating', className)}
      hidden={hidden}
      {...rest}
    >
      {!hidden && !dot && (
        <span className="mo-counter__value" aria-hidden={label ? true : undefined}>
          {text}
        </span>
      )}
      {!hidden && label && <span className="mo-sr-only">{label}</span>}
    </span>
  );
}

/** Tecla ou atalho de teclado. */
export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx('mo-kbd', className)} {...rest} />;
}

export interface SeparatorProps extends HTMLAttributes<HTMLElement> {
  /** Linha em pé, entre itens lado a lado. */
  vertical?: boolean;
  /** Mais espaço antes e depois da linha. */
  spaced?: boolean;
  /** Texto no meio da linha, como "ou". */
  label?: ReactNode;
}

/** Linha que separa blocos de conteúdo. */
export function Separator({ vertical, spaced, label, className, ...rest }: SeparatorProps) {
  const classes = cx('mo-separator', vertical && 'mo-separator--vertical', spaced && 'mo-separator--spaced', label != null && 'mo-separator--label', className);
  if (label != null) {
    return (
      <div className={classes} role="separator" {...rest}>
        {label}
      </div>
    );
  }
  return <hr className={classes} aria-orientation={vertical ? 'vertical' : undefined} {...rest} />;
}

export interface CopyTextProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Texto copiado para a área de transferência. */
  value: string;
  /** O que está sendo copiado, para o nome do botão. Ex.: "ID do pedido". */
  label?: string;
  /** `inline` dentro do texto; `field` em caixa de largura total. */
  type?: 'inline' | 'field';
  /** Chamada com o texto depois de copiar. */
  onCopied?: (value: string) => void;
  /** Texto do botão antes de copiar. */
  copyLabel?: string;
  /** Texto anunciado depois de copiar. */
  copiedLabel?: string;
}

/** Valor que se copia com um clique: código, link ou chave. */
export function CopyText({ value, label, type = 'inline', onCopied, copyLabel = 'Copiar', copiedLabel = 'Copiado', className, ...rest }: CopyTextProps) {
  const { copied, copy } = useClipboard();
  return (
    <span className={cx('mo-copy', type === 'field' && 'mo-copy--field', className)} {...rest}>
      <code className="mo-copy__value">{value}</code>
      <button
        type="button"
        className="mo-copy__button"
        aria-label={label ? `${copyLabel} ${label}` : copyLabel}
        onClick={async () => {
          if (await copy(value)) onCopied?.(value);
        }}
      >
        <Icon name={copied ? 'check' : 'copy'} />
      </button>
      <span className="mo-sr-only" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </span>
  );
}

export interface DescriptionItem {
  /** Rótulo do par. */
  term: ReactNode;
  /** Valor do par. */
  value: ReactNode;
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  /** Pares de rótulo e valor. Também dá para escrever os `<div><dt><dd>` como filhos. */
  items?: DescriptionItem[];
  /** `row` põe rótulo e valor lado a lado; `stacked`, um abaixo do outro. */
  layout?: 'row' | 'stacked';
}

/** Pares rótulo e valor em um `<dl>`. */
export function DescriptionList({ items, layout = 'row', className, children, ...rest }: DescriptionListProps) {
  return (
    <dl className={cx('mo-dl', layout === 'stacked' && 'mo-dl--stacked', className)} {...rest}>
      {items?.map((item, index) => (
        <div key={index}>
          <dt>{item.term}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
      {children}
    </dl>
  );
}

export interface TimelineEvent {
  /** Identificador estável do evento. */
  id: string;
  /** O que aconteceu. */
  title: ReactNode;
  /** Quando aconteceu, em texto para a pessoa ler. */
  time?: ReactNode;
  /** Data legível por máquina (ISO), para o atributo datetime. */
  dateTime?: string;
  /** Detalhe do evento. */
  description?: ReactNode;
  /** Cor do marcador. O texto precisa dizer o mesmo. */
  tone?: StatusTone;
  /** Ícone dentro do marcador. */
  icon?: IconName;
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  /** Eventos, do mais recente para o mais antigo. */
  items: TimelineEvent[];
}

/** Histórico de eventos em lista ordenada. Passe `aria-label` com o assunto do histórico. */
export function Timeline({ items, className, ...rest }: TimelineProps) {
  return (
    <ol className={cx('mo-timeline', className)} {...rest}>
      {items.map((item) => (
        <li key={item.id} className={cx('mo-timeline__item', item.tone && item.tone !== 'neutral' && `mo-timeline__item--${item.tone}`)}>
          <span className="mo-timeline__marker" aria-hidden="true">
            {item.icon && <Icon name={item.icon} />}
          </span>
          <div className="mo-timeline__content">
            <p className="mo-timeline__title">{item.title}</p>
            {item.time && (
              <time className="mo-timeline__time" dateTime={item.dateTime}>
                {item.time}
              </time>
            )}
            {item.description && <p className="mo-timeline__description">{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface PriceProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'prefix'> {
  /** O preço. Número ou texto numérico com ponto decimal. Sem valor, um travessão. */
  amount: number | string | null | undefined;
  /** Preço anterior ("de"). Só aparece, riscado, quando é maior que `amount`. */
  was?: number | string | null;
  /** Moeda, no código ISO. */
  currency?: string;
  /** Período da cobrança, no singular: "mês", "ano". Aparece como "/mês". */
  period?: string;
  /** Texto antes do preço, como "A partir de". */
  prefix?: ReactNode;
  /** Mostra o selo com o percentual de desconto entre `was` e `amount`. */
  discount?: boolean;
  /** Casas decimais. Sem valor, vale o padrão da moeda. */
  decimals?: number;
  /** Tamanho do preço. */
  size?: 'sm' | 'md' | 'lg';
  /** Idioma da formatação. */
  locale?: string;
}

const toNumber = (value: number | string | null | undefined) => (value == null || value === '' ? NaN : Number(value));

/** Preço na moeda e no idioma, com período, preço anterior riscado e selo de desconto. Só mostra: quem calcula é a tela. */
export function Price({ amount, was, currency = 'BRL', period, prefix, discount, decimals, size = 'md', locale = 'pt-BR', className, ...rest }: PriceProps) {
  const now = toNumber(amount);
  const before = toNumber(was);
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const classes = cx('mo-price', size !== 'md' && `mo-price--${size}`, className);
  if (!Number.isFinite(now)) {
    return (
      <span className={classes} {...rest}>
        <span className="mo-price__now">
          <span aria-hidden="true">—</span>
          <span className="mo-sr-only">Sem preço</span>
        </span>
      </span>
    );
  }
  const hasWas = Number.isFinite(before) && before > now;
  const percent = hasWas ? Math.round((1 - now / before) * 100) : 0;
  return (
    <span className={classes} {...rest}>
      {prefix && <span className="mo-price__prefix">{prefix}</span>}
      {hasWas && (
        <span className="mo-price__before">
          <span className="mo-sr-only">De </span>
          <s className="mo-price__was">{format.format(before)}</s>
          <span className="mo-sr-only"> por </span>
        </span>
      )}
      <span className="mo-price__now">
        <data className="mo-price__amount" value={now}>
          {format.formatToParts(now).map((part, index) => {
            const name = part.type === 'currency' ? 'currency' : part.type === 'decimal' || part.type === 'fraction' ? 'cents' : 'value';
            return (
              <span key={index} className={`mo-price__${name}`}>
                {part.value}
              </span>
            );
          })}
        </data>
        {period && (
          <span className="mo-price__period">
            <span aria-hidden="true">/</span>
            <span className="mo-sr-only"> por </span>
            {period}
          </span>
        )}
      </span>
      {discount && percent > 0 && (
        <span className="mo-price__discount">
          <span aria-hidden="true">−{percent}%</span>
          <span className="mo-sr-only">{percent}% de desconto</span>
        </span>
      )}
    </span>
  );
}

export type MeterTone = 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export interface MeterSegment {
  /** Identificador estável da parte. */
  id: string;
  /** Nome da parte, mostrado na legenda. */
  label: string;
  /** Quanto a parte usa do limite. */
  value: number;
  /** Cor da parte. Sem valor, segue a ordem das séries. */
  tone?: MeterTone;
}

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Limite da cota: o valor que enche a barra. */
  limit: number;
  /** Uso atual, quando a cota tem uma parte só. Ignorado quando há `segments`. */
  value?: number;
  /** Partes do uso; a soma é o uso atual. */
  segments?: MeterSegment[];
  /** Rótulo acima da barra. Sem ele, passe `aria-label`. */
  label?: string;
  /** Unidade depois dos números, como `GB` ou `%`. */
  unit?: string;
  /** Formata cada número no lugar do padrão (número do idioma + `unit`). */
  format?: (value: number) => string;
  /** Texto do valor no lugar do padrão ("72 de 100 GB"). */
  valueText?: string;
  /** Texto de apoio abaixo da barra. */
  helper?: ReactNode;
  /** Fração do limite em que o aviso começa (0,9 = 90%). Use 0 para não avisar antes do limite. */
  warnAt?: number;
  /** Cor da barra com `value`. Sem valor, muda sozinha para `warning` perto do limite e `danger` no limite. */
  tone?: MeterTone;
  /** Altura da barra: `sm` 4 px, `md` 8 px, `lg` 12 px. */
  size?: 'sm' | 'md' | 'lg';
  /** `stacked`: rótulo e valor acima da barra, legenda e aviso abaixo. `inline`: tudo em uma linha, para célula de tabela. */
  layout?: 'stacked' | 'inline';
  /** Mostra o valor ("72 de 100 GB"). */
  showValue?: boolean;
  /** Mostra a legenda das partes (só com `segments` e no layout `stacked`). */
  showLegend?: boolean;
  /** Cada item da legenda vira botão e chama esta função com a parte escolhida. */
  onSegmentSelect?: (segment: MeterSegment) => void;
  /** Idioma dos números. */
  locale?: string;
}

/** Quanto de um limite conhecido está em uso. Para progresso de tarefa, use Progress. */
export function Meter({
  limit,
  value = 0,
  segments,
  label,
  unit = '',
  format,
  valueText,
  helper,
  warnAt = 0.9,
  tone,
  size = 'md',
  layout = 'stacked',
  showValue = true,
  showLegend = true,
  onSegmentSelect,
  locale = 'pt-BR',
  className,
  'aria-label': ariaLabel,
  ...rest
}: MeterProps) {
  const labelId = useId();
  const used = segments ? segments.reduce((sum, part) => sum + part.value, 0) : value;
  const show = format ?? ((n: number) => `${n.toLocaleString(locale)}${unit ? ` ${unit}` : ''}`);
  const number = (n: number) => (format ? format(n) : n.toLocaleString(locale));
  const text = valueText ?? `${number(used)} de ${show(limit)}`;
  const over = used > limit;
  const full = used >= limit;
  const near = warnAt > 0 && used >= limit * warnAt;
  const state: 'danger' | 'warning' | null = full ? 'danger' : near ? 'warning' : null;
  const status = over ? `${show(used - limit)} acima do limite` : full ? 'Limite atingido' : near ? 'Perto do limite' : '';
  const width = (n: number) => `${Math.min(Math.max((n / (over ? used : limit)) * 100, 0), 100)}%`;
  const parts: MeterSegment[] = segments ?? [{ id: 'value', label: label ?? '', value, tone: tone ?? state ?? undefined }];
  const inline = layout === 'inline';

  return (
    <div className={cx('mo-meter', size !== 'md' && `mo-meter--${size}`, inline && 'mo-meter--inline', className)} {...rest}>
      {(label || showValue) && !inline && (
        <div className="mo-meter__header">
          {label && (
            <span className="mo-meter__label" id={labelId}>
              {label}
            </span>
          )}
          {showValue && <span className="mo-meter__value">{text}</span>}
        </div>
      )}
      {inline && label && (
        <span className="mo-meter__label" id={labelId}>
          {label}
        </span>
      )}
      <div
        className="mo-meter__bar"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={status ? `${text}. ${status}` : text}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel ?? 'Uso'}
      >
        <div className="mo-meter__track">
          {parts.map((part, index) => (
            <span key={part.id} className={cx('mo-meter__segment', `mo-meter__segment--${part.tone ?? (segments ? (index % 6) + 1 : 'brand')}`)} style={{ width: width(part.value) }} />
          ))}
        </div>
        {over && <span className="mo-meter__limit" style={{ insetInlineStart: width(limit) }} />}
      </div>
      {inline && showValue && <span className="mo-meter__value">{text}</span>}
      {segments && showLegend && !inline && (
        <ul className="mo-meter__legend">
          {segments.map((part, index) => {
            const content = (
              <>
                <span className={cx('mo-meter__swatch', `mo-meter__segment--${part.tone ?? (index % 6) + 1}`)} aria-hidden="true" />
                {part.label}
                <span className="mo-meter__legend-value">{show(part.value)}</span>
              </>
            );
            return (
              <li key={part.id} className="mo-meter__legend-item">
                {onSegmentSelect ? (
                  <button type="button" className="mo-meter__legend-button" onClick={() => onSegmentSelect(part)}>
                    {content}
                  </button>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
      {state && !inline && (
        <p className={cx('mo-meter__status', `mo-meter__status--${state}`)}>
          <Icon name={state === 'danger' ? 'error' : 'warning'} />
          {status}
        </p>
      )}
      {state && inline && <span className="mo-sr-only">{status}</span>}
      {helper && !inline && <p className="mo-meter__helper">{helper}</p>}
    </div>
  );
}

export interface SparklineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Valores, do mais antigo ao mais novo. Com menos de dois, nada é desenhado. */
  values: number[];
  /** Cor da linha. */
  tone?: 'brand' | 'neutral' | 'success' | 'danger';
  /** Preenche a área abaixo da linha. */
  area?: boolean;
  /** Descrição para o leitor de tela. Sem ela, o gráfico é decorativo. */
  label?: string;
}

/** Gráfico pequeno, sem eixo nem legenda, que mostra o caminho de um número. */
export function Sparkline({ values, tone = 'brand', area, label, className, ...rest }: SparklineProps) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const points = values.map((v, i) => [(i / (values.length - 1)) * 100, 22 - ((v - min) / span) * 20] as const);
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('');
  return (
    <span className={cx('mo-sparkline', tone !== 'brand' && `mo-sparkline--${tone}`, className)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...rest}>
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" focusable="false">
        {area && <path className="mo-sparkline__area" d={`${line}L100 24L0 24Z`} />}
        <path className="mo-sparkline__line" d={line} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

export type DataState = 'ready' | 'loading' | 'no-data' | 'no-results' | 'error' | 'no-access' | 'unavailable';

const STATE_TEXT: Record<Exclude<DataState, 'ready' | 'loading'>, string> = {
  'no-data': 'Sem dados',
  'no-results': 'Nada encontrado',
  error: 'Não foi possível carregar',
  'no-access': 'Sem acesso',
  unavailable: 'Indisponível',
};

export interface MetricProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** O que é medido ("Chamados abertos"). */
  label: string;
  /** O número. `number` é formatado no idioma; `string` aparece como veio; sem valor, um travessão. */
  value?: number | string | null;
  /** Unidade ao lado do número ("%", "ms"). */
  unit?: string;
  /** Formata o número do jeito da tela (moeda, casas decimais, abreviação). */
  format?: (value: number) => string;
  /** Variação em relação ao período anterior. `number` ganha sinal e `deltaUnit`; `string` aparece como veio. */
  delta?: number | string | null;
  /** Unidade da variação. */
  deltaUnit?: string;
  /** Sentido da variação. Sem ele, vem do sinal de `delta`. */
  trend?: 'up' | 'down' | 'flat';
  /** Quando a variação é boa: se o número sobe (`up`), se cai (`down`) ou nunca julgar (`neutral`). */
  goodWhen?: 'up' | 'down' | 'neutral';
  /** Com o que a variação compara ("vs. mês anterior"). */
  context?: string;
  /** Valores da tendência, do mais antigo ao mais novo. Com dois ou mais, desenha a linha. */
  series?: number[];
  /** Situação dos dados. */
  state?: DataState;
  /** Tamanho do número. */
  size?: 'sm' | 'md' | 'lg';
  /** Idioma dos números. */
  locale?: string;
  /** Número que rola até o valor. Desligue quando o número troca a todo instante. */
  animate?: boolean;
  /** Chamada quando a pessoa pede para tentar de novo, no estado `error`. */
  onRetry?: () => void;
}

/** Um indicador: rótulo, número, variação e tendência. Sem moldura: ponha dentro de um card ou de uma seção. */
export function Metric({
  label,
  value,
  unit,
  format,
  delta,
  deltaUnit = '%',
  trend,
  goodWhen = 'up',
  context,
  series,
  state = 'ready',
  size = 'md',
  locale = 'pt-BR',
  animate = true,
  onRetry,
  className,
  ...rest
}: MetricProps) {
  const labelId = useId();
  const numeric = typeof value === 'number';
  const rolling = useCountUp(numeric ? value : 0, { disabled: !animate || !numeric });
  const decimals = numeric ? (String(value).split('.')[1]?.length ?? 0) : 0;
  const shown = numeric ? (format ? format(rolling) : rolling.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })) : value;
  const direction = trend ?? (typeof delta === 'number' ? (delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat') : 'flat');
  const reading = goodWhen === 'neutral' || direction === 'flat' ? 'neutral' : direction === goodWhen ? 'good' : 'bad';
  const deltaText = typeof delta === 'number' ? `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta).toLocaleString(locale)}${deltaUnit}` : delta;
  const ready = state === 'ready';

  return (
    <div
      className={cx('mo-metric', size !== 'md' && `mo-metric--${size}`, className)}
      role="group"
      aria-labelledby={labelId}
      aria-busy={state === 'loading' || undefined}
      tabIndex={state === 'error' ? -1 : undefined}
      {...rest}
    >
      <p className="mo-metric__label" id={labelId}>
        {label}
      </p>
      {state === 'loading' && (
        <>
          <span className="mo-skeleton mo-skeleton--title" aria-hidden="true" />
          <span className="mo-sr-only">Carregando</span>
        </>
      )}
      {ready && (
        <p className="mo-metric__value">
          {value == null ? '—' : shown}
          {unit && value != null && <span className="mo-metric__unit">{unit}</span>}
        </p>
      )}
      {ready && (delta != null || context) && (
        <p className="mo-metric__delta">
          {delta != null && (
            <span className={cx('mo-metric__change', `mo-metric__change--${reading}`)}>
              {direction === 'flat' ? <span className="mo-metric__flat" aria-hidden="true" /> : <Icon name={direction === 'up' ? 'arrow-up' : 'arrow-down'} />}
              <span className="mo-sr-only">{direction === 'up' ? 'Subiu ' : direction === 'down' ? 'Caiu ' : 'Sem mudança '}</span>
              {deltaText}
              {reading !== 'neutral' && <span className="mo-sr-only">{reading === 'good' ? ', melhora' : ', piora'}</span>}
            </span>
          )}
          {context && <span className="mo-metric__context">{context}</span>}
        </p>
      )}
      {ready && series && series.length > 1 && <Sparkline className="mo-metric__spark" values={series} tone={reading === 'bad' ? 'danger' : reading === 'good' ? 'success' : 'neutral'} />}
      {!ready && state !== 'loading' && (
        <p className="mo-metric__message">
          {STATE_TEXT[state]}
          {state === 'error' && onRetry && (
            <button type="button" className="mo-metric__retry mo-link" onClick={onRetry}>
              Tentar de novo<span className="mo-sr-only">: {label}</span>
            </button>
          )}
        </p>
      )}
    </div>
  );
}

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Código exibido. */
  code: string;
  /** Linguagem mostrada no cabeçalho (`ts`, `html`, `bash`). */
  language?: string;
  /** Mostra o cabeçalho com a linguagem e o botão de copiar. */
  header?: boolean;
  /** Nome do botão de copiar. */
  copyLabel?: string;
  /** Texto anunciado depois de copiar. */
  copiedLabel?: string;
}

/** Trecho de código com linguagem e botão de copiar. */
export function CodeBlock({ code, language = '', header = true, copyLabel = 'Copiar código', copiedLabel = 'Copiado', className, ...rest }: CodeBlockProps) {
  const { copied, copy } = useClipboard();
  return (
    <div className={cx('mo-code', className)} {...rest}>
      {header && (
        <div className="mo-code__header">
          <span className="mo-code__language">{language}</span>
          <button type="button" className="mo-button mo-button--ghost mo-button--sm" aria-label={copyLabel} onClick={() => copy(code)}>
            <Icon name={copied ? 'check' : 'copy'} />
            <span aria-live="polite">{copied ? copiedLabel : 'Copiar'}</span>
          </button>
        </div>
      )}
      <pre className="mo-code__pre" tabIndex={0}>
        <code className={language ? `language-${language}` : undefined}>{code}</code>
      </pre>
    </div>
  );
}

export interface AvatarPerson {
  /** Identificador estável da pessoa. */
  id: string;
  /** Nome completo. Vira as iniciais quando não há foto. */
  name: string;
  /** Endereço da foto. */
  src?: string;
  /** Complemento lido junto do nome: papel, situação ("Aprovou"). */
  detail?: string;
}

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Pessoas do grupo, na ordem em que aparecem. */
  people: AvatarPerson[];
  /** O que o grupo reúne ("Aprovadores"). É o nome da lista para o leitor de tela. */
  label: string;
  /** Quantos avatares cabem, contando o "+N". Com 0, mostra todas. O mínimo é 2. */
  max?: number;
  /** Tamanho dos avatares. */
  size?: 'sm' | 'md' | 'lg';
  /** Cada pessoa vira um botão que chama esta função. */
  onPersonSelect?: (person: AvatarPerson) => void;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

function PersonAvatar({ person, size }: { person: AvatarPerson; size: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={cx('mo-avatar', size !== 'md' && `mo-avatar--${size}`)} aria-hidden="true">
      {person.src ? <img src={person.src} alt="" /> : initials(person.name)}
    </span>
  );
}

/** Pessoas ligadas a um item, em avatares sobrepostos, com "+N" para as que não cabem. */
export function AvatarGroup({ people, label, max = 5, size = 'md', onPersonSelect, className, ...rest }: AvatarGroupProps) {
  const limit = max === 0 ? people.length : Math.max(max, 2);
  const visible = people.length > limit ? people.slice(0, limit - 1) : people;
  const hidden = people.slice(visible.length);
  const full = (person: AvatarPerson) => (person.detail ? `${person.name}, ${person.detail}` : person.name);
  return (
    <div className={cx('mo-avatar-group', size !== 'md' && `mo-avatar-group--${size}`, className)} {...rest}>
      <ul className="mo-avatar-group__list" role="list" aria-label={label}>
        {visible.map((person) => (
          <li key={person.id} className="mo-avatar-group__item">
            {onPersonSelect ? (
              <button type="button" className="mo-avatar-group__button" title={full(person)} onClick={() => onPersonSelect(person)}>
                <PersonAvatar person={person} size={size} />
                <span className="mo-sr-only">{full(person)}</span>
              </button>
            ) : (
              <span className="mo-avatar-group__person" role="img" aria-label={full(person)} title={full(person)} tabIndex={0}>
                <PersonAvatar person={person} size={size} />
              </span>
            )}
          </li>
        ))}
        {hidden.length > 0 && (
          <li className="mo-avatar-group__item">
            <details className="mo-avatar-group__more-wrap">
              <summary className={cx('mo-avatar-group__more', 'mo-avatar', size !== 'md' && `mo-avatar--${size}`)}>
                <span aria-hidden="true">+{hidden.length}</span>
                <span className="mo-sr-only">
                  Mais {hidden.length} {hidden.length === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </summary>
              <ul className="mo-avatar-group__people" role="list" aria-label={`${label}: demais pessoas`}>
                {hidden.map((person) => (
                  <li key={person.id} className="mo-avatar-group__row">
                    <PersonAvatar person={person} size="sm" />
                    <span className="mo-avatar-group__text">
                      <span className="mo-avatar-group__name">{person.name}</span>
                      {person.detail && <span className="mo-avatar-group__detail">{person.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        )}
      </ul>
    </div>
  );
}

export interface ProseProps extends HTMLAttributes<HTMLElement> {
  /** Texto menor, para painel lateral e ajuda curta. */
  size?: 'md' | 'sm';
  /** Tira o limite de largura de leitura. */
  full?: boolean;
}

/** Estilo para texto corrido que vem pronto: títulos, parágrafos, listas, citações, código e tabelas. */
export function Prose({ size = 'md', full, className, ...rest }: ProseProps) {
  return <article className={cx('mo-prose', size === 'sm' && 'mo-prose--sm', full && 'mo-prose--full', className)} {...rest} />;
}

