import { useState } from 'react';
import { Alert, Button, CardList, DescriptionList, EmptyState, FilterBar, HeaderContent, OfferCard, Price, Section, SectionGroup, applyFilters, searchIn, type FilterDefinition, type FilterValues, type Offer } from '../../../../src/react';

const ofertas: (Offer & { preco: number | null })[] = [
  { id: 'o1', name: 'Trilha de feedback', description: 'Seis aulas curtas e um roteiro de conversa para praticar com o time.', category: 'Trilha', status: 'Novo', price: 'Incluído no plano', preco: null, icon: 'message' },
  { id: 'o2', name: 'Mentoria individual', description: 'Uma hora por mês com uma pessoa mentora da sua área.', category: 'Mentoria', price: 'R$ 180,00 por mês', preco: 180, icon: 'users' },
  { id: 'o3', name: 'Oficina de escuta ativa', description: 'Encontro ao vivo de duas horas, com prática em duplas.', category: 'Oficina', price: 'R$ 90,00', preco: 90, icon: 'calendar' },
];
const filtros: FilterDefinition[] = [{ id: 'categoria', label: 'Categoria', path: 'category', type: 'select', options: ['Trilha', 'Mentoria', 'Oficina'].map((nome) => ({ label: nome, value: nome })) }];

export default function Vitrine() {
  const [busca, setBusca] = useState('');
  const [valores, setValores] = useState<FilterValues>({});
  const [aberta, setAberta] = useState(ofertas[1]?.id ?? '');
  const [contratada, setContratada] = useState('');
  const achadas = applyFilters(searchIn(ofertas, busca, ['name', 'description']), filtros, valores);
  const oferta = ofertas.find((item) => item.id === aberta);

  return (
    <>
      <HeaderContent heading="Para a sua jornada" description="Trilhas, mentorias e oficinas que você pode somar ao plano." />
      <SectionGroup columns="2fr 1fr">
        <Section variant="plain">
          <FilterBar filters={filtros} value={valores} onValueChange={setValores} onSearchChange={setBusca} searchLabel="Buscar oferta" />
          {achadas.length === 0 ? (
            <EmptyState title="Nenhuma oferta encontrada" description="Mude a busca ou limpe os filtros." actions={<Button variant="secondary" onClick={() => setValores({})}>Limpar filtros</Button>} />
          ) : (
            <CardList min="14rem">
              {achadas.map((item) => (
                <li key={item.id}>
                  <OfferCard offer={item} selected={item.id === aberta} onOfferOpen={(escolhida) => setAberta(escolhida.id)} />
                </li>
              ))}
            </CardList>
          )}
        </Section>
        {oferta && (
          <Section title={oferta.name} description={oferta.category} aria-live="polite">
            {oferta.preco === null ? <strong>Incluído no plano</strong> : <Price amount={oferta.preco} period={oferta.category === 'Mentoria' ? 'mês' : undefined} />}
            <DescriptionList layout="stacked" items={[{ term: 'O que é', value: oferta.description }, { term: 'Começa', value: 'Logo depois da contratação' }]} />
            {contratada === oferta.id ? <Alert tone="success" title="Oferta contratada" /> : <Button onClick={() => setContratada(oferta.id)}>{oferta.preco === null ? 'Ativar' : 'Contratar'}</Button>}
          </Section>
        )}
      </SectionGroup>
    </>
  );
}
