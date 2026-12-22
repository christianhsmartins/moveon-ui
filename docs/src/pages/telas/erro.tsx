import { useState } from 'react';
import { Button, CopyText, EmptyState, HeaderContent, Icon, Section, Segmented } from '../../../../src/react';

const casos = {
  '404': { heading: 'Página não encontrada', icon: 'search', title: 'Não achamos esta página', description: 'O endereço pode ter mudado ou a turma foi encerrada.', action: 'Ir para o início' },
  '403': { heading: 'Sem acesso', icon: 'lock', title: 'Você não tem acesso a esta turma', description: 'Peça o acesso a quem coordena a turma.', action: 'Pedir acesso' },
  '500': { heading: 'Serviço indisponível', icon: 'warning', title: 'Não foi possível carregar', description: 'O problema é nosso. Tente de novo em instantes.', action: 'Tentar de novo' },
} as const;

export default function Erro() {
  const [caso, setCaso] = useState<keyof typeof casos>('404');
  const atual = casos[caso];
  return (
    <>
      {/* O seletor é só da documentação: no app, cada caso é uma rota ou a resposta da API. */}
      <Segmented label="Caso" size="sm" value={caso} onValueChange={setCaso} options={[{ id: '404', label: 'Não encontrada' }, { id: '403', label: 'Sem acesso' }, { id: '500', label: 'Indisponível' }]} />
      <HeaderContent breadcrumb={[{ label: 'Início', href: '#' }, { label: atual.heading }]} heading={atual.heading} />
      <Section>
        <EmptyState
          icon={<Icon name={atual.icon} size={24} />}
          title={atual.title}
          description={atual.description}
          actions={
            <>
              <Button>{atual.action}</Button>
              <Button variant="secondary">Voltar</Button>
            </>
          }
        />
        {caso === '500' && <CopyText label="Código do erro" value="req-7f3a91c2" />}
      </Section>
    </>
  );
}
