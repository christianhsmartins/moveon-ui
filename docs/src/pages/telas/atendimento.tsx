import { useState } from 'react';
import { Badge, Conversation, DescriptionList, HeaderContent, Link, Section, SectionGroup, Status, addDays, todayIso, type ConversationMessage } from '../../../../src/react';

const hoje = todayIso();
const inicio: ConversationMessage[] = [
  { id: 'm1', author: { id: 'ana', name: 'Ana Prado', role: 'Líder' }, text: 'Não consigo abrir o módulo 3 da jornada. Aparece como bloqueado.', sentAt: `${addDays(hoje, -1)}T16:42` },
  { id: 'm2', author: { id: 'eu', name: 'Rui Matos', role: 'Suporte' }, text: 'Oi, Ana. O módulo 3 abre depois do encontro de quinta. Vou confirmar a data.', sentAt: `${addDays(hoje, -1)}T17:05` },
  { id: 'm3', author: { id: 'eu', name: 'Rui Matos', role: 'Suporte' }, text: 'Facilitadora confirmou: liberar hoje às 14h.', sentAt: `${hoje}T09:10`, internal: true },
];

export default function Atendimento() {
  const [mensagens, setMensagens] = useState(inicio);
  const [resolvido, setResolvido] = useState(false);
  return (
    <>
      <HeaderContent breadcrumb={[{ label: 'Chamados', href: '#' }, { label: 'Módulo 3 bloqueado' }]} heading="Módulo 3 bloqueado" tags={<Status tone={resolvido ? 'success' : 'warning'}>{resolvido ? 'Resolvido' : 'Aguardando resposta'}</Status>} />
      <SectionGroup columns="2fr 1fr">
        <Section variant="plain">
          <Conversation
            userId="eu"
            internalNotes
            closed={resolvido}
            messages={mensagens}
            onSend={({ text, mode }) => setMensagens((lista) => [...lista, { id: `n${lista.length}`, author: { id: 'eu', name: 'Rui Matos' }, text, sentAt: new Date().toISOString().slice(0, 16), internal: mode === 'note' }])}
            onResolve={() => setResolvido(true)}
          />
        </Section>
        <div className="mo-stack">
          <Section title="Solicitante" headingLevel={3}>
            <DescriptionList layout="stacked" items={[{ term: 'Nome', value: 'Ana Prado' }, { term: 'Turma', value: <Link href="#">Líderes de primeira viagem</Link> }]} />
          </Section>
          <Section title="Chamado" headingLevel={3}>
            <DescriptionList layout="stacked" items={[{ term: 'Assunto', value: <Badge>Acesso ao conteúdo</Badge> }, { term: 'Aberto em', value: 'Ontem, 16:42' }, { term: 'Responsável', value: 'Rui Matos' }]} />
          </Section>
        </div>
      </SectionGroup>
    </>
  );
}
