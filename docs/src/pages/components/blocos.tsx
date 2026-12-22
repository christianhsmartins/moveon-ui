import { useState } from 'react';
import {
  Activity,
  ActivityItem,
  ArticleFeedback,
  Board,
  CodeEditor,
  Conversation,
  EventCalendar,
  EventItem,
  HelpSearch,
  Markdown,
  Message,
  OfferCard,
  Schedule,
  ScheduleBar,
  addDays,
  todayIso,
  type ActivityTask,
  type BoardCardData,
  type CalendarEvent,
  type ConversationMessage,
  type HelpResult,
  type ScheduleItem,
} from '../../../../src/react';
import { componentPage, type Page } from '../model';

const hoje = todayIso();
const mes = hoje.slice(0, 7);

// ------------------------------------------------------------------ atividade

const tarefas: ActivityTask[] = [
  { id: 'exportar', title: 'Exportação das turmas', status: 'running', progress: 62, detail: '8 de 13 arquivos', cancelable: true },
  { id: 'importar', title: 'Importação de participantes', status: 'queued', cancelable: true },
  { id: 'relatorio', title: 'Relatório do trimestre', status: 'done', actionLabel: 'Baixar' },
  { id: 'convites', title: 'Envio de convites', status: 'error', detail: '3 endereços recusados' },
];

function ActivityDemo() {
  const [items, setItems] = useState(tarefas);
  const patch = (id: string, change: Partial<ActivityTask>) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...change } : item)));
  return (
    <Activity
      collapsible
      items={items}
      onItemCancel={(item) => patch(item.id, { status: 'canceled', detail: undefined })}
      onRetry={(item) => patch(item.id, { status: 'running', progress: 10, detail: undefined })}
      onDismiss={(item) => setItems((list) => list.filter((other) => other.id !== item.id))}
      onClear={(done) => setItems((list) => list.filter((item) => !done.includes(item)))}
      style={{ width: 'min(100%, 34rem)' }}
    />
  );
}

// ------------------------------------------------------------------ ajuda

const artigos: HelpResult[] = [
  { id: 'a1', title: 'Como criar uma turma', summary: 'Defina o nome, o período e convide os participantes.', category: 'turmas', href: '#' },
  { id: 'a2', title: 'Convidar participantes para uma turma', summary: 'Envie o convite por e-mail ou compartilhe o link.', category: 'turmas', href: '#' },
  { id: 'a3', title: 'Acompanhar o progresso da jornada', summary: 'Veja o que cada pessoa concluiu e o que falta.', category: 'jornada', href: '#' },
  { id: 'a4', title: 'Emitir o certificado', summary: 'O certificado fica disponível quando a jornada termina.', category: 'jornada', href: '#' },
];

function HelpDemo() {
  const [results, setResults] = useState<HelpResult[] | null>(null);
  const search = (query: string) => {
    const wanted = query.trim().toLowerCase();
    setResults(wanted ? artigos.filter((item) => `${item.title} ${item.summary}`.toLowerCase().includes(wanted)) : null);
  };
  return (
    <HelpSearch
      results={results}
      onQueryChange={search}
      suggestions={['turma', 'certificado', 'progresso']}
      categories={[
        { id: 'turmas', label: 'Turmas' },
        { id: 'jornada', label: 'Jornada' },
      ]}
      onEscalate={() => undefined}
      onResultOpen={(_, event) => event.preventDefault()}
      style={{ width: '100%' }}
    />
  );
}

// ------------------------------------------------------------------ conversa

const mensagens: ConversationMessage[] = [
  { id: 'm1', author: { id: 'ana', name: 'Ana Prado', role: 'Líder' }, text: 'Não consigo abrir o módulo 3 da jornada. Aparece como bloqueado.', sentAt: `${addDays(hoje, -1)}T16:42` },
  { id: 'm2', author: { id: 'eu', name: 'Rui Matos', role: 'Suporte' }, text: 'Oi, Ana. O módulo 3 abre depois do encontro de quinta. Vou confirmar a data com a facilitadora.', sentAt: `${addDays(hoje, -1)}T17:05` },
  { id: 'm3', author: { id: 'eu', name: 'Rui Matos', role: 'Suporte' }, text: 'Facilitadora confirmou: liberar hoje às 14h.', sentAt: `${hoje}T09:10`, internal: true },
  { id: 'm4', author: { id: 'ana', name: 'Ana Prado', role: 'Líder' }, text: 'Obrigada! Segue o print da tela.', sentAt: `${hoje}T09:32`, attachments: [{ id: 'f1', name: 'modulo-3.png', size: '212 KB' }] },
];

