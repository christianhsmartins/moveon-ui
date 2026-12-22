import { useState, type FormEvent } from 'react';
import { Alert, Button, ChoiceCard, DateField, DescriptionList, Field, HeaderContent, Input, Section, SectionGroup, Switch, Textarea } from '../../../../src/react';

export default function Formulario() {
  const [nome, setNome] = useState('');
  const [formato, setFormato] = useState('ao-vivo');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    // A validação aparece ao enviar e o foco vai para o primeiro campo com erro.
    if (!nome.trim()) {
      setErro('Informe o nome da turma.');
      document.getElementById('turma-nome')?.focus();
      return;
    }
    setErro('');
    setSalvando(true);
    setTimeout(() => setSalvando(false), 1200);
  };

  return (
    <form className="mo-stack mo-stack--lg" noValidate onSubmit={enviar}>
      <HeaderContent breadcrumb={[{ label: 'Início', href: '#' }, { label: 'Turmas', href: '#' }, { label: 'Nova turma' }]} heading="Nova turma" description="Defina o básico agora. Você pode ajustar depois." />
      <SectionGroup columns="2fr 1fr">
        <div className="mo-stack">
          <Section title="Identificação">
            <Field label="Nome da turma" required error={erro}>
              <Input id="turma-nome" value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Ex.: Líderes de primeira viagem" />
            </Field>
            <Field label="Objetivo" helper="Aparece no convite enviado às pessoas.">
              <Textarea placeholder="O que a turma vai desenvolver" />
            </Field>
          </Section>
          <Section title="Formato">
            <div className="mo-cluster" role="radiogroup" aria-label="Formato dos encontros">
              <ChoiceCard name="formato" value="ao-vivo" checked={formato === 'ao-vivo'} onChange={() => setFormato('ao-vivo')} title="Ao vivo" description="Encontros semanais por vídeo." />
              <ChoiceCard name="formato" value="gravado" checked={formato === 'gravado'} onChange={() => setFormato('gravado')} title="No seu ritmo" description="Aulas gravadas e um encontro por mês." />
            </div>
            <Field label="Início">
              <DateField />
            </Field>
            <Switch label="Enviar lembrete um dia antes de cada encontro" defaultChecked />
          </Section>
          <div className="mo-cluster mo-cluster--end">
            <Button type="button" variant="secondary">
              Cancelar
            </Button>
            <Button type="submit" loading={salvando}>
              Criar turma
            </Button>
          </div>
        </div>
        <Section title="Resumo" variant="subtle">
          <DescriptionList layout="stacked" items={[{ term: 'Nome', value: nome || 'Ainda sem nome' }, { term: 'Formato', value: formato === 'ao-vivo' ? 'Ao vivo' : 'No seu ritmo' }, { term: 'Vagas', value: '24' }]} />
          <Alert tone="info" title="As pessoas só recebem o convite depois que você publicar a turma." />
        </Section>
      </SectionGroup>
    </form>
  );
}
