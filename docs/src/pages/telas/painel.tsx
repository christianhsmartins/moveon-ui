import { useState } from 'react';
import { BarChart, CardList, ChartCard, Donut, HeaderContent, Link, Meter, Metric, Section, SectionGroup, Segmented, Status } from '../../../../src/react';
import { meses } from './dados';

export default function Painel() {
  const [periodo, setPeriodo] = useState('6m');
  return (
    <>
      <HeaderContent heading="Início" description="Como as jornadas andaram no período." actions={<Segmented label="Período" value={periodo} onValueChange={setPeriodo} options={[{ id: '30d', label: '30 dias' }, { id: '6m', label: '6 meses' }, { id: '12m', label: '12 meses' }]} />} />
      <CardList min="13rem">
        <li className="mo-card mo-card--subtle">
          <Metric label="Jornadas concluídas" value={128} delta={12} deltaUnit="%" context="vs. período anterior" series={[80, 92, 88, 104, 117, 128]} />
        </li>
        <li className="mo-card mo-card--subtle">
          <Metric label="Presença média" value={87} unit="%" delta={3} deltaUnit="pts" context="vs. período anterior" />
        </li>
        <li className="mo-card mo-card--subtle">
          <Metric label="Turmas ativas" value={12} delta={0} context="sem mudança" />
        </li>
        <li className="mo-card mo-card--subtle">
          <Metric label="Metas em atraso" value={5} delta={-2} goodWhen="down" context="vs. período anterior" />
        </li>
      </CardList>
      <SectionGroup columns="2fr 1fr">
        <ChartCard heading="Jornadas por mês" subtitle="Iniciadas e concluídas">
          <BarChart label="Jornadas por mês" xLabel="Mês" categories={meses} series={[{ id: 'iniciadas', label: 'Iniciadas', data: [42, 55, 61, 48, 73, 80] }, { id: 'concluidas', label: 'Concluídas', data: [30, 38, 44, 41, 52, 66] }]} />
        </ChartCard>
        <ChartCard heading="Pessoas por área">
          <Donut label="Pessoas por área" legend="bottom" segments={[{ id: 'ops', label: 'Operações', value: 46 }, { id: 'ven', label: 'Vendas', value: 31 }, { id: 'pes', label: 'Pessoas', value: 18 }, { id: 'fin', label: 'Finanças', value: 9 }]} />
        </ChartCard>
      </SectionGroup>
      <SectionGroup>
        <Section title="Uso do plano">
          <Meter label="Pessoas na jornada" value={104} limit={120} unit="pessoas" warnAt={85} helper="Restam 16 lugares no plano." />
          <Meter label="Mentorias no mês" value={22} limit={40} unit="horas" />
        </Section>
        <Section title="Avisos" actions={<Link href="#">Ver todos</Link>}>
          <ul className="mo-list">
            <li className="mo-list__item">
              <Status tone="warning">Turma Boreal sem encontro marcado</Status>
            </li>
            <li className="mo-list__item">
              <Status tone="info">3 convites aguardam resposta</Status>
            </li>
            <li className="mo-list__item">
              <Status tone="success">Relatório de novembro pronto</Status>
            </li>
          </ul>
        </Section>
      </SectionGroup>
    </>
  );
}