function ConversationDemo() {
  const [messages, setMessages] = useState(mensagens);
  return (
    <Conversation
      userId="eu"
      internalNotes
      messages={messages}
      onSend={({ text, mode }) => setMessages((list) => [...list, { id: `n${list.length}`, author: { id: 'eu', name: 'Rui Matos' }, text, sentAt: new Date().toISOString().slice(0, 16), internal: mode === 'note' }])}
      onResolve={() => undefined}
      onAttachmentOpen={(_, event) => event.preventDefault()}
      style={{ width: '100%' }}
    />
  );
}

// ------------------------------------------------------------------ quadro

const etapas = [
  { id: 'fila', title: 'A fazer' },
  { id: 'andamento', title: 'Em andamento', limit: 2 },
  { id: 'revisao', title: 'Em revisão' },
  { id: 'feito', title: 'Concluído' },
];
const cartoes: BoardCardData[] = [
  { id: 'c1', columnId: 'fila', title: 'Roteiro do encontro 4', tag: 'Conteúdo', assignee: 'Lia Souza', due: 'até 12/01' },
  { id: 'c2', columnId: 'fila', title: 'Pesquisa de satisfação', tag: 'Pesquisa', assignee: 'Rui Matos' },
  { id: 'c3', columnId: 'andamento', title: 'Trilha de feedback', tag: 'Conteúdo', assignee: 'Ana Prado', due: 'até 08/01' },
  { id: 'c4', columnId: 'andamento', title: 'Convites da turma de março', tag: 'Turma', assignee: 'Lia Souza' },
  { id: 'c5', columnId: 'revisao', title: 'Guia do mentor', tag: 'Conteúdo', assignee: 'Caio Lima' },
];

function BoardDemo() {
  const [cards, setCards] = useState(cartoes);
  return <Board label="Produção da jornada" columns={etapas} cards={cards} onCardMove={({ card, to }) => setCards((list) => list.map((item) => (item.id === card.id ? { ...item, columnId: to } : item)))} style={{ width: '100%' }} />;
}

// ------------------------------------------------------------------ calendário e agenda

const eventos: CalendarEvent[] = [
  { id: 'e1', title: 'Encontro da turma Aurora', start: `${mes}-04T09:00`, end: `${mes}-04T11:00`, tone: 'brand', status: 'Confirmado' },
  { id: 'e2', title: 'Mentoria em grupo', start: `${mes}-04T14:00`, end: `${mes}-04T15:00`, tone: 'info' },
  { id: 'e3', title: 'Semana de imersão', start: `${mes}-10`, end: `${mes}-12`, allDay: true, tone: 'success' },
  { id: 'e4', title: 'Prazo do módulo 2', start: `${mes}-11`, allDay: true, tone: 'warning' },
  { id: 'e5', title: 'Encontro da turma Boreal', start: `${mes}-11T10:00`, end: `${mes}-11T12:00`, tone: 'brand' },
  { id: 'e6', title: 'Roda de conversa', start: `${mes}-11T15:00`, end: `${mes}-11T16:00`, tone: 'neutral' },
  { id: 'e7', title: 'Devolutiva individual', start: `${mes}-11T17:00`, end: `${mes}-11T17:30`, tone: 'info' },
  { id: 'e8', title: 'Formatura da turma Aurora', start: `${mes}-22T19:00`, end: `${mes}-22T21:00`, tone: 'success', status: 'Lotado' },
];

function CalendarDemo() {
  const [aberto, setAberto] = useState('');
  return (
    <div className="docs-stack" style={{ width: '100%' }}>
      <EventCalendar events={eventos} onEventOpen={(event) => setAberto(event.title)} onEventCreate={() => undefined} />
      <p className="mo-text-secondary" role="status">
        {aberto ? `Aberto: ${aberto}` : 'Abra um evento para ver o aviso.'}
      </p>
    </div>
  );
}

