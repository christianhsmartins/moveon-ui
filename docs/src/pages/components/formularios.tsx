import { Button, Checkbox, Field, Input, Radio, Select, Switch, Textarea } from '../../../../src/react';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

export const formularios: Page[] = [
  componentPage({
    slug: 'input',
    title: 'Input',
    description: 'Campo de texto, área de texto e seleção, com rótulo, ajuda e erro.',
    icon: 'pencil',
    blocks: ['mo-field', 'mo-input', 'mo-fieldset'],
    components: ['Field', 'Input', 'Textarea', 'Select'],
    parts: {
      'mo-field': 'Liga rótulo, controle, ajuda e erro.',
      label: 'Rótulo do campo.',
      required: 'Marca de obrigatório ao lado do rótulo.',
      helper: 'Texto de ajuda, ligado por aria-describedby.',
      error: 'Mensagem de erro, anunciada por leitores de tela.',
      'mo-input': 'A caixa do campo. Vai direto no <input> ou em um invólucro com ícones.',
      control: 'O <input> dentro do invólucro com ícones.',
      'mo-fieldset': 'Grupo de opções com legenda.',
      options: 'Onde ficam as opções do grupo.',
    },
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Field label="E-mail" helper="Usamos só para avisos da jornada." required>
            <Input type="email" placeholder="voce@empresa.com" autoComplete="email" />
          </Field>
        ),
      },
      {
        title: 'Tamanhos',
        layout: 'stack',
        preview: (
          <>
            <Input size="sm" aria-label="Pequeno" placeholder="Pequeno" />
            <Input aria-label="Médio" placeholder="Médio" />
            <Input size="lg" aria-label="Grande" placeholder="Grande" />
          </>
        ),
      },
      {
        title: 'Estados',
        description: 'O erro vem do Field: ele aplica aria-invalid e liga a mensagem ao controle.',
        layout: 'stack',
        preview: (
          <>
            <Field label="CPF" error="Digite os 11 números do CPF.">
              <Input defaultValue="123" inputMode="numeric" />
            </Field>
            <Field label="Cargo">
              <Input readOnly defaultValue="Head de Produto" />
            </Field>
            <Field label="Matrícula">
              <Input disabled defaultValue="Indisponível" />
            </Field>
          </>
        ),
      },
      {
        title: 'Com ícones',
        layout: 'stack',
        preview: (
          <Field label="Buscar pessoa">
            <Input type="search" placeholder="Nome ou e-mail" iconStart={<Icon name="search" />} />
          </Field>
        ),
      },
      {
        title: 'Select',
        description: 'O <select> nativo com a mesma caixa do input.',
        layout: 'stack',
        preview: (
          <Field label="Área">
            <Select defaultValue="">
              <option value="" disabled>
                Escolha uma área
              </option>
              <option>Produto</option>
              <option>Operações</option>
            </Select>
          </Field>
        ),
      },
      {
        title: 'Textarea',
        layout: 'stack',
        preview: (
          <Field label="Observações" helper="Opcional.">
            <Textarea placeholder="Conte o que ficou combinado" />
          </Field>
        ),
      },
      {
        title: 'Em uso: formulário',
        layout: 'stack',
        preview: (
          <>
            <Field label="Nome completo" required>
              <Input autoComplete="name" />
            </Field>
            <Field label="Área">
              <Select defaultValue="Produto">
                <option>Produto</option>
                <option>Operações</option>
              </Select>
            </Field>
            <div className="docs-row docs-row--end">
              <Button variant="secondary">Cancelar</Button>
              <Button>Salvar</Button>
            </div>
          </>
        ),
      },
    ],
    usage: [
      ['Texto curto de uma linha', 'Input.'],
      ['Texto longo', 'Textarea.'],
      ['Escolher um valor de uma lista', 'Select.'],
      ['Ligar ou desligar uma preferência', 'Switch.'],
      ['Poucas opções visíveis', 'Radio ou Checkbox em um fieldset.'],
    ],
    a11y: [
      ['Rótulo', 'Todo campo tem rótulo visível. O Field liga o <label> ao controle por id.'],
      ['Ajuda e erro', 'Ligados por aria-describedby. O erro também aplica aria-invalid.'],
      ['Obrigatório', 'required marca o rótulo e o controle.'],
      ['Preenchimento automático', 'Passe autoComplete (name, email, tel) nos dados pessoais.'],
      ['Contraste', 'Borda do campo com 3:1 sobre o fundo nos dois temas.'],
    ],
    related: [
      ['formularios/checkbox', 'Checkbox', 'Marcar uma ou mais opções.'],
      ['formularios/switch', 'Switch', 'Ligar e desligar na hora.'],
      ['ia/ai-prompt', 'AI prompt', 'Pergunta para o assistente.'],
    ],
  }),

  componentPage({
    slug: 'checkbox',
    title: 'Checkbox',
    description: 'Marca uma ou mais opções de uma lista.',
    icon: 'check',
    blocks: ['mo-checkbox', 'mo-fieldset'],
    components: ['Checkbox'],
    parts: { 'mo-checkbox': 'O <label> que envolve o <input type="checkbox"> nativo.', 'mo-fieldset': 'Grupo de opções com legenda.', options: 'Onde ficam as opções do grupo.' },
    examples: [
      { title: 'Exemplo', preview: <Checkbox label="Receber resumo semanal" defaultChecked /> },
      {
        title: 'Estados',
        description: 'O estado vem do próprio <input>: :checked, :indeterminate, :disabled.',
        preview: (
          <>
            <Checkbox label="Desmarcado" />
            <Checkbox label="Marcado" defaultChecked />
            <Checkbox label="Parcial" indeterminate />
            <Checkbox label="Com erro" invalid />
            <Checkbox label="Desabilitado" disabled />
          </>
        ),
      },
      {
        title: 'Em uso: grupo de opções',
        description: 'O <fieldset> dá nome ao grupo com a <legend>.',
        layout: 'block',
        preview: (
          <fieldset className="mo-fieldset">
            <legend>Avisos por e-mail</legend>
            <div className="mo-fieldset__options">
              <Checkbox label="Novos marcos" defaultChecked />
              <Checkbox label="Lembretes de 1:1" defaultChecked />
              <Checkbox label="Resumo semanal" />
            </div>
          </fieldset>
        ),
      },
    ],
    usage: [
      ['Várias opções independentes', 'Checkbox.'],
      ['Apenas uma opção entre várias', 'Radio.'],
      ['Preferência que vale na hora, sem salvar', 'Switch.'],
    ],
    a11y: [
      ['Elemento', '<input type="checkbox"> nativo dentro do <label>: clicar no texto também marca.'],
      ['Teclado', 'Tab foca; Espaço alterna.'],
      ['Grupo', 'Use <fieldset> e <legend> quando houver mais de uma opção.'],
      ['Parcial', 'indeterminate é visual e anunciado como "misto".'],
    ],
    related: [
      ['formularios/radio', 'Radio', 'Uma opção entre várias.'],
      ['formularios/switch', 'Switch', 'Ligar e desligar.'],
    ],
  }),

  componentPage({
    slug: 'radio',
    title: 'Radio',
    description: 'Escolhe uma única opção de um grupo.',
    icon: 'check',
    blocks: ['mo-radio', 'mo-fieldset'],
    components: ['Radio'],
    parts: { 'mo-radio': 'O <label> que envolve o <input type="radio"> nativo.', 'mo-fieldset': 'Grupo de opções com legenda.', options: 'Onde ficam as opções do grupo.' },
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <fieldset className="mo-fieldset">
            <legend>Ritmo dos 1:1s</legend>
            <div className="mo-fieldset__options">
              <Radio name="ritmo" label="Semanal" defaultChecked />
              <Radio name="ritmo" label="Quinzenal" />
              <Radio name="ritmo" label="Mensal" />
            </div>
          </fieldset>
        ),
      },
      {
        title: 'Direção',
        description: 'mo-fieldset__options--horizontal coloca as opções lado a lado.',
        layout: 'block',
        preview: (
          <fieldset className="mo-fieldset">
            <legend>Formato</legend>
            <div className="mo-fieldset__options mo-fieldset__options--horizontal">
              <Radio name="formato" label="Presencial" defaultChecked />
              <Radio name="formato" label="Remoto" />
            </div>
          </fieldset>
        ),
      },
      {
        title: 'Estados',
        preview: (
          <>
            <Radio name="estado-a" label="Marcado" defaultChecked />
            <Radio name="estado-b" label="Com erro" invalid />
            <Radio name="estado-c" label="Desabilitado" disabled />
          </>
        ),
      },
    ],
    usage: [
      ['Uma opção entre duas a cinco, todas visíveis', 'Radio.'],
      ['Uma opção entre muitas', 'Select.'],
      ['Várias opções ao mesmo tempo', 'Checkbox.'],
    ],
    a11y: [
      ['Grupo', 'Os radios do mesmo grupo compartilham o atributo name e ficam em um <fieldset> com <legend>.'],
      ['Teclado', 'Tab entra no grupo; as setas trocam a opção.'],
      ['Padrão', 'Sempre que fizer sentido, deixe uma opção marcada.'],
    ],
    related: [
      ['formularios/checkbox', 'Checkbox', 'Várias opções.'],
      ['navegacao/tabs', 'Tabs', 'Controle segmentado para trocar de visão.'],
    ],
  }),

  componentPage({
    slug: 'switch',
    title: 'Switch',
    description: 'Liga e desliga uma preferência, com efeito imediato.',
    icon: 'check',
    blocks: ['mo-switch'],
    components: ['Switch'],
    examples: [
      { title: 'Exemplo', preview: <Switch label="Receber lembretes" defaultChecked /> },
      {
        title: 'Tamanhos',
        preview: (
          <>
            <Switch label="Médio" defaultChecked />
            <Switch label="Pequeno" size="sm" defaultChecked />
          </>
        ),
      },
      {
        title: 'Estados',
        preview: (
          <>
            <Switch label="Desligado" />
            <Switch label="Ligado" defaultChecked />
            <Switch label="Desabilitado" disabled />
          </>
        ),
      },
    ],
    usage: [
      ['Preferência que vale assim que muda', 'Switch.'],
      ['Opção que só vale depois de salvar o formulário', 'Checkbox.'],
    ],
    a11y: [
      ['Elemento', '<input type="checkbox" role="switch">: é anunciado como ligado ou desligado.'],
      ['Teclado', 'Tab foca; Espaço alterna.'],
      ['Rótulo', 'O texto descreve a preferência, não o estado ("Receber lembretes", e não "Ligado").'],
    ],
    related: [['formularios/checkbox', 'Checkbox', 'Opção confirmada ao salvar.']],
  }),
];
