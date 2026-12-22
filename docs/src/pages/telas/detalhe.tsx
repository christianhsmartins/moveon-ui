import { ActionMenu, Badge, Button, ChartCard, DescriptionList, HeaderContent, LineChart, Meter, Section, SectionGroup, Status, Tab, TabList, TabPanel, Tabs, Timeline } from '../../../../src/react';
import { meses } from './dados';

export default function Detalhe() {
  return (
    <Tabs defaultValue="visao">
      <HeaderContent
        breadcrumb={[{ label: 'Início', href: '#' }, { label: 'Turmas', href: '#' }, { label: 'Líderes de primeira viagem' }]}
        heading="Líderes de primeira viagem"
        description="Turma LD-1042, conduzida por Ana Lima."
        tags={<Status tone="success">Ativa</Status>}
        details={[
          { term: 'Início', value: '05/10/2026' },
          { term: 'Pessoas', value: '18' },
          { term: 'Próximo encontro', value: 'Quinta, 14h' },
        ]}
        actions={
          <>
            <Button variant="secondary">Convidar pessoas</Button>
            <ActionMenu label="Mais ações da turma" items={[{ id: 'pausar', label: 'Pausar turma', icon: 'pause' }, { id: 'encerrar', label: 'Encerrar turma', icon: 'trash', danger: true }]} onSelect={() => undefined} />
          </>
        }
        tabs={
          <TabList variant="underline" aria-label="Assuntos da turma">
            <Tab value="visao">Visão geral</Tab>
            <Tab value="pessoas">Pessoas</Tab>
            <Tab value="historico">Histórico</Tab>
          </TabList>
        }
      />
      <TabPanel value="visao">
        <SectionGroup columns="2fr 1fr">
          <ChartCard heading="Presença e entregas" subtitle="Percentual por mês">
            <LineChart label="Presença e entregas" xLabel="Mês" unit="%" categories={meses} series={[{ id: 'presenca', label: 'Presença', data: [82, 85, 79, 84, 88, 91] }, { id: 'entregas', label: 'Entregas no prazo', data: [64, 70, 72, 75, 71, 83] }]} />
          </ChartCard>
          <Section title="Andamento">
            <Meter label="Jornada concluída" value={72} limit={100} unit="%" />
            <Meter label="Vagas ocupadas" value={18} limit={24} unit="vagas" helper="Restam 6 vagas." />
            <DescriptionList layout="stacked" items={[{ term: 'Facilitadora', value: 'Ana Lima' }, { term: 'Formato', value: <Badge>Ao vivo</Badge> }]} />
          </Section>
        </SectionGroup>
      </TabPanel>
      <TabPanel value="pessoas">
        <Section title="Pessoas" description="Quem participa desta turma.">
          <DescriptionList items={[{ term: 'Líderes', value: '14' }, { term: 'Mentoras e mentores', value: '4' }, { term: 'Convites pendentes', value: '2' }]} />
        </Section>
      </TabPanel>
      <TabPanel value="historico">
        <Section title="Histórico">
          <Timeline
            items={[
              { id: '1', title: 'Turma criada', time: '28/09 às 10:12', tone: 'success', icon: 'check' },
              { id: '2', title: 'Primeiro encontro', time: '05/10 às 14:00', description: '17 de 18 pessoas presentes.' },
              { id: '3', title: 'Checkpoint dos 30 dias', time: '04/11 às 10:00', tone: 'warning', description: 'Duas metas precisam de ajuste.' },
            ]}
          />
        </Section>
      </TabPanel>
    </Tabs>
  );
}
