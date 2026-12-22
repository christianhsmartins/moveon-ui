import { useState } from 'react';
import { Button, Checklist, EmptyState, HeaderContent, Icon, Link, Section, SectionGroup, type ChecklistStep } from '../../../../src/react';

export default function PrimeiroUso() {
  const [passos, setPassos] = useState<ChecklistStep[]>([
    { id: 'perfil', title: 'Complete seu perfil', description: 'Foto, cargo e área ajudam o time a reconhecer você.', action: 'Completar perfil', done: true },
    { id: 'turma', title: 'Crie a primeira turma', description: 'Dê um nome e escolha o formato dos encontros.', action: 'Criar turma' },
    { id: 'convites', title: 'Convide as pessoas', description: 'Cada pessoa recebe um convite por e-mail.', action: 'Convidar pessoas' },
  ]);
  return (
    <>
      <HeaderContent heading="Boas-vindas, Ana" description="Três passos para começar a primeira jornada." />
      <SectionGroup columns="2fr 1fr">
        <Section variant="plain">
          <Checklist heading="Primeiros passos" doneHeading="Tudo pronto" steps={passos} onStepAction={(passo) => setPassos((lista) => lista.map((item) => (item.id === passo.id ? { ...item, done: true } : item)))} />
        </Section>
        <Section title="Precisa de ajuda?" variant="subtle">
          <ul className="mo-list">
            <li className="mo-list__item">
              <Link href="#">Como criar uma turma</Link>
            </li>
            <li className="mo-list__item">
              <Link href="#">Como convidar pessoas</Link>
            </li>
            <li className="mo-list__item">
              <Link href="#">Falar com o suporte</Link>
            </li>
          </ul>
        </Section>
      </SectionGroup>
      <Section title="Turmas">
        <EmptyState icon={<Icon name="users" size={24} />} title="Você ainda não tem turmas" description="A primeira turma aparece aqui, com o andamento de cada pessoa." actions={<Button>Criar turma</Button>} />
      </Section>
    </>
  );
}
