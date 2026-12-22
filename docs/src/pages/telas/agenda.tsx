import { useState } from 'react';
import { Alert, HeaderContent, Schedule, Section, addDays, todayIso, type ScheduleItem } from '../../../../src/react';

const hoje = todayIso();
const recursos = [
  { id: 'aurora', label: 'Turma Aurora', description: '24 pessoas' },
  { id: 'boreal', label: 'Turma Boreal', description: '18 pessoas' },
  { id: 'mentoria', label: 'Mentorias', description: 'Individuais' },
];
const itens: ScheduleItem[] = [
  { id: 's1', resourceId: 'aurora', title: 'Encontro 3', start: `${hoje}T09:00`, end: `${hoje}T11:00`, taken: 24, capacity: 24, status: 'Confirmado' },
  { id: 's2', resourceId: 'aurora', title: 'Imersão', start: `${addDays(hoje, 1)}T08:00`, end: `${addDays(hoje, 2)}T18:00`, tone: 'success' },
  { id: 's3', resourceId: 'boreal', title: 'Encontro 1', start: `${hoje}T14:00`, end: `${hoje}T16:00`, taken: 12, capacity: 18, tone: 'info' },
  { id: 's4', resourceId: 'mentoria', title: 'Ana Prado', start: `${hoje}T10:00`, end: `${hoje}T11:00`, tone: 'neutral' },
];

export default function Agenda() {
  const [aviso, setAviso] = useState('');
  return (
    <>
      <HeaderContent heading="Agenda" description="O que está marcado em cada turma e onde há horário livre." />
      <Section variant="plain">
        {aviso && <Alert tone="info" title={aviso} onClose={() => setAviso('')} />}
        <Schedule
          resources={recursos}
          items={itens}
          resourceLabel="Turma"
          onRangeChange={() => undefined}
          onItemOpen={(item) => setAviso(`Aberto: ${item.title}`)}
          onSlotSelect={({ resource, start }) => setAviso(`Novo item em ${resource.label}, ${start.replace('T', ' às ')}`)}
        />
      </Section>
    </>
  );
}
