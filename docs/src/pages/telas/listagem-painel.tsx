import { useState } from 'react';
import { Button, DataTable, DescriptionList, HeaderContent, Meter, Section, SectionGroup, Status } from '../../../../src/react';
import { colunasTurma, situacao, turmas } from './dados';

export default function ListagemPainel() {
  const [aberta, setAberta] = useState(turmas[0]?.id ?? '');
  const turma = turmas.find((item) => item.id === aberta);
  return (
    <>
      <HeaderContent heading="Turmas" description="Confira cada turma sem sair da lista." />
      <SectionGroup columns="3fr 2fr">
        <Section variant="plain">
          <DataTable
            label="Turmas"
            columns={colunasTurma.filter((coluna) => coluna.id !== 'progresso' && coluna.id !== 'pessoas')}
            rows={turmas}
            rowId={(row) => row.id}
            rowLabel={(row) => row.nome}
            rowActions={(row) => [{ id: 'ver', label: row.id === aberta ? 'Aberta' : 'Ver', icon: 'eye', disabled: row.id === aberta }]}
            maxActions={1}
            onRowAction={(_, row) => setAberta(row.id)}
          />
        </Section>
        {turma && (
          <Section title={turma.nome} description={turma.codigo} aria-live="polite" actions={<Button size="sm">Abrir turma</Button>}>
            <DescriptionList
              layout="stacked"
              items={[
                { term: 'Situação', value: <Status tone={turma.status === 'ativa' ? 'success' : turma.status === 'pausada' ? 'warning' : 'neutral'}>{situacao.labels[turma.status]}</Status> },
                { term: 'Líder', value: `${turma.lider}, ${turma.cargo}` },
                { term: 'Pessoas', value: turma.pessoas },
              ]}
            />
            <Meter label="Jornada concluída" value={turma.progresso} limit={100} unit="%" />
          </Section>
        )}
      </SectionGroup>
    </>
  );
}
