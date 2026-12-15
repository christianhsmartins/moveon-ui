import { useState } from 'react';
import { AiPrompt, ChatMessage } from '../../../../src/react';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

function ChatDemo() {
  const [asked, setAsked] = useState<string[]>([]);
  return (
    <div className="mo-chat">
      <ul className="mo-chat__messages" aria-live="polite">
        <ChatMessage author="system">Hoje</ChatMessage>
        <ChatMessage author="agent" authorLabel="Assistente" avatar={<Icon name="spark" />} meta="07:30">
          Bom dia, Ana. Cinco coisas precisam de você hoje.
        </ChatMessage>
        {asked.map((text, index) => (
          <ChatMessage key={index} author="user" authorLabel="Você">
            {text}
          </ChatMessage>
        ))}
      </ul>
      <AiPrompt label="Pergunte ao seu agente" placeholder="Pergunte ao seu agente…" onSubmit={(value) => setAsked((all) => [...all, value])} />
    </div>
  );
}

export const ia: Page[] = [
  componentPage({
    slug: 'ai-prompt',
    title: 'AI prompt',
    description: 'Campo para perguntar ao assistente.',
    icon: 'spark',
    blocks: ['mo-ai-prompt'],
    components: ['AiPrompt'],
    parts: { input: 'A área de texto.', actions: 'Botões à direita.', action: 'Cada botão de ação. O de enviar usa --send.' },
    examples: [
      { title: 'Exemplo', layout: 'stack', preview: <AiPrompt label="Pergunte ao seu agente" placeholder="Pergunte ao seu agente…" /> },
      {
        title: 'Estados',
        description: 'loading aplica aria-busy enquanto a resposta é gerada. invalid marca o erro.',
        layout: 'stack',
        preview: (
          <>
            <AiPrompt label="Gerando resposta" defaultValue="Quais são meus marcos?" loading />
            <AiPrompt label="Pergunta com erro" placeholder="Escreva uma pergunta" invalid />
            <AiPrompt label="Indisponível" placeholder="O assistente está indisponível" disabled />
          </>
        ),
      },
    ],
    usage: [
      ['Pergunta livre para o assistente', 'AI prompt.'],
      ['Campo comum de formulário', 'Input ou Textarea, dentro de um Field.'],
      ['Identidade visual de IA', 'O gradiente é reservado para o que vem do assistente.'],
    ],
    a11y: [
      ['Nome', 'label é obrigatório e vira o nome acessível do campo.'],
      ['Teclado', 'Enter envia. Shift+Enter quebra a linha.'],
      ['Carregando', 'aria-busy="true" enquanto a resposta é gerada.'],
      ['Contraste', 'O texto branco sobre o início do gradiente está em 4,47:1, no limite de AA. O ajuste é no arquivo de design.'],
    ],
    related: [
      ['ia/chat', 'Chat', 'A conversa em que o prompt aparece.'],
      ['formularios/input', 'Input', 'Campos de formulário.'],
    ],
  }),

  componentPage({
    slug: 'chat',
    title: 'Chat',
    description: 'Conversa entre a pessoa e o assistente.',
    icon: 'chat',
    blocks: ['mo-chat', 'mo-chat-message'],
    components: ['ChatMessage'],
    parts: { 'mo-chat': 'A conversa: mensagens e o campo.', messages: 'Lista das mensagens.', 'mo-chat-message': 'Cada mensagem.', avatar: 'Quem falou.', bubble: 'O balão com o texto.', meta: 'Horário ou status.' },
    examples: [
      {
        title: 'Exemplo',
        description: 'Escreva algo e aperte Enter para ver a mensagem entrar na conversa.',
        layout: 'block',
        preview: <ChatDemo />,
        code: `
const [asked, setAsked] = useState<string[]>([]);

<div className="mo-chat">
  <ul className="mo-chat__messages" aria-live="polite">
    <ChatMessage author="system">Hoje</ChatMessage>
    <ChatMessage author="agent" authorLabel="Assistente" avatar={<Icon name="spark" />} meta="07:30">
      Bom dia, Ana. Cinco coisas precisam de você hoje.
    </ChatMessage>
    {asked.map((text, index) => (
      <ChatMessage key={index} author="user" authorLabel="Você">{text}</ChatMessage>
    ))}
  </ul>
  <AiPrompt label="Pergunte ao seu agente" onSubmit={(value) => setAsked((all) => [...all, value])} />
</div>`,
      },
      {
        title: 'Autores',
        description: 'agent à esquerda, user à direita e system centralizado.',
        layout: 'block',
        preview: (
          <ul className="mo-chat__messages">
            <ChatMessage author="system">Hoje</ChatMessage>
            <ChatMessage author="agent" authorLabel="Assistente" avatar={<Icon name="spark" />} meta="07:30">
              Mensagem do assistente.
            </ChatMessage>
            <ChatMessage author="user" authorLabel="Você" meta="07:31">
              Mensagem da pessoa.
            </ChatMessage>
          </ul>
        ),
      },
    ],
    usage: [
      ['Conversa com o assistente', 'Chat com AI prompt.'],
      ['Aviso único gerado pela IA', 'Alert com tom ai.'],
    ],
    a11y: [
      ['Novas mensagens', 'A lista tem aria-live="polite": cada resposta é anunciada quando chega.'],
      ['Autor', 'authorLabel diz quem falou para o leitor de tela ("Você", "Assistente").'],
      ['Marcação', 'Lista (<ul>) de mensagens (<li>), na ordem da conversa.'],
    ],
    related: [['ia/ai-prompt', 'AI prompt', 'O campo de pergunta.']],
  }),
];
