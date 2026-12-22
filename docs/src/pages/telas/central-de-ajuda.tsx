import { useState } from 'react';
import { ArticleFeedback, Button, CardList, HeaderContent, HelpSearch, Link, Markdown, Section, type HelpResult } from '../../../../src/react';

const artigos: HelpResult[] = [
  { id: 'a1', title: 'Como criar uma turma', summary: 'Defina o nome, o formato e convide as pessoas.', category: 'turmas', href: '#' },
  { id: 'a2', title: 'Convidar pessoas para uma turma', summary: 'Envie o convite por e-mail ou compartilhe o link.', category: 'turmas', href: '#' },
  { id: 'a3', title: 'Acompanhar o progresso da jornada', summary: 'Veja o que cada pessoa concluiu e o que falta.', category: 'jornada', href: '#' },
];
const texto = `Para criar uma turma, abra **Turmas** e escolha **Criar turma**.

1. Dê um nome que as pessoas reconheçam.
2. Escolha o formato dos encontros.
3. Publique para enviar os convites.

> [!NOTE]
> Você pode mudar o formato até o primeiro encontro.`;

export default function CentralDeAjuda() {
  const [resultados, setResultados] = useState<HelpResult[] | null>(null);
  const [artigo, setArtigo] = useState<HelpResult | null>(null);
  const buscar = (termo: string) => setResultados(termo.trim() ? artigos.filter((item) => `${item.title} ${item.summary}`.toLowerCase().includes(termo.trim().toLowerCase())) : null);

  if (artigo) {
    return (
      <>
        <HeaderContent breadcrumb={[{ label: 'Ajuda', href: '#' }, { label: artigo.title }]} heading={artigo.title} description={artigo.summary} actions={<Button variant="secondary" onClick={() => setArtigo(null)}>Voltar para a ajuda</Button>} />
        <Section>
          <Markdown source={texto} headingStart={2} />
          <ArticleFeedback articleId={artigo.id} onFeedback={() => undefined} onEscalate={() => undefined} />
        </Section>
      </>
    );
  }
  return (
    <>
      <HeaderContent heading="Como podemos ajudar?" />
      <Section>
        <HelpSearch
          results={resultados}
          onQueryChange={buscar}
          suggestions={['turma', 'convidar', 'progresso']}
          categories={[{ id: 'turmas', label: 'Turmas' }, { id: 'jornada', label: 'Jornada' }]}
          onEscalate={() => undefined}
          onResultOpen={(resultado, event) => {
            event.preventDefault();
            setArtigo(resultado);
          }}
        />
      </Section>
      {resultados === null && (
        <Section title="Mais lidos" variant="plain">
          <CardList>
            {artigos.map((item) => (
              <li key={item.id} className="mo-card mo-card--subtle">
                <h3 className="mo-card__title">
                  <Link href="#" tone="neutral" onClick={(event) => (event.preventDefault(), setArtigo(item))}>
                    {item.title}
                  </Link>
                </h3>
                <p className="mo-card__description">{item.summary}</p>
              </li>
            ))}
          </CardList>
        </Section>
      )}
    </>
  );
}
