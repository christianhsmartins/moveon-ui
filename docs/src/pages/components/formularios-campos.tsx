import { useState } from 'react';
import {
  Calendar,
  ChoiceCard,
  DateField,
  Dropdown,
  Field,
  FilterBar,
  Filters,
  MaskedInput,
  MultiInput,
  PasswordInput,
  PasswordStrength,
  PhoneField,
  Segmented,
  Slider,
  TimeField,
  ToggleGroup,
  Upload,
  addDays,
  todayIso,
  type FilterDefinition,
  type FilterValues,
  type UploadFile,
} from '../../../../src/react';
import { componentPage, type Page } from '../model';

const pessoas = [
  { nome: 'Ana Lima', area: 'Operações', status: 'ativo', concluido: 82, gestor: true },
  { nome: 'Bruno Sá', area: 'Vendas', status: 'pausado', concluido: 40, gestor: false },
  { nome: 'Carla Nunes', area: 'Operações', status: 'ativo', concluido: 100, gestor: true },
  { nome: 'Diego Reis', area: 'Pessoas', status: 'ativo', concluido: 15, gestor: false },
];

const filtros: FilterDefinition[] = [
  { id: 'nome', label: 'Nome', path: 'nome', placeholder: 'Parte do nome' },
  { id: 'area', label: 'Área', path: 'area', type: 'select', options: [{ label: 'Operações', value: 'Operações' }, { label: 'Vendas', value: 'Vendas' }, { label: 'Pessoas', value: 'Pessoas' }] },
  { id: 'minimo', label: 'Conclusão mínima (%)', path: 'concluido', type: 'number', condition: 'gte' },
  { id: 'gestor', label: 'Só gestores', path: 'gestor', type: 'boolean' },
];

