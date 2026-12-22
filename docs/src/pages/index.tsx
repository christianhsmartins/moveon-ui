// Registro das páginas: a ordem aqui é a ordem do menu lateral.
import { CardGrid, CardLink, CodeBlock } from '../ui';
import { acoes } from './components/acoes';
import { blocos } from './components/blocos';
import { conteudo } from './components/conteudo';
import { conteudoDados } from './components/conteudo-dados';
import { feedback } from './components/feedback';
import { feedbackAvisos } from './components/feedback-avisos';
import { formularios } from './components/formularios';
import { formulariosCampos } from './components/formularios-campos';
import { graficos, iconsPage } from './components/graficos';
import { ia } from './components/ia';
import { navegacao } from './components/navegacao';
import { navegacaoFluxo } from './components/navegacao-fluxo';
import { fundamentos } from './foundations';
import { modelos } from './modelos';
import { guias } from './guides';
import { section, tableSection, type Category, type SectionSpec } from './model';

const ROADMAP: [string, string][] = [
  ['Rating', 'Formulários'],
  ['Rich text editor', 'Formulários'],
  ['Drawer', 'Feedback'],
  ['Hero', 'Conteúdo'],
];

export const categories: Category[] = [
  { slug: 'guias', title: 'Guias', description: 'Instalação, temas, comportamento e tokens.', icon: 'book', unit: ['guia', 'guias'], pages: guias },
  { slug: 'fundamentos', title: 'Fundamentos', description: 'Cores, tipografia, espaçamento, raio, elevação, movimento e layout.', icon: 'sun', unit: ['página', 'páginas'], pages: [...fundamentos, iconsPage] },
  { slug: 'acoes', title: 'Ações', description: 'Componentes que disparam ações ou levam a outro lugar.', icon: 'bolt', unit: ['componente', 'componentes'], pages: acoes },
  { slug: 'formularios', title: 'Formulários', description: 'Campos de texto, seleção, data, hora, arquivo, senha, máscara e filtros.', icon: 'pencil', unit: ['componente', 'componentes'], pages: [...formularios, ...formulariosCampos] },
  { slug: 'navegacao', title: 'Navegação', description: 'Navbar, cabeçalhos, breadcrumb, abas, etapas e paginação.', icon: 'sitemap', unit: ['componente', 'componentes'], pages: [...navegacao, ...navegacaoFluxo] },
  { slug: 'conteudo', title: 'Conteúdo', description: 'Seções, cards, listas, tabelas, árvore, números e status.', icon: 'file', unit: ['componente', 'componentes'], pages: [...conteudo, ...conteudoDados] },
  { slug: 'graficos', title: 'Gráficos', description: 'Barras, linhas, donut, ranking e legenda, com tabela e teclado.', icon: 'palette', unit: ['componente', 'componentes'], pages: graficos },
  { slug: 'feedback', title: 'Feedback', description: 'Avisos, diálogos, painéis flutuantes, progresso, carregamento e estados vazios.', icon: 'bell', unit: ['componente', 'componentes'], pages: [...feedback, ...feedbackAvisos] },
  { slug: 'blocos', title: 'Blocos', description: 'Peças maiores, prontas para uma tarefa: atividade, conversa, quadro, calendário, agenda, ajuda, vitrine, editor e markdown.', icon: 'layers', unit: ['bloco', 'blocos'], pages: blocos },
  { slug: 'ia', title: 'IA', description: 'O campo de pergunta e a conversa com o assistente.', icon: 'spark', unit: ['componente', 'componentes'], pages: ia },
  { slug: 'modelos', title: 'Modelos de tela', description: 'A estrutura de página e as telas prontas: listagem, detalhe, formulário, painel, quadro, agenda, atendimento, ajuda, vitrine e login.', icon: 'layout', unit: ['página', 'páginas'], pages: modelos },
  {
    slug: 'roadmap',
    title: 'Roadmap',
    description: 'Componentes que já estão no design e ainda não têm código.',
    icon: 'roadmap',
    unit: ['componente', 'componentes'],
    pages: [],
    sections: [
      tableSection(
        'Próximas entregas',
        'Desenhados no arquivo de design, ainda sem código neste pacote.',
        ['Componente', 'Categoria', 'Situação'],
        ROADMAP.map(([name, category]) => [name, category, 'Só no design']),
      ),
    ],
  },
];

