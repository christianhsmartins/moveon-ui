import { useState } from 'react';
import { Button, DescriptionList, EventCalendar, HeaderContent, Section, SectionGroup, Status, formatDate, todayIso, type CalendarEvent } from '../../../../src/react';

const mes = todayIso().slice(0, 7);
const eventos: CalendarEvent[] = [
  { id: 'e1', title: 'Encontro da turma Aurora', start: `${mes}-04T09:00`, end: `${mes}-04T11:00`, status: 'Confirmado' },
  { id: 'e2', title: 'Semana de imersão', start: `${mes}-10`, end: `${mes}-12`, allDay: true, tone: 'success' },
  { id: 'e3', title: 'Prazo do módulo 2', start: `${mes}-11`, allDay: true, tone: 'warning' },
  { id: 'e4', title: 'Mentoria em grupo', start: `${mes}-18T14:00`, end: `${mes}-18T15:00`, tone: 'info', status: 'A confirmar' },
];

/** "04/12/2026 às 09:00", ou só a data quando o evento dura o dia inteiro. */
const quando = (evento: CalendarEvent) => formatDate(evento.start.slice(0, 10)) + (evento.allDay ? '' : ` às ${evento.start.slice(11, 16)}`);

export default function Calendario() {
  const [aberto, setAberto] = useState<CalendarEvent | null>(eventos[0] ?? null);
  return (
    <>
      <HeaderContent heading="Calendário" description="Encontros, prazos e mentorias do mês." />
      <SectionGroup columns="3fr 1fr">
        <Section variant="plain">
          {/* onRangeChange diz o período à mostra: é a hora de buscar os eventos na API. */}
          <EventCalendar events={eventos} onRangeChange={() => undefined} onEventOpen={setAberto} onEventCreate={() => undefined} />
        </Section>
        <Section title={aberto ? aberto.title : 'Evento'} aria-live="polite">
          {aberto ? (
            <>
              <DescriptionList layout="stacked" items={[{ term: 'Quando', value: quando(aberto) }, { term: 'Situação', value: <Status tone={aberto.status === 'Confirmado' ? 'success' : 'neutral'}>{aberto.status ?? 'Marcado'}</Status> }]} />
              <Button variant="secondary" size="sm">
                Editar evento
              </Button>
            </>
          ) : (
            <p className="mo-text-secondary">Abra um evento para ver os detalhes.</p>
          )}
        </Section>
      </SectionGroup>
    </>
  );
}
