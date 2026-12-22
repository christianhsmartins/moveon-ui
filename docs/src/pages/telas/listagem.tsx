import { useState } from 'react';
import { Button, DataTable, HeaderContent, Pagination, Section, TableToolbar, applyFilters, searchIn, sortBy, type FilterDefinition, type FilterValues, type SortRule } from '../../../../src/react';
import { colunasTurma, turmas } from './dados';

const filtros: FilterDefinition[] = [
  { id: 'status', label: 'Situação', path: 'status', type: 'select', options: [{ label: 'Ativa', value: 'ativa' }, { label: 'Pausada', value: 'pausada' }, { label: 'Encerrada', value: 'encerrada' }] },
];

export default function Listagem() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FilterValues>({});
  const [sort, setSort] = useState<readonly SortRule[]>([{ field: 'nome', direction: 'asc' }]);
  const [page, setPage] = useState(1);
  const size = 4;
  // No app, busca, filtros, ordenação e página vão para a API e a resposta traz o total.
  const found = sortBy(applyFilters(searchIn(turmas, search, ['nome', 'lider', 'codigo']), filtros, filters), sort);
  const current = Math.min(page, Math.max(Math.ceil(found.length / size), 1));
  const clear = () => {
    setSearch('');
    setFilters({});
  };

  return (
    <>
      <HeaderContent breadcrumb={[{ label: 'Início', href: '#' }, { label: 'Turmas' }]} heading="Turmas" description="Acompanhe o andamento de cada turma da jornada." actions={<Button>Criar turma</Button>} />
      <Section variant="plain">
        <DataTable
          label="Turmas"
          columns={colunasTurma}
          rows={found.slice((current - 1) * size, current * size)}
          rowId={(row) => row.id}
          rowLabel={(row) => row.nome}
          state={found.length ? 'ready' : 'no-results'}
          stateActions={() => (
            <Button variant="secondary" size="sm" onClick={clear}>
              Limpar filtros
            </Button>
          )}
          sort={sort}
          onSortChange={setSort}
          rowActions={[
            { id: 'abrir', label: 'Abrir', icon: 'external' },
            { id: 'pausar', label: 'Pausar', icon: 'pause' },
            { id: 'encerrar', label: 'Encerrar', icon: 'trash', danger: true },
          ]}
          toolbar={<TableToolbar searchLabel="Buscar turma" onSearchChange={setSearch} filters={filtros} filterValue={filters} onFilterValueChange={setFilters} count={found.length} total={turmas.length} />}
          footer={<Pagination page={current} onPageChange={setPage} pageSize={size} total={found.length} type="pages" />}
        />
      </Section>
    </>
  );
}
