import { useState } from 'react';
import { ActionMenu, Announcement, Banner, Button, CommandPalette, NotificationPanel, Popover, Toaster, toast, type Command } from '../../../../src/react';
import { componentPage, type Page } from '../model';

const comandos: Command[] = [
  { id: 'inicio', label: 'Início', group: 'Telas', icon: 'home', tags: ['telas'] },
  { id: 'turmas', label: 'Turmas', group: 'Telas', icon: 'users', hint: '12 ativas', tags: ['telas'] },
  { id: 'agenda', label: 'Agenda', group: 'Telas', icon: 'calendar', tags: ['telas'] },
  { id: 'nova-turma', label: 'Criar turma', group: 'Ações', icon: 'plus', shortcut: 'N', tags: ['acoes'] },
  { id: 'convidar', label: 'Convidar pessoas', group: 'Ações', icon: 'mail', keywords: ['email', 'time'], tags: ['acoes'] },
];

function CommandDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('');
  return (
    <div className="docs-stack">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Abrir busca
      </Button>
      {last && <p className="mo-text-secondary">Escolhido: {last}</p>}
      {/* Nesta página o atalho fica desligado, porque Ctrl+K já abre a busca da documentação. */}
      <CommandPalette shortcut={false} open={open} onOpenChange={setOpen} items={comandos} onSelect={(command) => setLast(command.label)} filters={[{ id: 'telas', label: 'Telas' }, { id: 'acoes', label: 'Ações' }]} />
    </div>
  );
}

function ToastDemo() {
  return (
    <div className="docs-row">
      <Button variant="secondary" onClick={() => toast.show({ tone: 'success', title: 'Turma criada', description: 'Os convites já foram enviados.' })}>
        Sucesso
      </Button>
      <Button variant="secondary" onClick={() => toast.show({ tone: 'danger', title: 'Não foi possível salvar', description: 'Confira a conexão e tente de novo.' })}>
        Erro
      </Button>
      <Button variant="secondary" onClick={() => toast.show({ title: 'Pessoa removida', action: { label: 'Desfazer', onClick: () => undefined } })}>
        Com ação
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          const id = toast.show({ tone: 'loading', title: 'Gerando relatório' });
          setTimeout(() => toast.update(id, { tone: 'success', title: 'Relatório pronto', duration: 4000 }), 2000);
        }}
      >
        Carregando
      </Button>
      <Toaster />
    </div>
  );
}

function BannerDemo() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Banner tone="warning" heading="Manutenção no sábado" onClose={() => setOpen(false)} actions={<Button variant="secondary" size="sm">Ver detalhes</Button>}>
      O app fica indisponível das 6h às 8h.
    </Banner>
  ) : (
    <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
      Mostrar o aviso de novo
    </Button>
  );
}