const salas = [
  { id: 'aurora', label: 'Turma Aurora', description: '24 pessoas' },
  { id: 'boreal', label: 'Turma Boreal', description: '18 pessoas' },
  { id: 'mentoria', label: 'Mentorias', description: 'Individuais' },
];
const marcados: ScheduleItem[] = [
  { id: 's1', resourceId: 'aurora', title: 'Encontro 3', start: `${hoje}T09:00`, end: `${hoje}T11:00`, taken: 24, capacity: 24, status: 'Confirmado' },
  { id: 's2', resourceId: 'aurora', title: 'Imersão', start: `${addDays(hoje, 1)}T08:00`, end: `${addDays(hoje, 2)}T18:00`, tone: 'success' },
  { id: 's3', resourceId: 'boreal', title: 'Encontro 1', start: `${hoje}T14:00`, end: `${hoje}T16:00`, taken: 12, capacity: 18, tone: 'info' },
  { id: 's4', resourceId: 'mentoria', title: 'Ana Prado', start: `${hoje}T10:00`, end: `${hoje}T11:00`, tone: 'neutral' },
  { id: 's5', resourceId: 'mentoria', title: 'Caio Lima', start: `${hoje}T10:30`, end: `${hoje}T11:30`, tone: 'warning', status: 'A confirmar' },
];

// ------------------------------------------------------------------ código e markdown

const antes = `jornada:\n  nome: Liderança 90\n  encontros: 6\n  certificado: false`;
const depois = `jornada:\n  nome: Liderança 90\n  encontros: 8\n  certificado: true\n  mentoria: mensal`;

function EditorDemo() {
  const [value, setValue] = useState(depois);
  return (
    <div className="docs-stack" style={{ width: '100%' }}>
      <CodeEditor label="Configuração da jornada" language="yaml" value={value} onValueChange={setValue} rows={6} />
    </div>
  );
}

const texto = `---
titulo: Guia do mentor
versao: 2
---

# Guia do mentor

Como conduzir a **primeira conversa** com a pessoa mentorada.

> [!TIP]
> Comece ouvindo. A primeira conversa é para entender o momento da pessoa.

## Antes do encontro

- [x] Ler o perfil da pessoa
- [ ] Combinar o horário
- [ ] Separar três perguntas abertas

## Roteiro

| Etapa | Tempo | Objetivo |
| :-- | --: | :-- |
| Abertura | 10 min | Criar confiança |
| Escuta | 30 min | Entender o contexto |
| Combinados | 10 min | Definir o próximo passo |

\`\`\`txt
O que você quer levar deste encontro?
\`\`\`
`;

