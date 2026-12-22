import { BarChart, BarList, ChartCard, Donut, Icon, Legend, LineChart, Segmented, iconNames } from '../../../../src/react';
import { componentPage, section, type Page } from '../model';

const meses = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const jornadas = [
  { id: 'iniciadas', label: 'Iniciadas', data: [42, 55, 61, 48, 73, 80] },
  { id: 'concluidas', label: 'Concluídas', data: [30, 38, 44, 41, 52, 66] },
];
const presenca = [
  { id: 'presenca', label: 'Presença', data: [82, 85, 79, null, 88, 91] },
  { id: 'entrega', label: 'Entregas no prazo', data: [64, 70, 72, 75, 71, 83] },
];
const areas = [
  { id: 'ops', label: 'Operações', value: 46 },
  { id: 'ven', label: 'Vendas', value: 31 },
  { id: 'pes', label: 'Pessoas', value: 18 },
  { id: 'fin', label: 'Finanças', value: 9 },
];

export const graficos: Page[] = [
  componentPage({
    slug: 'chart-card',
    title: 'Chart card',
    description: 'Moldura padrão de gráfico: título, o que é medido, ações, a área do gráfico e rodapé.',
    icon: 'layout',
    blocks: ['mo-chart', 'mo-chart-state'],
    components: ['ChartCard'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <ChartCard heading="Jornadas por mês" subtitle="Segundo semestre" footer="Atualizado hoje às 9h" actions={<Segmented label="Período" size="sm" defaultValue="6m" options={[{ id: '6m', label: '6 meses' }, { id: '12m', label: '12 meses' }]} />}>
            <BarChart label="Jornadas por mês" xLabel="Mês" categories={meses} series={jornadas} />
          </ChartCard>
        ),
      },
      {
        title: 'Estados',
        layout: 'grid',
        preview: (
          <>
            <ChartCard heading="Presença" state="loading" />
            <ChartCard heading="Presença" state="error" onRetry={() => undefined} />
            <ChartCard heading="Presença" state="no-data" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'bar-chart',
    title: 'Bar chart',
    description: 'Barras de pé com eixos, para comparar valores entre categorias.',
    icon: 'layout',
    blocks: ['mo-plot'],
    components: ['BarChart'],
    examples: [
      { title: 'Exemplo', layout: 'block', preview: <BarChart label="Jornadas por mês" xLabel="Mês" categories={meses} series={jornadas} /> },
      { title: 'Empilhado com linha de referência', layout: 'block', preview: <BarChart label="Jornadas por mês, empilhado" xLabel="Mês" stack size="sm" categories={meses} series={jornadas} thresholds={[{ label: 'Meta', value: 120 }]} /> },
    ],
    related: [['graficos/bar-list', 'Bar list', 'Ranking com nomes longos.'], ['graficos/line-chart', 'Line chart', 'Mudança ao longo do tempo.']],
  }),
  componentPage({
    slug: 'line-chart',
    title: 'Line chart',
    description: 'Linhas com eixos, para mostrar como um valor muda ao longo do tempo.',
    icon: 'motion',
    blocks: ['mo-plot'],
    components: ['LineChart'],
    examples: [
      { title: 'Exemplo', description: 'O buraco no dado de outubro interrompe a linha em vez de cair a zero.', layout: 'block', preview: <LineChart label="Presença e entregas" xLabel="Mês" unit="%" categories={meses} series={presenca} markers /> },
      { title: 'Área e curva', layout: 'block', preview: <LineChart label="Jornadas iniciadas" xLabel="Mês" size="sm" area smooth categories={meses} series={jornadas.slice(0, 1)} /> },
    ],
  }),
  componentPage({
    slug: 'donut',
    title: 'Donut',
    description: 'Partes de um todo num anel, com o total no centro e a legenda com valor e fração.',
    icon: 'radius',
    blocks: ['mo-donut'],
    components: ['Donut'],
    examples: [
      { title: 'Exemplo', layout: 'block', preview: <Donut label="Pessoas" segments={areas} /> },
      { title: 'Tamanhos e legenda embaixo', preview: <Donut label="Pessoas" size="sm" legend="bottom" segments={areas.slice(0, 3)} /> },
    ],
  }),
  componentPage({
    slug: 'bar-list',
    title: 'Bar list',
    description: 'Barras deitadas, do maior para o menor: o jeito mais preciso de comparar tamanhos.',
    icon: 'layout',
    blocks: ['mo-bar-list'],
    components: ['BarList'],
    examples: [
      { title: 'Exemplo', layout: 'block', preview: <BarList label="Pessoas por área" items={areas} showShare /> },
      { title: 'Em linha, com limite', layout: 'block', preview: <BarList label="Pessoas por área" layout="inline" limit={3} tone={3} items={areas} /> },
    ],
  }),
  componentPage({
    slug: 'legend',
    title: 'Legend',
    description: 'A marca na cor da série e o nome em texto, para a identidade nunca depender só da cor.',
    icon: 'palette',
    blocks: ['mo-legend'],
    components: ['Legend'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <Legend items={[{ id: 'a', label: 'Iniciadas' }, { id: 'b', label: 'Concluídas' }, { id: 'c', label: 'Pausadas' }]} />
            <Legend orientation="vertical" mark="line" items={[{ id: 'a', label: 'Presença', value: '91%' }, { id: 'b', label: 'Entregas no prazo', value: '83%' }]} />
          </>
        ),
      },
    ],
  }),
];

/** Página do conjunto de ícones, em Fundamentos. */
export const iconsPage: Page = {
  slug: 'icones',
  title: 'Ícones',
  description: 'Conjunto de ícones de traço do componente Icon.',
  icon: 'spark',
  meta: '.mo-icon',
  keywords: iconNames.join(' '),
  sections: [
    section(
      'Conjunto',
      'Ícones de traço em grade de 16, com espessura 1,5. A cor vem do texto em volta (currentColor). Decorativo por padrão; com label, vira imagem com nome.',
      <ul className="docs-icons">
        {iconNames.map((name) => (
          <li key={name}>
            <Icon name={name} size={24} />
            <code>{name}</code>
          </li>
        ))}
      </ul>,
    ),
    section(
      'Tamanhos',
      'De 12 a 32. Em botões e campos o tamanho já vem do componente.',
      <div className="docs-stage docs-stage--row">
        {([12, 16, 20, 24, 32] as const).map((size) => (
          <Icon key={size} name="calendar" size={size} />
        ))}
      </div>,
    ),
  ],
};