export const feedbackAvisos: Page[] = [
  componentPage({
    slug: 'popover',
    title: 'Popover',
    description: 'Painel leve que abre junto de um elemento para mostrar detalhe sem sair da tela.',
    icon: 'chat',
    blocks: ['mo-popover'],
    components: ['Popover'],
    hooks: ['useFloating'],
    examples: [
      {
        title: 'Exemplo',
        minHeight: '14rem',
        preview: (
          <Popover heading="Como o progresso é calculado" trigger={(props) => <Button variant="secondary" {...props}>O que é isso?</Button>}>
            <p>Somamos os módulos concluídos e os encontros feitos, divididos pelo total da jornada.</p>
          </Popover>
        ),
        code: `<Popover heading="Como o progresso é calculado" trigger={(props) => <Button variant="secondary" {...props}>O que é isso?</Button>}>
  <p>Somamos os módulos concluídos e os encontros feitos, divididos pelo total da jornada.</p>
</Popover>`,
      },
    ],
    related: [['feedback/tooltip', 'Tooltip', 'Dica curta de uma linha, só no foco ou no ponteiro.'], ['feedback/dialog', 'Dialog', 'Quando a pessoa precisa decidir antes de continuar.']],
  }),
  componentPage({
    slug: 'action-menu',
    title: 'Action menu',
    description: 'Botão "mais ações" com menu flutuante, para o fim de uma linha ou de um cartão.',
    icon: 'menu',
    blocks: ['mo-action-menu'],
    components: ['ActionMenu'],
    rules: 'menu',
    examples: [
      {
        title: 'Exemplo',
        minHeight: '12rem',
        preview: <ActionMenu label="Ações de Feedback na prática" onSelect={() => undefined} items={[{ id: 'editar', label: 'Editar', icon: 'edit' }, { id: 'duplicar', label: 'Duplicar', icon: 'copy' }, { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true }]} />,
      },
    ],
  }),
  componentPage({
    slug: 'command-palette',
    title: 'Command palette',
    description: 'Busca global aberta por Ctrl+K: telas e ações num só lugar.',
    icon: 'search',
    blocks: ['mo-command'],
    components: ['CommandPalette'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: <CommandDemo />,
        code: `const [open, setOpen] = useState(false);

<CommandPalette open={open} onOpenChange={setOpen} items={comandos} onSelect={(command) => navegar(command.id)} filters={[{ id: 'telas', label: 'Telas' }, { id: 'acoes', label: 'Ações' }]} />`,
      },
    ],
  }),
  componentPage({
    slug: 'notifications',
    title: 'Notifications',
    description: 'Painel de notificações lidas e não lidas, aberto pelo sino do cabeçalho.',
    icon: 'bell',
    blocks: ['mo-notifications'],
    components: ['NotificationPanel', 'Notifications'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <div className="mo-card" style={{ maxWidth: '24rem', padding: 0 }}>
            <NotificationPanel
              onMarkAllRead={() => undefined}
              items={[
                { id: '1', title: 'Checkpoint amanhã', description: 'Revisão dos 30 dias com a liderança.', time: 'há 5 min', unread: true },
                { id: '2', title: 'Bruno concluiu um módulo', description: 'Feedback na prática.', time: 'há 2 h', unread: true },
                { id: '3', title: 'Nova trilha disponível', time: 'ontem' },
              ]}
            />
          </div>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'banner',
    title: 'Banner',
    description: 'Faixa de aviso de largura total, para algo que vale para a tela inteira.',
    icon: 'bell',
    blocks: ['mo-alert'],
    components: ['Banner'],
    examples: [
      { title: 'Exemplo', layout: 'block', preview: <BannerDemo />, code: `<Banner tone="warning" heading="Manutenção no sábado" onClose={fechar} actions={<Button variant="secondary" size="sm">Ver detalhes</Button>}>\n  O app fica indisponível das 6h às 8h.\n</Banner>` },
      {
        title: 'Tons',
        layout: 'stack',
        preview: (
          <>
            <Banner heading="Nova versão">Atualizamos a agenda da semana.</Banner>
            <Banner tone="success" heading="Tudo certo">A sincronização terminou.</Banner>
            <Banner tone="danger" heading="Instabilidade">Algumas telas podem demorar para abrir.</Banner>
            <Banner tone="neutral">Você está vendo dados de demonstração.</Banner>
          </>
        ),
      },
    ],
    related: [['feedback/alert', 'Alert', 'Aviso dentro do conteúdo, não da tela inteira.']],
  }),
  componentPage({
    slug: 'announcement',
    title: 'Announcement',
    description: 'Aviso curto de novidade em uma linha, com período de exibição.',
    icon: 'spark',
    blocks: ['mo-announcement'],
    components: ['Announcement'],
    examples: [
      {
        title: 'Exemplo',
        layout: 'stack',
        preview: (
          <>
            <Announcement announcementKey="docs-agenda" tag="Novo" heading="Agenda da semana" link={{ label: 'Conhecer', href: '#' }} dismissible>
              Veja os encontros e os prazos em um só lugar.
            </Announcement>
            <Announcement announcementKey="docs-beta" tone="neutral" layout="pill" tag="Beta" heading="Relatórios por turma" />
          </>
        ),
      },
    ],
  }),
  componentPage({
    slug: 'toaster',
    title: 'Toaster',
    description: 'A fila de mensagens breves: empilha, pausa no foco e no ponteiro, e fecha com Esc.',
    icon: 'bell',
    blocks: ['mo-toast-region', 'mo-toast'],
    components: ['Toaster', 'ToastMessage'],
    rules: 'toast',
    examples: [
      {
        title: 'Exemplo',
        preview: <ToastDemo />,
        code: `// Uma vez, na raiz do app
<Toaster />

// De qualquer lugar
toast.show({ tone: 'success', title: 'Turma criada', description: 'Os convites já foram enviados.' });
toast.show({ title: 'Pessoa removida', action: { label: 'Desfazer', onClick: desfazer } });

const id = toast.show({ tone: 'loading', title: 'Gerando relatório' });
toast.update(id, { tone: 'success', title: 'Relatório pronto', duration: 4000 });`,
      },
    ],
  }),
];
