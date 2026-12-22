// Dados de exemplo das telas. No app, vêm da API.
import type { TableColumn } from '../../../../src/react';

export interface Turma {
  id: string;
  nome: string;
  codigo: string;
  lider: string;
  cargo: string;
  status: 'ativa' | 'pausada' | 'encerrada';
  progresso: number;
  pessoas: number;
  inicio: string;
}

export const turmas: Turma[] = [
  { id: 't1', nome: 'Líderes de primeira viagem', codigo: 'LD-1042', lider: 'Ana Lima', cargo: 'Coordenadora', status: 'ativa', progresso: 72, pessoas: 18, inicio: '2026-10-05' },
  { id: 't2', nome: 'Gestão de times remotos', codigo: 'GR-2210', lider: 'Bruno Sá', cargo: 'Gerente', status: 'pausada', progresso: 35, pessoas: 9, inicio: '2026-11-12' },
  { id: 't3', nome: 'Feedback na prática', codigo: 'FB-0931', lider: 'Carla Nunes', cargo: 'Especialista', status: 'ativa', progresso: 100, pessoas: 24, inicio: '2026-08-20' },
  { id: 't4', nome: 'Metas do trimestre', codigo: 'MT-0417', lider: 'Diego Reis', cargo: 'Coordenador', status: 'encerrada', progresso: 100, pessoas: 12, inicio: '2026-06-01' },
  { id: 't5', nome: 'Primeiros 90 dias', codigo: 'PD-3305', lider: 'Elisa Prado', cargo: 'Gerente', status: 'ativa', progresso: 8, pessoas: 31, inicio: '2026-12-01' },
];

export const situacao = {
  tones: { ativa: 'success', pausada: 'warning' } as const,
  labels: { ativa: 'Ativa', pausada: 'Pausada', encerrada: 'Encerrada' },
};

export const colunasTurma: TableColumn<Turma>[] = [
  { id: 'nome', header: 'Turma', sortable: true, detail: (row) => row.codigo },
  { id: 'lider', header: 'Líder', type: 'person', detail: (row) => row.cargo },
  { id: 'status', header: 'Situação', type: 'status', tones: situacao.tones, labels: situacao.labels, sortable: true },
  { id: 'progresso', header: 'Progresso', type: 'progress' },
  { id: 'pessoas', header: 'Pessoas', type: 'number', sortable: true },
];

export const meses = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
