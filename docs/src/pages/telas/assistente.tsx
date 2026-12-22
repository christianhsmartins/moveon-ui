import { useRef, useState } from 'react';
import { Button, ChoiceCard, DescriptionList, Field, HeaderContent, Input, Section, Stepper } from '../../../../src/react';

const etapas = [{ label: 'Turma' }, { label: 'Formato' }, { label: 'Revisão' }];

export default function Assistente() {
  const [etapa, setEtapa] = useState(0);
  const [nome, setNome] = useState('');
  const [formato, setFormato] = useState('ao-vivo');
  const [erro, setErro] = useState('');
  const titulo = useRef<HTMLDivElement>(null);

  // Continuar valida só a etapa aberta. Ao trocar de etapa, o foco vai para o topo dela.
  const ir = (proxima: number) => {
    if (proxima > etapa && etapa === 0 && !nome.trim()) {
      setErro('Informe o nome da turma.');
      document.getElementById('assistente-nome')?.focus();
      return;
    }
    setErro('');
    setEtapa(proxima);
    requestAnimationFrame(() => titulo.current?.focus());
  };

  return (
    <>
      <HeaderContent breadcrumb={[{ label: 'Turmas', href: '#' }, { label: 'Nova turma' }]} heading="Nova turma" />
      <Stepper steps={etapas} current={etapa} onStepClick={ir} label="Etapas da criação" />
      <div ref={titulo} tabIndex={-1} style={{ outline: 'none' }}>
        {etapa === 0 && (
          <Section title="Turma" description="Como ela aparece para as pessoas.">
            <Field label="Nome da turma" required error={erro}>
              <Input id="assistente-nome" value={nome} onChange={(event) => setNome(event.target.value)} />
            </Field>
          </Section>
        )}
        {etapa === 1 && (
          <Section title="Formato" description="Como os encontros acontecem.">
            <div className="mo-cluster" role="radiogroup" aria-label="Formato dos encontros">
              <ChoiceCard name="formato-assistente" value="ao-vivo" checked={formato === 'ao-vivo'} onChange={() => setFormato('ao-vivo')} title="Ao vivo" description="Encontros semanais por vídeo." />
              <ChoiceCard name="formato-assistente" value="gravado" checked={formato === 'gravado'} onChange={() => setFormato('gravado')} title="No seu ritmo" description="Aulas gravadas e um encontro por mês." />
            </div>
          </Section>
        )}
        {etapa === 2 && (
          <Section title="Revisão" description="Confira antes de criar.">
            <DescriptionList items={[{ term: 'Nome', value: nome }, { term: 'Formato', value: formato === 'ao-vivo' ? 'Ao vivo' : 'No seu ritmo' }]} />
          </Section>
        )}
      </div>
      <div className="mo-cluster mo-cluster--end">
        {etapa > 0 && (
          <Button variant="secondary" onClick={() => ir(etapa - 1)}>
            Voltar
          </Button>
        )}
        <Button onClick={() => (etapa < 2 ? ir(etapa + 1) : undefined)}>{etapa < 2 ? 'Continuar' : 'Criar turma'}</Button>
      </div>
    </>
  );
}