export const blocos: Page[] = [
  componentPage({
    slug: 'activity',
    title: 'Activity',
    description: 'Painel com as tarefas longas da pessoa: situação e andamento de cada uma, com cancelar, tentar de novo e dispensar.',
    icon: 'layers',
    blocks: ['mo-activity', 'mo-activity-item'],
    components: ['Activity'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: <ActivityDemo />,
        code: `const [items, setItems] = useState<ActivityTask[]>(tarefas);

<Activity
  collapsible
  items={items}
  onItemCancel={(item) => cancelar(item.id)}
  onRetry={(item) => tentarDeNovo(item.id)}
  onDismiss={(item) => setItems((list) => list.filter((other) => other.id !== item.id))}
  onClear={(done) => setItems((list) => list.filter((item) => !done.includes(item)))}
/>`,
      },
    ],
    related: [['blocos/activity-item', 'Activity item', 'Uma tarefa só, fora do painel.'], ['feedback/toaster', 'Toaster', 'Aviso curto de que a tarefa terminou.']],
  }),
  componentPage({
    slug: 'activity-item',
    title: 'Activity item',
    description: 'Uma tarefa longa: ícone da situação, nome, detalhe, barra de andamento e os botões que ela tem.',
    icon: 'layers',
    blocks: ['mo-activity-item'],
    components: ['ActivityItem'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <ActivityItem item={{ id: 'a', title: 'Exportação das turmas', status: 'running', progress: 40, detail: '5 de 13 arquivos' }} onCancel={() => undefined} style={{ width: 'min(100%, 34rem)' }} />
            <ActivityItem item={{ id: 'b', title: 'Relatório do trimestre', status: 'done', actionLabel: 'Baixar' }} onDismiss={() => undefined} style={{ width: 'min(100%, 34rem)' }} />
            <ActivityItem item={{ id: 'c', title: 'Envio de convites', status: 'error', detail: '3 endereços recusados' }} onRetry={() => undefined} onDismiss={() => undefined} style={{ width: 'min(100%, 34rem)' }} />
          </>
        ),
        code: `<ActivityItem item={{ id: 'a', title: 'Exportação das turmas', status: 'running', progress: 40, detail: '5 de 13 arquivos' }} onCancel={cancelar} />
<ActivityItem item={{ id: 'b', title: 'Relatório do trimestre', status: 'done', actionLabel: 'Baixar' }} onOpen={baixar} onDismiss={dispensar} />
<ActivityItem item={{ id: 'c', title: 'Envio de convites', status: 'error', detail: '3 endereços recusados' }} onRetry={tentarDeNovo} onDismiss={dispensar} />`,
      },
    ],
    related: [['blocos/activity', 'Activity', 'O painel com todas as tarefas.']],
  }),
  componentPage({
    slug: 'offer-card',
    title: 'Offer card',
    description: 'Card de uma oferta da vitrine: nome, o que faz, categoria, situação, preço e ações. O card inteiro leva à oferta.',
    icon: 'layers',
    blocks: ['mo-offer-card'],
    components: ['OfferCard'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'grid',
        preview: (
          <>
            <OfferCard offer={{ id: 'o1', name: 'Trilha de feedback', description: 'Seis aulas curtas e um roteiro de conversa para praticar com o time.', category: 'Trilha', status: 'Novo', price: 'Incluído no plano', href: '#', icon: 'message' }} actions={[{ id: 'ativar', label: 'Ativar' }]} onOfferOpen={(_, event) => event.preventDefault()} />
            <OfferCard offer={{ id: 'o2', name: 'Mentoria individual', description: 'Uma hora por mês com uma pessoa mentora da sua área.', category: 'Mentoria', price: 'R$ 180,00 por mês', href: '#', icon: 'users' }} selected actions={[{ id: 'contratar', label: 'Contratar' }]} onOfferOpen={(_, event) => event.preventDefault()} />
            <OfferCard offer={null} />
          </>
        ),
        code: `<OfferCard
  offer={{ id: 'o1', name: 'Trilha de feedback', description: 'Seis aulas curtas e um roteiro de conversa.', category: 'Trilha', status: 'Novo', price: 'Incluído no plano', href: '/ofertas/o1' }}
  actions={[{ id: 'ativar', label: 'Ativar' }]}
  onAction={(action, offer) => ativar(offer.id)}
/>

{/* Enquanto a lista carrega */}
<OfferCard offer={null} />`,
      },
      {
        title: 'Em linha',
        description: 'Para listas: o preço e as ações vão para o fim da linha.',
        layout: 'block',
        preview: <OfferCard layout="row" offer={{ id: 'o3', name: 'Oficina de escuta ativa', description: 'Encontro ao vivo de duas horas.', category: 'Oficina', price: 'R$ 90,00', href: '#', icon: 'calendar' }} actions={[{ id: 'inscrever', label: 'Inscrever' }]} onOfferOpen={(_, event) => event.preventDefault()} />,
      },
    ],
    related: [['conteudo/card', 'Card', 'Bloco de conteúdo sem o desenho de oferta.'], ['conteudo/price', 'Price', 'O preço com período e desconto.']],
  }),
  componentPage({
    slug: 'help-search',
    title: 'Help search',
    description: 'Busca da central de ajuda: a caixa, as buscas sugeridas e os artigos encontrados, com filtro por categoria e o caminho para abrir um chamado.',
    icon: 'search',
    blocks: ['mo-help-search'],
    components: ['HelpSearch'],
    examples: [
      {
        title: 'Exemplo',
        description: 'Busque por "turma" ou escolha uma sugestão. A tela faz a busca e devolve os resultados.',
        layout: 'block',
        preview: <HelpDemo />,
        code: `const [results, setResults] = useState<HelpResult[] | null>(null);

<HelpSearch
  results={results}
  onQueryChange={(query) => buscar(query).then(setResults)}
  suggestions={['turma', 'certificado', 'progresso']}
  categories={[{ id: 'turmas', label: 'Turmas' }, { id: 'jornada', label: 'Jornada' }]}
  onEscalate={(query) => abrirChamado(query)}
/>`,
      },
    ],
    related: [['blocos/article-feedback', 'Article feedback', 'A avaliação no fim do artigo.'], ['formularios/filter-bar', 'Filter bar', 'Busca e filtros de uma lista de dados.']],
  }),
  componentPage({
    slug: 'article-feedback',
    title: 'Article feedback',
    description: 'Avaliação no fim de um artigo de ajuda: "Este artigo foi útil?", com o agradecimento e, no Não, os motivos e um comentário.',
    icon: 'chat',
    blocks: ['mo-article-feedback'],
    components: ['ArticleFeedback'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: <ArticleFeedback articleId="como-criar-turma" onFeedback={() => undefined} onEscalate={() => undefined} />,
        code: `<ArticleFeedback articleId="como-criar-turma" onFeedback={(feedback) => gravar(feedback)} onEscalate={() => abrirChamado()} />`,
      },
    ],
    related: [['blocos/help-search', 'Help search', 'A busca que leva ao artigo.']],
  }),
  componentPage({
    slug: 'conversation',
    title: 'Conversation',
    description: 'As mensagens de um atendimento, em ordem, com o campo para responder: notas internas, anexos e "Enviar e resolver".',
    icon: 'chat',
    blocks: ['mo-conversation', 'mo-message'],
    components: ['Conversation'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: <ConversationDemo />,
        code: `const [messages, setMessages] = useState<ConversationMessage[]>(mensagens);

<Conversation
  userId="eu"
  internalNotes
  messages={messages}
  onSend={({ text, mode }) => gravar(text, mode).then((nova) => setMessages((list) => [...list, nova]))}
  onResolve={({ text }) => resolver(text)}
/>`,
      },
    ],
    related: [['blocos/message', 'Message', 'Uma mensagem só.'], ['ia/chat', 'Chat', 'A conversa com o assistente de IA.']],
  }),
  componentPage({
    slug: 'message',
    title: 'Message',
    description: 'Uma mensagem: avatar, quem escreveu, hora, o texto num balão, os anexos e a situação do envio.',
    icon: 'chat',
    blocks: ['mo-message'],
    components: ['Message'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <Message message={mensagens[0] ?? null} style={{ width: '100%' }} />
            <Message own message={{ id: 'x', author: { id: 'eu', name: 'Rui Matos' }, text: 'Já estou vendo isso para você.', sentAt: `${hoje}T10:02`, status: 'failed' }} onRetry={() => undefined} style={{ width: '100%' }} />
            <Message message={mensagens[2] ?? null} style={{ width: '100%' }} />
          </>
        ),
        code: `<Message message={mensagem} />
<Message own message={{ ...minha, status: 'failed' }} onRetry={enviarDeNovo} />
<Message message={{ ...nota, internal: true }} />`,
      },
    ],
    related: [['blocos/conversation', 'Conversation', 'A lista de mensagens com o campo de resposta.']],
  }),
  componentPage({
    slug: 'board',
    title: 'Board',
    description: 'Quadro: os itens em colunas, uma por etapa. A pessoa muda um item de etapa arrastando o cartão ou pelo menu da alça.',
    icon: 'layout',
    blocks: ['mo-board', 'mo-board-card'],
    components: ['Board'],
    examples: [
      {
        title: 'Exemplo',
        description: 'Arraste um cartão ou use a alça: Enter abre o menu com as etapas. "Em andamento" tem limite de 2.',
        layout: 'block',
        minHeight: '22rem',
        preview: <BoardDemo />,
        code: `const [cards, setCards] = useState<BoardCardData[]>(cartoes);

<Board
  label="Produção da jornada"
  columns={[{ id: 'fila', title: 'A fazer' }, { id: 'andamento', title: 'Em andamento', limit: 2 }, { id: 'feito', title: 'Concluído' }]}
  cards={cards}
  onCardMove={({ card, to }) => setCards((list) => list.map((item) => (item.id === card.id ? { ...item, columnId: to } : item)))}
  onCardOpen={(card) => abrir(card.id)}
/>`,
      },
    ],
    related: [['conteudo/sortable-list', 'Sortable list', 'Reordenar itens de uma lista só.'], ['conteudo/data-table', 'Data table', 'Muitos itens para comparar por coluna.']],
  }),
  componentPage({
    slug: 'event-calendar',
    title: 'Event calendar',
    description: 'Calendário com eventos: o mês em grade, com os eventos dentro de cada dia, ou em lista. Em área estreita vira lista.',
    icon: 'layout',
    blocks: ['mo-event-calendar', 'mo-event'],
    components: ['EventCalendar'],
    examples: [
      {
        title: 'Exemplo',
        description: 'As setas andam pelos dias; ao passar da ponta, trocam de mês. O dia 11 tem mais eventos do que cabe: "+N mais" abre a lista do dia.',
        layout: 'block',
        preview: <CalendarDemo />,
        code: `<EventCalendar
  events={eventos}
  loading={buscando}
  onRangeChange={({ start, end }) => buscar(start, end)}
  onEventOpen={(event) => abrir(event.id)}
  onEventCreate={(day) => agendar(day)}
/>`,
      },
    ],
    related: [['blocos/event', 'Event', 'A linha e a etiqueta de um evento.'], ['blocos/schedule', 'Schedule', 'Recursos em linhas e tempo na horizontal.'], ['formularios/calendar', 'Calendar', 'Escolher uma data, sem eventos.']],
  }),
  componentPage({
    slug: 'event',
    title: 'Event',
    description: 'Um evento de calendário: o ponto na cor do tom, quando acontece, o título e a situação. É um link ou um botão.',
    icon: 'layout',
    blocks: ['mo-event'],
    components: ['EventItem'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <EventItem event={{ id: 'a', title: 'Encontro da turma Aurora', start: `${hoje}T09:00`, end: `${hoje}T11:00`, status: 'Confirmado' }} />
            <EventItem event={{ id: 'b', title: 'Prazo do módulo 2', start: hoje, allDay: true, tone: 'warning' }} />
            <div style={{ width: '12rem' }}>
              <EventItem layout="chip" event={{ id: 'c', title: 'Mentoria em grupo', start: `${hoje}T14:00`, tone: 'info' }} />
              <EventItem layout="chip" event={{ id: 'd', title: 'Semana de imersão', start: hoje, end: addDays(hoje, 2), allDay: true, tone: 'success' }} />
            </div>
          </>
        ),
        code: `<EventItem event={{ id: 'a', title: 'Encontro da turma Aurora', start: '2027-01-14T09:00', end: '2027-01-14T11:00', status: 'Confirmado' }} onOpen={abrir} />
<EventItem layout="chip" event={{ id: 'c', title: 'Mentoria em grupo', start: '2027-01-14T14:00', tone: 'info' }} />`,
      },
    ],
    related: [['blocos/event-calendar', 'Event calendar', 'O mês com os eventos de cada dia.']],
  }),
  componentPage({
    slug: 'schedule',
    title: 'Schedule',
    description: 'Agenda: os recursos em linhas e o tempo na horizontal, com cada item como uma faixa. Mostra o que se cruza e onde há horário livre.',
    icon: 'layout',
    blocks: ['mo-schedule', 'mo-schedule-bar'],
    components: ['Schedule'],
    examples: [
      {
        title: 'Exemplo',
        description: 'Troque entre dia, semana e mês. Itens que se cruzam no mesmo recurso ficam em pistas diferentes.',
        layout: 'block',
        preview: <Schedule resources={salas} items={marcados} resourceLabel="Turma" onSlotSelect={() => undefined} style={{ width: '100%' }} />,
        code: `<Schedule
  resources={[{ id: 'aurora', label: 'Turma Aurora', description: '24 pessoas' }]}
  items={itens}
  resourceLabel="Turma"
  onRangeChange={({ start, end }) => buscar(start, end)}
  onItemOpen={(item) => abrir(item.id)}
  onSlotSelect={({ resource, start }) => agendar(resource.id, start)}
/>`,
      },
    ],
    related: [['blocos/schedule-bar', 'Schedule bar', 'A faixa de um item.'], ['blocos/event-calendar', 'Event calendar', 'O mês em grade, sem recursos.']],
  }),
  componentPage({
    slug: 'schedule-bar',
    title: 'Schedule bar',
    description: 'A faixa de um item da agenda: o título, as vagas, quando acontece e a situação, com a cor do tom na borda e no fundo.',
    icon: 'layout',
    blocks: ['mo-schedule-bar'],
    components: ['ScheduleBar'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <div style={{ width: 'min(100%, 30rem)', height: '2rem' }}>
              <ScheduleBar item={{ id: 'a', resourceId: 'r', title: 'Encontro 3', start: `${hoje}T09:00`, end: `${hoje}T11:00`, taken: 24, capacity: 24, status: 'Confirmado' }} />
            </div>
            <div style={{ width: 'min(100%, 30rem)', height: '2rem' }}>
              <ScheduleBar continues item={{ id: 'b', resourceId: 'r', title: 'Imersão', start: `${hoje}T08:00`, end: `${addDays(hoje, 2)}T18:00`, tone: 'success' }} />
            </div>
          </>
        ),
        code: `<ScheduleBar item={{ id: 'a', resourceId: 'aurora', title: 'Encontro 3', start: '2027-01-14T09:00', end: '2027-01-14T11:00', taken: 24, capacity: 24, status: 'Confirmado' }} onOpen={abrir} />`,
      },
    ],
    related: [['blocos/schedule', 'Schedule', 'A agenda inteira.']],
  }),
  componentPage({
    slug: 'code-editor',
    title: 'Code editor',
    description: 'Editor de código leve, sem dependência: números de linha, Tab que indenta, posição do cursor e comparação de duas versões.',
    icon: 'code',
    blocks: ['mo-code-editor'],
    components: ['CodeEditor'],
    examples: [
      {
        title: 'Exemplo',
        description: 'Tab indenta e Shift+Tab desfaz. Para sair do editor com o teclado, Esc e depois Tab.',
        layout: 'block',
        preview: <EditorDemo />,
        code: `const [value, setValue] = useState(texto);

<CodeEditor label="Configuração da jornada" language="yaml" value={value} onValueChange={setValue} rows={6} />`,
      },
      {
        title: 'Comparação',
        description: 'O modo diff mostra a versão anterior e a atual lado a lado. Linha removida e linha incluída são ditas em texto, não só pela cor.',
        layout: 'block',
        preview: <CodeEditor mode="diff" label="Mudanças na configuração" language="yaml" original={antes} value={depois} style={{ width: '100%' }} />,
        code: `<CodeEditor mode="diff" label="Mudanças na configuração" language="yaml" original={antes} value={depois} />`,
      },
      {
        title: 'Com erro',
        layout: 'block',
        preview: <CodeEditor label="Configuração" language="yaml" defaultValue={'jornada:\n  encontros: seis'} error="Linha 2: encontros precisa ser um número." rows={3} style={{ width: '100%' }} />,
        code: `<CodeEditor label="Configuração" language="yaml" defaultValue={texto} error="Linha 2: encontros precisa ser um número." rows={3} />`,
      },
    ],
    related: [['conteudo/code-block', 'Code block', 'Só mostrar um trecho, com copiar.'], ['blocos/markdown', 'Markdown', 'Mostrar um texto em Markdown pronto para ler.']],
  }),
  componentPage({
    slug: 'markdown',
    title: 'Markdown',
    description: 'Lê um Markdown e mostra o texto pronto para ler: títulos com âncora, tabelas, código com copiar, avisos, listas de tarefa e o front matter em tabela.',
    icon: 'type',
    blocks: ['mo-markdown'],
    components: ['Markdown'],
    examples: [
      {
        title: 'Exemplo',
        description: 'Com `file`, o texto ganha a moldura de arquivo, com as abas Visualizar e Código. Nenhum HTML do texto é executado.',
        layout: 'block',
        preview: <Markdown source={texto} file="guia-do-mentor.md" headingStart={3} idPrefix="guia-" style={{ width: '100%' }} />,
        code: `<Markdown source={texto} file="guia-do-mentor.md" headingStart={3} idPrefix="guia-" />

{/* Ou baixando o arquivo */}
<Markdown src="/docs/guia-do-mentor.md" headingStart={2} />`,
      },
    ],
    related: [['conteudo/prose', 'Prose', 'Texto longo já em HTML.'], ['blocos/code-editor', 'Code editor', 'Editar o texto.']],
  }),
];
