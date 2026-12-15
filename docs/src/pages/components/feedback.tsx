import { useState } from 'react';
import { Alert, Button, Dialog, EmptyState, Progress, Skeleton, Spinner, Tooltip } from '../../../../src/react';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

function DialogDemo({ size }: { size?: 'sm' | 'lg' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {size ? `Abrir diálogo ${size}` : 'Abrir diálogo'}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size={size}
        title="Remover pessoa do projeto?"
        description="Ela perde o acesso à jornada. Essa ação não pode ser desfeita."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Remover
            </Button>
          </>
        }
      />
    </>
  );
}

const dialogCode = `
const [open, setOpen] = useState(false);

<Button variant="secondary" onClick={() => setOpen(true)}>Abrir diálogo</Button>

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Remover pessoa do projeto?"
  description="Ela perde o acesso à jornada. Essa ação não pode ser desfeita."
  footer={
    <>
      <Button variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
      <Button variant="danger" onClick={remover}>Remover</Button>
    </>
  }
/>`;

export const feedback: Page[] = [
  componentPage({
    slug: 'alert',
    title: 'Alert',
    description: 'Mensagem em destaque dentro da página.',
    icon: 'bell',
    blocks: ['mo-alert'],
    components: ['Alert'],
    parts: { content: 'Título e mensagem.', title: 'Título do aviso.', close: 'Botão de fechar.' },
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <Alert title="Jornada atualizada" role="note">
            Dois marcos novos foram adicionados à sua semana.
          </Alert>
        ),
      },
      {
        title: 'Tons',
        description: 'Perigo e atenção interrompem o leitor de tela (role="alert"). Os outros esperam a vez (role="status").',
        layout: 'stack',
        preview: (['info', 'success', 'warning', 'danger', 'ai'] as const).map((tone) => (
          <Alert key={tone} tone={tone} title={`Tom ${tone}`} role="note">
            Mensagem curta que explica o que aconteceu e o que fazer.
          </Alert>
        )),
      },
      {
        title: 'Com fechar',
        description: 'onClose mostra o botão de fechar.',
        layout: 'stack',
        preview: (
          <Alert tone="success" title="Alterações salvas" role="note" onClose={() => undefined}>
            Você pode continuar de onde parou.
          </Alert>
        ),
      },
      {
        title: 'Banner',
        description: 'banner ocupa a largura toda, sem cantos arredondados, para o topo da página.',
        layout: 'block',
        preview: (
          <Alert tone="warning" banner role="note">
            Manutenção programada para sábado, das 8h às 10h.
          </Alert>
        ),
      },
    ],
    usage: [
      ['Aviso ligado ao conteúdo da página', 'Alert.'],
      ['Confirmação rápida de uma ação', 'Toast.'],
      ['Decisão que bloqueia o fluxo', 'Dialog.'],
      ['Conteúdo gerado ou sugerido pela IA', 'Alert com tom ai.'],
    ],
    a11y: [
      ['Anúncio', 'danger e warning usam role="alert". info, success e ai usam role="status".'],
      ['Estático', 'Um aviso que já está na página ao carregar não precisa ser anunciado: passe role="note".'],
      ['Fechar', 'O botão tem nome acessível (closeLabel, "Fechar" por padrão).'],
      ['Cor', 'Título e texto explicam a situação: a cor não é o único sinal.'],
    ],
    related: [
      ['feedback/toast', 'Toast', 'Aviso temporário.'],
      ['feedback/dialog', 'Dialog', 'Decisão que bloqueia.'],
    ],
  }),

  componentPage({
    slug: 'toast',
    title: 'Toast',
    description: 'Aviso curto e temporário, que flutua sobre a página.',
    icon: 'bell',
    blocks: ['mo-toast', 'mo-toast-region'],
    parts: { 'mo-toast': 'O aviso. Reaproveita a estrutura do Alert.', 'mo-toast-region': 'Região fixa no canto da tela, onde os avisos empilham.' },
    examples: [
      {
        title: 'Exemplo',
        description: 'No app, os avisos ficam dentro de .mo-toast-region, que é fixa no canto inferior direito.',
        layout: 'stack',
        preview: (
          <div className="mo-toast mo-toast--success" role="status">
            Alterações salvas.
          </div>
        ),
        code: `
<div className="mo-toast-region" role="region" aria-label="Avisos" aria-live="polite">
  <div className="mo-toast mo-toast--success" role="status">Alterações salvas.</div>
</div>`,
      },
      {
        title: 'Tons',
        layout: 'stack',
        preview: (
          <>
            <div className="mo-toast" role="status">
              Neutro, sem tom.
            </div>
            {(['info', 'success', 'warning', 'danger'] as const).map((tone) => (
              <div key={tone} className={`mo-toast mo-toast--${tone}`} role="status">
                Tom {tone}.
              </div>
            ))}
          </>
        ),
      },
    ],
    usage: [
      ['Confirmar que uma ação deu certo', 'Toast.'],
      ['Erro que a pessoa precisa resolver', 'Alert perto do problema, ou mensagem no Field.'],
      ['Informação que não pode se perder', 'Alert ou Dialog: o toast some.'],
    ],
    a11y: [
      ['Região', '.mo-toast-region com aria-live="polite" fica sempre na página. Os avisos entram e saem de dentro dela.'],
      ['Tempo', 'Dê pelo menos 5 segundos e pause no hover e no foco.'],
      ['Ação', 'Não coloque no toast a única forma de desfazer algo.'],
    ],
    related: [['feedback/alert', 'Alert', 'Aviso fixo na página.']],
  }),

  componentPage({
    slug: 'tooltip',
    title: 'Tooltip',
    description: 'Dica curta que aparece no hover e no foco.',
    icon: 'chat',
    blocks: ['mo-tooltip'],
    components: ['Tooltip'],
    hooks: ['useTooltip'],
    parts: { 'mo-tooltip': 'Envolve o gatilho e a dica.', body: 'O texto da dica (role="tooltip").' },
    examples: [
      {
        title: 'Exemplo',
        minHeight: '6rem',
        preview: (
          <Tooltip content="Cria uma tarefa nova">
            <Button variant="secondary" iconOnly aria-label="Adicionar">
              <Icon name="plus" />
            </Button>
          </Tooltip>
        ),
      },
      {
        title: 'Posição',
        description: 'Acima do gatilho por padrão. placement="bottom" coloca abaixo.',
        minHeight: '6rem',
        preview: (
          <Tooltip content="Aparece abaixo" placement="bottom">
            <Button variant="secondary">Dica abaixo</Button>
          </Tooltip>
        ),
      },
    ],
    usage: [
      ['Nomear um botão só com ícone', 'Tooltip, junto com aria-label.'],
      ['Explicação necessária para usar o campo', 'Texto de ajuda do Field, sempre visível.'],
      ['Conteúdo com links ou botões', 'Não cabe em tooltip. Use um Dialog ou texto na página.'],
    ],
    a11y: [
      ['Ligação', 'O gatilho recebe aria-describedby apontando para a dica.'],
      ['Teclado', 'Aparece no foco do gatilho e some com Esc, sem tirar o foco.'],
      ['Ponteiro', 'Continua visível enquanto o ponteiro está sobre a dica (WCAG 1.4.13).'],
      ['Toque', 'Em telas de toque não há hover: nunca coloque na dica algo essencial.'],
    ],
    related: [['acoes/button', 'Button', 'Botões só com ícone pedem tooltip.']],
  }),

  componentPage({
    slug: 'dialog',
    title: 'Dialog',
    description: 'Janela que pede uma decisão antes de continuar.',
    icon: 'layers',
    blocks: ['mo-dialog'],
    components: ['Dialog'],
    hooks: ['useDialog'],
    parts: { header: 'Título, descrição e o botão de fechar.', heading: 'Título e descrição.', title: 'Título, que dá nome ao diálogo.', description: 'Texto de apoio.', body: 'Conteúdo.', footer: 'Ações.' },
    examples: [
      { title: 'Exemplo', preview: <DialogDemo />, code: dialogCode },
      {
        title: 'Tamanhos',
        description: 'md é o padrão.',
        preview: (
          <>
            <DialogDemo size="sm" />
            <DialogDemo size="lg" />
          </>
        ),
        code: `<Dialog size="sm" … />\n<Dialog size="lg" … />`,
      },
    ],
    usage: [
      ['Confirmar uma ação destrutiva', 'Dialog pequeno, com a ação danger.'],
      ['Formulário curto sem sair da página', 'Dialog.'],
      ['Aviso que não exige resposta', 'Alert ou Toast.'],
      ['Fluxo longo, com várias etapas', 'Uma página própria.'],
    ],
    a11y: [
      ['Elemento', '<dialog> nativo aberto com showModal(): o navegador prende o foco e torna o resto da página inerte.'],
      ['Nome', 'O título dá nome ao diálogo (aria-labelledby) e a descrição entra em aria-describedby.'],
      ['Teclado', 'Esc fecha. Ao fechar, o foco volta para quem abriu.'],
      ['Fundo', 'Clicar fora fecha. Passe closeOnBackdrop={false} quando houver dados não salvos.'],
    ],
    related: [
      ['feedback/alert', 'Alert', 'Aviso que não bloqueia.'],
      ['acoes/menu', 'Menu', 'Lista curta de ações.'],
    ],
  }),

  componentPage({
    slug: 'progress',
    title: 'Progress',
    description: 'Mostra quanto de uma tarefa ou jornada foi concluído.',
    icon: 'motion',
    blocks: ['mo-progress'],
    components: ['Progress'],
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: <Progress value={60} max={100} aria-label="Jornada concluída" /> },
      {
        title: 'Tamanhos',
        layout: 'stack',
        preview: (
          <>
            <Progress value={40} max={100} size="sm" aria-label="Progresso pequeno" />
            <Progress value={40} max={100} aria-label="Progresso médio" />
            <Progress value={40} max={100} size="lg" aria-label="Progresso grande" />
          </>
        ),
      },
      { title: 'Tom', layout: 'stack', preview: <Progress value={25} max={100} tone="accent" aria-label="Marcos concluídos" /> },
    ],
    usage: [
      ['Avanço com valor conhecido', 'Progress.'],
      ['Espera sem valor conhecido', 'Spinner.'],
      ['Conteúdo que ainda vai carregar', 'Skeleton.'],
    ],
    a11y: [
      ['Elemento', '<progress> nativo: o valor é anunciado como porcentagem.'],
      ['Nome', 'Exige aria-label ou aria-labelledby dizendo o que está em andamento.'],
    ],
    related: [
      ['feedback/spinner', 'Spinner', 'Espera sem valor.'],
      ['feedback/skeleton', 'Skeleton', 'Marcador de conteúdo.'],
    ],
  }),

  componentPage({
    slug: 'spinner',
    title: 'Spinner',
    description: 'Indica que algo está carregando.',
    icon: 'motion',
    blocks: ['mo-spinner'],
    components: ['Spinner'],
    examples: [
      { title: 'Exemplo', preview: <Spinner label="Carregando" /> },
      {
        title: 'Tamanhos',
        preview: (
          <>
            <Spinner size="sm" label="Carregando, pequeno" />
            <Spinner label="Carregando, médio" />
            <Spinner size="lg" label="Carregando, grande" />
          </>
        ),
      },
      {
        title: 'Tons',
        description: 'current herda a cor do texto ao redor, para usar dentro de botões e links.',
        preview: (
          <>
            <Spinner tone="brand" />
            <Spinner tone="neutral" />
            <Spinner tone="current" />
          </>
        ),
      },
    ],
    usage: [
      ['Espera curta, sem valor conhecido', 'Spinner.'],
      ['Botão que está processando', 'Button com loading.'],
      ['Página ou lista carregando', 'Skeleton.'],
    ],
    a11y: [
      ['Texto', 'label vira o texto lido pelo leitor de tela. Sem label o spinner é decorativo.'],
      ['Movimento', 'Com "reduzir movimento" ativo no sistema, a animação para.'],
    ],
    related: [
      ['feedback/progress', 'Progress', 'Avanço com valor.'],
      ['feedback/skeleton', 'Skeleton', 'Marcador de conteúdo.'],
    ],
  }),

  componentPage({
    slug: 'skeleton',
    title: 'Skeleton',
    description: 'Marca o lugar do conteúdo enquanto ele carrega.',
    icon: 'layout',
    blocks: ['mo-skeleton'],
    components: ['Skeleton'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <Skeleton shape="title" style={{ width: '10rem' }} />
            <Skeleton />
            <Skeleton style={{ width: '70%' }} />
          </>
        ),
      },
      {
        title: 'Formas',
        preview: (
          <>
            <Skeleton shape="circle" style={{ width: '3rem', height: '3rem' }} />
            <Skeleton shape="block" style={{ width: '12rem', height: '5rem' }} />
          </>
        ),
      },
    ],
    usage: [
      ['Carregar uma página ou lista cujo formato é conhecido', 'Skeleton no formato do conteúdo.'],
      ['Espera curta em um ponto da tela', 'Spinner.'],
    ],
    a11y: [
      ['Leitor de tela', 'O skeleton é decorativo. Marque o contêiner com aria-busy="true" enquanto carrega.'],
      ['Movimento', 'Com "reduzir movimento" ativo no sistema, a animação para.'],
    ],
    related: [['feedback/spinner', 'Spinner', 'Espera curta.']],
  }),

  componentPage({
    slug: 'empty-state',
    title: 'Empty state',
    description: 'Explica uma área vazia e sugere o próximo passo.',
    icon: 'inbox',
    blocks: ['mo-empty-state'],
    components: ['EmptyState'],
    parts: { media: 'Ícone ou ilustração.', text: 'Título e descrição.', title: 'O que está vazio.', description: 'Por que, e o que fazer.', actions: 'Ação sugerida.' },
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <EmptyState
            icon={<Icon name="inbox" />}
            title="Nenhuma prioridade para hoje"
            description="Quando o assistente sugerir algo, aparece aqui."
            actions={<Button variant="secondary">Ver a semana</Button>}
          />
        ),
      },
      {
        title: 'Só texto',
        layout: 'block',
        preview: <EmptyState title="Nenhum resultado" description="Tente outro termo de busca." />,
      },
    ],
    usage: [
      ['Lista, tabela ou seção sem itens', 'Empty state com o próximo passo.'],
      ['Busca sem resultado', 'Empty state só com texto.'],
      ['Erro ao carregar', 'Alert com tom danger e uma ação para tentar de novo.'],
    ],
    a11y: [
      ['Texto', 'O título diz o que está vazio. A descrição diz o que fazer.'],
      ['Ícone', 'Decorativo, escondido do leitor de tela.'],
    ],
    related: [['feedback/alert', 'Alert', 'Erros e avisos.']],
  }),
];
