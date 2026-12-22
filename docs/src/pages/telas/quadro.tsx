import { useState } from 'react';
import { Board, Button, FilterBar, HeaderContent, Section, toast, type BoardCardData } from '../../../../src/react';

const etapas = [
  { id: 'fila', title: 'A fazer' },
  { id: 'andamento', title: 'Em andamento', limit: 2 },
  { id: 'revisao', title: 'Em revisão' },
  { id: 'feito', title: 'Concluído' },
];
const inicio: BoardCardData[] = [
  { id: 'c1', columnId: 'fila', title: 'Roteiro do encontro 4', tag: 'Conteúdo', assignee: 'Lia Souza', due: 'até 12/01' },
  { id: 'c2', columnId: 'fila', title: 'Pesquisa de satisfação', tag: 'Pesquisa', assignee: 'Rui Matos' },
  { id: 'c3', columnId: 'andamento', title: 'Trilha de feedback', tag: 'Conteúdo', assignee: 'Ana Prado', due: 'até 08/01' },
  { id: 'c4', columnId: 'revisao', title: 'Guia do mentor', tag: 'Conteúdo', assignee: 'Caio Lima' },
];

export default function Quadro() {
  const [cartoes, setCartoes] = useState(inicio);
  const [busca, setBusca] = useState('');
  const visiveis = cartoes.filter((cartao) => cartao.title.toLowerCase().includes(busca.toLowerCase()));

  // A tela mostra o cartão na etapa nova e grava. Se a API recusar, devolve só esse cartão e avisa.
  const mover = (id: string, para: string, de: string) => {
    setCartoes((lista) => lista.map((item) => (item.id === id ? { ...item, columnId: para } : item)));
    if (para === 'feito' && de !== 'revisao') {
      setCartoes((lista) => lista.map((item) => (item.id === id ? { ...item, columnId: de } : item)));
      toast.show({ tone: 'danger', title: 'Não foi possível mover', description: 'O item precisa passar pela revisão antes de concluir.' });
    }
  };

  return (
    <>
      <HeaderContent heading="Produção da jornada" description="O que cada pessoa está preparando para a turma." actions={<Button>Novo item</Button>} />
      <Section variant="plain">
        <FilterBar filters={[]} value={{}} onValueChange={() => undefined} onSearchChange={setBusca} searchLabel="Buscar item" />
        <Board label="Produção da jornada" columns={etapas} cards={visiveis} emptyText={busca ? 'Nada encontrado' : 'Nada nesta etapa'} onCardMove={({ card, from, to }) => mover(card.id, to, from)} />
      </Section>
    </>
  );
}