function FiltersDemo() {
  const [result, setResult] = useState(pessoas);
  return (
    <div className="docs-stack">
      <Filters filters={filtros} items={pessoas} onResult={setResult} showCount />
      <ul className="mo-list">
        {result.map((pessoa) => (
          <li key={pessoa.nome} className="mo-list__item">
            {pessoa.nome} · {pessoa.area} · {pessoa.concluido}%
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterBarDemo() {
  const [value, setValue] = useState<FilterValues>({ area: 'Operações' });
  const [search, setSearch] = useState('');
  return (
    <div className="docs-stack">
      <FilterBar filters={filtros} value={value} onValueChange={setValue} onSearchChange={setSearch} searchLabel="Buscar pessoa" />
      <p className="mo-text-secondary">
        Busca: “{search}” · Filtros: {JSON.stringify(value)}
      </p>
    </div>
  );
}

function PasswordDemo() {
  const [value, setValue] = useState('');
  return (
    <div className="docs-stack" style={{ maxWidth: '24rem' }}>
      <Field label="Nova senha">
        <PasswordInput value={value} onChange={(event) => setValue(event.target.value)} generate onGenerate={setValue} autoComplete="new-password" />
      </Field>
      <PasswordStrength value={value} />
    </div>
  );
}

function UploadDemo() {
  const [files, setFiles] = useState<UploadFile[]>([{ id: 'a', name: 'plano-90-dias.pdf', size: 482_000, status: 'done' }]);
  return (
    <Upload
      rules="PDF ou imagem, até 5 MB"
      accept=".pdf,image/*"
      maxSize={5 * 1024 * 1024}
      multiple
      files={files}
      onFilesSelected={(list) => setFiles((value) => [...value, ...list.map((file, index) => ({ id: `${Date.now()}-${index}`, name: file.name, size: file.size, status: 'done' as const }))])}
      onFileRemove={(file) => setFiles((value) => value.filter((item) => item.id !== file.id))}
    />
  );
}

const hoje = todayIso();

export const formulariosCampos: Page[] = [
  componentPage({
    slug: 'segmented',
    title: 'Segmented control',
    description: 'Troca entre poucas visões do mesmo conteúdo, com uma opção sempre ativa.',
    icon: 'layout',
    blocks: ['mo-segmented'],
    components: ['Segmented'],
    examples: [
      {
        title: 'Exemplo',
        preview: <Segmented label="Visualização" defaultValue="lista" options={[{ id: 'lista', label: 'Lista' }, { id: 'quadro', label: 'Quadro' }, { id: 'agenda', label: 'Agenda' }]} />,
      },
      {
        title: 'Com contagem e tamanhos',
        layout: 'stack',
        preview: (
          <>
            <Segmented label="Situação" size="sm" defaultValue="abertas" options={[{ id: 'abertas', label: 'Abertas', count: 12 }, { id: 'feitas', label: 'Feitas', count: 48 }]} />
            <Segmented label="Período" block defaultValue="semana" options={[{ id: 'dia', label: 'Dia' }, { id: 'semana', label: 'Semana' }, { id: 'mes', label: 'Mês' }]} />
          </>
        ),
      },
    ],
    related: [['navegacao/tabs', 'Tabs', 'Quando cada opção tem um painel próprio de conteúdo.'], ['formularios/toggle-group', 'Toggle group', 'Quando mais de uma opção pode ficar ligada.']],
  }),
  componentPage({
    slug: 'toggle-group',
    title: 'Toggle group',
    description: 'Opções que ligam e desligam de forma independente.',
    icon: 'layout',
    blocks: ['mo-toggle-group', 'mo-toggle'],
    components: ['ToggleGroup'],
    examples: [
      {
        title: 'Exemplo',
        preview: <ToggleGroup label="Dias de encontro" defaultValue={['seg', 'qua']} options={[{ id: 'seg', label: 'Seg' }, { id: 'ter', label: 'Ter' }, { id: 'qua', label: 'Qua' }, { id: 'qui', label: 'Qui' }, { id: 'sex', label: 'Sex' }]} />,
      },
    ],
  }),
  componentPage({
    slug: 'choice-card',
    title: 'Choice card',
    description: 'Opção de escolha em formato de cartão, com título, descrição e mídia.',
    icon: 'layout',
    blocks: ['mo-choice-card'],
    components: ['ChoiceCard'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'grid',
        preview: (
          <>
            <ChoiceCard name="ritmo" value="leve" defaultChecked title="Ritmo leve" description="Um encontro por semana, 30 minutos." />
            <ChoiceCard name="ritmo" value="intenso" title="Ritmo intenso" description="Três encontros por semana, 45 minutos." />
          </>
        ),
      },
      {
        title: 'Múltipla escolha',
        layout: 'grid',
        preview: (
          <>
            <ChoiceCard type="checkbox" name="temas" value="feedback" defaultChecked title="Feedback" description="Conversas difíceis e reconhecimento." />
            <ChoiceCard type="checkbox" name="temas" value="metas" title="Metas" description="Combinados do trimestre." />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'password',
    title: 'Password',
    description: 'Campo de senha com mostrar e esconder, gerador e medidor de força.',
    icon: 'pencil',
    blocks: ['mo-input', 'mo-password-strength'],
    components: ['PasswordInput', 'PasswordStrength'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <PasswordDemo />,
        code: `const [value, setValue] = useState('');

<Field label="Nova senha">
  <PasswordInput value={value} onChange={(event) => setValue(event.target.value)} generate onGenerate={setValue} autoComplete="new-password" />
</Field>
<PasswordStrength value={value} />`,
      },
    ],
  }),
  componentPage({
    slug: 'mask',
    title: 'Mask',
    description: 'Campo que formata enquanto a pessoa digita: CPF, CNPJ, CEP, telefone ou um padrão próprio.',
    icon: 'pencil',
    blocks: ['mo-input'],
    components: ['MaskedInput'],
    hooks: ['useMask'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <div className="docs-stack" style={{ maxWidth: '20rem' }}>
            <Field label="CPF">
              <MaskedInput mask="cpf" placeholder="000.000.000-00" />
            </Field>
            <Field label="CEP">
              <MaskedInput mask="cep" placeholder="00000-000" />
            </Field>
            <Field label="Código da turma" helper="Duas letras e quatro números.">
              <MaskedInput mask="SS-0000" uppercase placeholder="AB-1234" />
            </Field>
          </div>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'multi-input',
    title: 'Multi input',
    description: 'Vários valores no mesmo campo, cada um como uma etiqueta que sai no X.',
    icon: 'pencil',
    blocks: ['mo-multi-input'],
    components: ['MultiInput'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Field label="Habilidades" helper="Enter ou vírgula adiciona. Backspace remove a última.">
            <MultiInput defaultValues={['Escuta', 'Delegação']} placeholder="Adicionar habilidade" max={6} />
          </Field>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'slider',
    title: 'Slider',
    description: 'Escolha de um número ou de um intervalo arrastando ou pelo teclado.',
    icon: 'ruler',
    blocks: ['mo-slider'],
    components: ['Slider'],
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: <Slider label="Horas por semana" defaultValue={4} min={1} max={10} unit="h" /> },
      { title: 'Intervalo', layout: 'stack', preview: <Slider label="Tamanho do time" defaultValue={[5, 12]} min={1} max={30} /> },
    ],
  }),
  componentPage({
    slug: 'dropdown',
    title: 'Dropdown',
    description: 'Lista de opções com busca, grupos e seleção única ou múltipla.',
    icon: 'menu',
    blocks: ['mo-dropdown'],
    components: ['Dropdown'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        minHeight: '18rem',
        preview: (
          <Dropdown
            label="Área"
            placeholder="Escolha uma área"
            style={{ maxWidth: '20rem' }}
            options={[
              { value: 'ops', label: 'Operações' },
              { value: 'ven', label: 'Vendas' },
              { value: 'pes', label: 'Pessoas' },
              { value: 'fin', label: 'Finanças', disabled: true },
            ]}
          />
        ),
      },
      {
        title: 'Busca, grupos e vários valores',
        layout: 'stack',
        minHeight: '20rem',
        preview: (
          <Dropdown
            label="Trilhas"
            multiple
            searchable
            clearable
            defaultValue={['fb']}
            style={{ maxWidth: '24rem' }}
            options={[
              { value: 'fb', label: 'Feedback', group: 'Pessoas' },
              { value: 'dl', label: 'Delegação', group: 'Pessoas' },
              { value: 'mt', label: 'Metas', group: 'Resultado', description: 'Combinados do trimestre' },
              { value: 'in', label: 'Indicadores', group: 'Resultado' },
            ]}
          />
        ),
      },
    ],
    related: [['formularios/input', 'Select', 'Lista nativa, para poucas opções sem busca.']],
  }),
  componentPage({
    slug: 'calendar',
    title: 'Calendar',
    description: 'Mês em grade para escolher um dia ou um intervalo.',
    icon: 'layout',
    blocks: ['mo-calendar'],
    components: ['Calendar'],
    examples: [
      { title: 'Exemplo', preview: <Calendar defaultValue={hoje} /> },
      { title: 'Intervalo com limite', preview: <Calendar range defaultValue={{ start: hoje, end: addDays(hoje, 4) }} min={addDays(hoje, -10)} max={addDays(hoje, 40)} /> },
    ],
  }),
  componentPage({
    slug: 'date-field',
    title: 'Date field',
    description: 'Campo de data com digitação mascarada e calendário.',
    icon: 'pencil',
    blocks: ['mo-date-field'],
    components: ['DateField'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        minHeight: '26rem',
        preview: (
          <Field label="Início da jornada">
            <DateField defaultValue={hoje} clearable />
          </Field>
        ),
      },
      {
        title: 'Intervalo com atalhos',
        layout: 'stack',
        minHeight: '26rem',
        preview: (
          <Field label="Período">
            <DateField
              range
              presets={[
                { label: 'Últimos 7 dias', value: { start: addDays(hoje, -6), end: hoje } },
                { label: 'Últimos 30 dias', value: { start: addDays(hoje, -29), end: hoje } },
              ]}
            />
          </Field>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'time-field',
    title: 'Time field',
    description: 'Campo de hora com digitação mascarada e lista de horas e minutos.',
    icon: 'pencil',
    blocks: ['mo-time-field'],
    components: ['TimeField'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        minHeight: '20rem',
        preview: (
          <Field label="Horário do encontro">
            <TimeField defaultValue="09:30" step={15} />
          </Field>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'phone-field',
    title: 'Phone field',
    description: 'Telefone com país e máscara, entregue no formato internacional.',
    icon: 'pencil',
    blocks: ['mo-phone-field'],
    components: ['PhoneField'],
    examples: [{ title: 'Exemplo', layout: 'stack', preview: <PhoneField label="Celular" helper="Usado só para lembretes dos encontros." style={{ maxWidth: '24rem' }} /> }],
  }),
  componentPage({
    slug: 'upload',
    title: 'Upload',
    description: 'Envio de arquivos por clique, arrastar ou colar, com a lista do que foi enviado.',
    icon: 'download',
    blocks: ['mo-upload'],
    components: ['Upload'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <UploadDemo />,
        code: `const [files, setFiles] = useState<UploadFile[]>([]);

<Upload
  rules="PDF ou imagem, até 5 MB"
  accept=".pdf,image/*"
  maxSize={5 * 1024 * 1024}
  multiple
  files={files}
  onFilesSelected={(list) => enviar(list)}
  onFileRemove={(file) => remover(file)}
/>`,
      },
    ],
  }),
  componentPage({
    slug: 'filters',
    title: 'Filters',
    description: 'Barra de filtros com layout fixo: a tela descreve os filtros e recebe a lista filtrada.',
    icon: 'search',
    blocks: ['mo-filters'],
    components: ['Filters'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <FiltersDemo />,
        code: `const filtros: FilterDefinition[] = [
  { id: 'nome', label: 'Nome', path: 'nome' },
  { id: 'area', label: 'Área', path: 'area', type: 'select', options: [{ label: 'Operações', value: 'Operações' }] },
  { id: 'minimo', label: 'Conclusão mínima (%)', path: 'concluido', type: 'number', condition: 'gte' },
  { id: 'gestor', label: 'Só gestores', path: 'gestor', type: 'boolean' },
];

<Filters filters={filtros} items={pessoas} onResult={setResult} showCount />`,
      },
    ],
    related: [['formularios/filter-bar', 'Filter bar', 'Busca e filtros em uma linha, para o topo de uma lista.']],
  }),
  componentPage({
    slug: 'filter-bar',
    title: 'Filter bar',
    description: 'Busca e filtros em uma linha, com um chip para cada filtro em uso.',
    icon: 'search',
    blocks: ['mo-filter-bar'],
    components: ['FilterBar'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        minHeight: '22rem',
        preview: <FilterBarDemo />,
        code: `const [value, setValue] = useState<FilterValues>({ area: 'Operações' });

<FilterBar filters={filtros} value={value} onValueChange={setValue} onSearchChange={buscar} searchLabel="Buscar pessoa" />`,
      },
    ],
  }),
];