export function homeSections(all: Category[], count: (category: Category) => string): SectionSpec[] {
  const guides = all.find((category) => category.slug === 'guias');
  return [
    section(
      'Como usar',
      'Carregue o CSS uma vez. Nas telas, use as classes direto no HTML ou os componentes React, que só montam a mesma marcação.',
      <>
        <CodeBlock samples={[{ label: 'Terminal', code: 'npm install @moveon/ui' }]} />
        <CodeBlock samples={[{ label: 'TSX', code: "// Na entrada do app, uma vez só\nimport '@moveon/ui/styles.css';\n\nimport { Button } from '@moveon/ui';\n\n<Button>Salvar</Button>" }]} />
        <CodeBlock samples={[{ label: 'HTML', code: '<!-- Sem React: HTML nativo e classes -->\n<button class="mo-button mo-button--primary" type="button">Salvar</button>' }]} />
      </>,
    ),
    tableSection('Princípios', 'O que vale para todos os componentes.', ['Regra', 'Como'], [
      ['CSS primeiro', 'Todo o visual está nas classes mo-*. O React é uma camada fina por cima.'],
      ['Base e modificadores', 'Todo componente tem a classe base (mo-button) e, depois, os modificadores (mo-button--secondary).'],
      ['Estados são atributos', 'Desabilitado, carregando, erro e selecionado são atributos HTML (disabled, aria-busy, aria-invalid, aria-selected), não classes.'],
      ['Comportamento em hooks', 'Teclado, foco e ARIA vêm de hooks como useTabs e useDialog, aplicáveis a qualquer marcação.'],
      ['Tokens, não valores', 'Cores, espaços e medidas vêm das custom properties --mo-*. Nada de valores soltos.'],
      ['Tema é um atributo', 'data-theme="light", "dark" ou "auto", na página inteira ou em um trecho.'],
    ]),
    ...(guides
      ? [
          section(
            'Guias',
            'Instalação, temas, comportamento e tokens.',
            <CardGrid>
              {guides.pages.map((page) => (
                <CardLink key={page.slug} to={`guias/${page.slug}`} icon={page.icon} title={page.title} description={page.description} meta={page.meta} />
              ))}
            </CardGrid>,
          ),
        ]
      : []),
    section(
      'Categorias',
      'Escolha uma categoria para ver os componentes.',
      <CardGrid>
        {all
          .filter((category) => category.slug !== 'guias')
          .map((category) => (
            <CardLink
              key={category.slug}
              to={category.slug}
              icon={category.icon}
              title={category.title}
              description={category.description}
              meta={category.pages.length ? count(category) : `${ROADMAP.length} componentes`}
            />
          ))}
      </CardGrid>,
    ),
    tableSection('Como ler cada página', 'A mesma ordem em todas as páginas de componente.', ['Seção', 'O que mostra'], [
      ['Exemplo', 'O componente na configuração padrão, com o código em HTML e em React para copiar.'],
      ['Anatomia', 'As partes internas e a classe de cada uma.'],
      ['Variações', 'Uma seção por eixo (tipos, tamanhos, estados), cada uma com exemplo e código.'],
      ['Em uso', 'Composições reais com outros componentes.'],
      ['Propriedades', 'As props do componente React, lidas do código.'],
      ['Classes', 'Classe base, modificadores, elementos e os atributos de estado, lidos do CSS.'],
      ['Tokens', 'Os tokens de componente usados, com o valor em vigor no tema e na largura atuais.'],
      ['Uso', 'Quando usar e quando escolher outro componente.'],
      ['Acessibilidade', 'Teclado, leitor de tela e contraste.'],
      ['Relacionados', 'Componentes vizinhos.'],
      ['Nesta página', 'Menu à direita para pular entre as seções.'],
    ]),
  ];
}
