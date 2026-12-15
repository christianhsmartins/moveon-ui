import { Avatar, Badge, Button, Card, Input, Section, StatCard, Tile } from '../../../../src/react';
import { Icon } from '../../ui';
import { componentPage, type Page } from '../model';

const TONES = ['neutral', 'brand', 'success', 'warning', 'danger', 'info', 'ai'] as const;

const people: [string, string, number][] = [
  ['Ana Souza', 'Head de Produto', 72],
  ['Bruno Lima', 'Designer', 45],
  ['Carla Dias', 'Engenheira', 90],
];

function table(className = 'mo-table', label = 'Pessoas do projeto') {
  return (
    <div className="mo-table-container">
      <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label={label}>
        <table className={className}>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Cargo</th>
              <th scope="col" className="mo-table__num">
                Progresso
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map(([name, role, progress]) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{role}</td>
                <td className="mo-table__num">{progress}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const list = (
  <ul className="mo-list">
    <li className="mo-list__item">
      <div className="mo-list__content">
        <span className="mo-list__title">Assistir ao vídeo de boas-vindas</span>
        <span className="mo-list__description">Marco · até D5</span>
      </div>
      <div className="mo-list__trailing">
        <Badge tone="brand" size="sm" dot>
          Agora
        </Badge>
        <Button variant="secondary" size="sm">
          Abrir
        </Button>
      </div>
    </li>
    <li className="mo-list__item">
      <div className="mo-list__content">
        <span className="mo-list__title">Ouvir: o que muda quando você vira líder</span>
        <span className="mo-list__description">Áudio do dia · 4 min</span>
      </div>
      <div className="mo-list__trailing">
        <Button variant="secondary" size="sm">
          Ouvir
        </Button>
      </div>
    </li>
  </ul>
);

export const conteudo: Page[] = [
  componentPage({
    slug: 'section',
    title: 'Section',
    description: 'Bloco de página com título, descrição e ações.',
    icon: 'layout',
    blocks: ['mo-section'],
    components: ['Section'],
    parts: { header: 'Linha com o título e as ações.', heading: 'Título e descrição.', title: 'Título da seção (h2 por padrão).', description: 'Texto de apoio.', actions: 'Ações da seção, à direita.', content: 'Conteúdo.' },
    examples: [
      {
        title: 'Exemplo',
        layout: 'block',
        preview: (
          <Section title="Prioridades de hoje" description="Escolhidas pelo seu agente" headingLevel={3} actions={<Button size="sm">Adicionar</Button>}>
            <p className="mo-text-secondary">Conteúdo da seção.</p>
          </Section>
        ),
      },
      {
        title: 'Tipos',
        description: 'surface é o padrão. subtle tira a borda e usa um fundo suave. plain não tem caixa.',
        layout: 'stack',
        preview: (['surface', 'subtle', 'plain'] as const).map((variant) => (
          <Section key={variant} variant={variant} title={`Tipo ${variant}`} headingLevel={3}>
            <p className="mo-text-secondary">Conteúdo da seção.</p>
          </Section>
        )),
      },
    ],
    usage: [
      ['Agrupar um assunto da página com título', 'Section.'],
      ['Item de uma coleção (um projeto, uma pessoa)', 'Card.'],
      ['Número em destaque', 'Tile ou Stat card.'],
    ],
    a11y: [
      ['Título', 'headingLevel mantém a hierarquia: h2 na página, h3 dentro de outra seção.'],
      ['Elemento', '<section>. Para virar um marco, dê um nome com aria-labelledby.'],
    ],
    related: [
      ['conteudo/card', 'Card', 'Item de uma coleção.'],
      ['conteudo/list', 'List', 'Linhas dentro de uma seção.'],
    ],
  }),

  componentPage({
    slug: 'card',
    title: 'Card',
    description: 'Agrupa as informações de um item.',
    icon: 'file',
    blocks: ['mo-card'],
    components: ['Card'],
    parts: { title: 'Título do card.', description: 'Texto de apoio.' },
    examples: [
      {
        title: 'Exemplo',
        layout: 'grid',
        preview: (
          <Card>
            <span className="mo-card__title">Integração de líderes</span>
            <span className="mo-card__description">12 pessoas na jornada.</span>
          </Card>
        ),
      },
      {
        title: 'Tipos',
        layout: 'grid',
        preview: (['glass', 'subtle', 'inverse', 'accent'] as const).map((variant) => (
          <Card key={variant} variant={variant}>
            <span className="mo-card__title">Card {variant}</span>
            <span className="mo-card__description">Texto de apoio do card.</span>
          </Card>
        )),
      },
      {
        title: 'Clicável',
        description: 'Um card clicável é um <a> ou <button> com mo-card--interactive. Selecionado: aria-pressed ou aria-selected.',
        layout: 'grid',
        preview: (
          <>
            <button type="button" className="mo-card mo-card--interactive" aria-pressed="false">
              <span className="mo-card__title">Card clicável</span>
              <span className="mo-card__description">Passe o mouse ou use o Tab.</span>
            </button>
            <button type="button" className="mo-card mo-card--interactive" aria-pressed="true">
              <span className="mo-card__title">Card selecionado</span>
              <span className="mo-card__description">aria-pressed="true".</span>
            </button>
          </>
        ),
      },
    ],
    usage: [
      ['Item de uma coleção, com título e resumo', 'Card.'],
      ['Bloco de página com título e ações', 'Section.'],
      ['Número em destaque que leva a um detalhe', 'Tile.'],
    ],
    a11y: [
      ['Clicável', 'O card inteiro é um único <a> ou <button>. Não coloque outros controles dentro dele.'],
      ['Contraste', 'No tipo accent o texto é branco sobre a cor da marca e passa em AA sem opacidade.'],
    ],
    related: [
      ['conteudo/tile', 'Tile', 'Número em destaque.'],
      ['conteudo/section', 'Section', 'Bloco de página.'],
    ],
  }),

  componentPage({
    slug: 'tile',
    title: 'Tile',
    description: 'Bloco de destaque com um número grande.',
    icon: 'layers',
    blocks: ['mo-tile'],
    components: ['Tile'],
    parts: { header: 'Linha do topo.', tag: 'Rótulo no canto superior.', go: 'Ícone do canto superior direito.', body: 'Área do número.', value: 'Número em destaque.', status: 'Texto curto abaixo do número.' },
    examples: [
      { title: 'Exemplo', layout: 'grid', preview: <Tile label="Jornada" value="26" status="dia de 90" icon={<Icon name="arrow" />} /> },
      {
        title: 'Tons',
        description: 'No lilás o texto é escuro: branco sobre lilás claro não passa em contraste.',
        layout: 'grid',
        preview: (
          <>
            <Tile label="Jornada" value="26" status="dia de 90" />
            <Tile tone="lilac" label="Marcos" value="3" status="de 6 concluídos" />
            <Tile tone="inverse" label="1:1s" value="2" status="esta semana" />
            <Tile tone="surface" label="Tarefas" value="5" status="para hoje" />
          </>
        ),
      },
    ],
    usage: [
      ['Um número que resume uma área e leva a ela', 'Tile.'],
      ['Indicador com variação no tempo', 'Stat card.'],
    ],
    a11y: [
      ['Clicável', 'Use <a> ou <button> com as mesmas classes. O ícone do canto é decorativo.'],
      ['Leitura', 'A ordem no HTML é rótulo, número e status, que é a ordem em que deve ser lido.'],
    ],
    related: [['conteudo/stat-card', 'Stat card', 'Indicador com variação.']],
  }),

  componentPage({
    slug: 'stat-card',
    title: 'Stat card',
    description: 'Indicador com rótulo, número e variação.',
    icon: 'layers',
    blocks: ['mo-stat-card'],
    components: ['StatCard'],
    parts: { header: 'Ícone e rótulo.', icon: 'Ícone decorativo.', value: 'Número.', delta: 'Variação em relação ao período anterior.' },
    examples: [
      { title: 'Exemplo', layout: 'grid', preview: <StatCard label="Progresso" value="72%" delta="+8% na semana" icon={<Icon name="spark" />} /> },
      {
        title: 'Variações',
        description: 'deltaDirection="down" troca a cor da variação. compact reduz o espaçamento.',
        layout: 'grid',
        preview: (
          <>
            <StatCard label="Atrasos" value="4" delta="-2 na semana" deltaDirection="down" />
            <StatCard label="Marcos" value="3" compact />
          </>
        ),
      },
    ],
    usage: [
      ['Indicador numérico com comparação', 'Stat card.'],
      ['Destaque que leva a outra área', 'Tile.'],
    ],
    a11y: [
      ['Variação', 'Escreva o sinal e o período no texto ("+8% na semana"): a cor não é o único sinal.'],
      ['Ícone', 'Decorativo, com aria-hidden.'],
    ],
    related: [['conteudo/tile', 'Tile', 'Número em destaque.']],
  }),

  componentPage({
    slug: 'list',
    title: 'List',
    description: 'Linhas com título, descrição e ações.',
    icon: 'roadmap',
    blocks: ['mo-list'],
    parts: { item: 'Cada linha.', content: 'Título e descrição.', title: 'Título da linha.', description: 'Texto de apoio.', trailing: 'Ações e status, à direita.' },
    examples: [
      { title: 'Exemplo', layout: 'block', preview: list },
      {
        title: 'Em uso: dentro de uma seção',
        layout: 'block',
        preview: (
          <Section title="Prioridades de hoje" description="Escolhidas pelo seu agente" headingLevel={3}>
            {list}
          </Section>
        ),
      },
    ],
    usage: [
      ['Poucos itens, cada um com uma ação', 'List.'],
      ['Muitos itens com várias colunas', 'Table.'],
    ],
    a11y: [
      ['Marcação', '<ul> e <li>: o leitor de tela anuncia quantos itens há.'],
      ['Ações', 'O nome do botão precisa fazer sentido sozinho. Quando houver vários "Abrir", acrescente aria-label com o título da linha.'],
    ],
    related: [['conteudo/table', 'Table', 'Dados em colunas.']],
  }),

  componentPage({
    slug: 'table',
    title: 'Table',
    description: 'Dados em linhas e colunas.',
    icon: 'layout',
    blocks: ['mo-table-container', 'mo-table'],
    parts: {
      'mo-table-container': 'Moldura da tabela.',
      toolbar: 'Busca e ações acima da tabela.',
      scroll: 'Área que rola na horizontal em telas estreitas.',
      footer: 'Rodapé com contagem ou paginação.',
      'mo-table': 'O <table> nativo.',
      num: 'Célula numérica, alinhada à direita.',
      'cell-content': 'Alinha avatar e texto na mesma célula.',
      sort: 'Botão de ordenar, dentro do <th>.',
    },
    examples: [
      { title: 'Exemplo', layout: 'block', preview: table() },
      { title: 'Densidade', description: 'mo-table--compact para telas densas e mo-table--comfortable para leitura.', layout: 'stack', preview: <>{table('mo-table mo-table--compact', 'Tabela compacta')}{table('mo-table mo-table--comfortable', 'Tabela confortável')}</> },
      {
        title: 'Em uso: lista de pessoas',
        description: 'Barra com busca e ação, avatar na célula, linha selecionada (aria-selected) e rodapé.',
        layout: 'block',
        preview: (
          <div className="mo-table-container">
            <div className="mo-table-container__toolbar">
              <Input size="sm" placeholder="Buscar pessoa" aria-label="Buscar pessoa" style={{ maxWidth: '16rem' }} />
              <Button size="sm">Adicionar pessoa</Button>
            </div>
            <div className="mo-table-container__scroll" tabIndex={0} role="region" aria-label="Pessoas do projeto, com barra de ações">
              <table className="mo-table">
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">Cargo</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="mo-table__num">
                      Progresso
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {people.map(([name, role, progress], index) => (
                    <tr key={name} aria-selected={index === 1 || undefined}>
                      <td>
                        <span className="mo-table__cell-content">
                          <Avatar name={name} size="sm" aria-hidden="true" />
                          {name}
                        </span>
                      </td>
                      <td>{role}</td>
                      <td>
                        <Badge tone="success" size="sm" dot>
                          Ativo
                        </Badge>
                      </td>
                      <td className="mo-table__num">{progress}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mo-table-container__footer">Mostrando 1 a 3 de 48</div>
          </div>
        ),
      },
    ],
    usage: [
      ['Comparar itens por vários atributos', 'Table.'],
      ['Poucos itens com uma ação cada', 'List.'],
      ['Um par de rótulo e valor', 'Texto simples dentro de um Card.'],
    ],
    a11y: [
      ['Cabeçalho', '<th scope="col"> em cada coluna.'],
      ['Rolagem', 'A área que rola tem tabindex="0", role="region" e aria-label, para ser alcançada pelo teclado.'],
      ['Seleção', 'Linha selecionada com aria-selected="true".'],
      ['Ordenação', 'O botão de ordenar fica dentro do <th>, e o <th> recebe aria-sort.'],
    ],
    related: [
      ['conteudo/list', 'List', 'Linhas simples.'],
      ['navegacao/pagination', 'Pagination', 'Navegar entre páginas.'],
    ],
  }),

  componentPage({
    slug: 'accordion',
    title: 'Accordion',
    description: 'Mostra e esconde blocos de conteúdo.',
    icon: 'roadmap',
    blocks: ['mo-accordion'],
    parts: { item: 'Cada <details>.', header: 'O <summary>: título clicável.', content: 'Conteúdo que abre e fecha.' },
    examples: [
      {
        title: 'Exemplo',
        description: 'Usa <details> e <summary>: abre e fecha sem JavaScript.',
        layout: 'block',
        preview: (
          <div className="mo-accordion">
            <details className="mo-accordion__item">
              <summary className="mo-accordion__header">Como funcionam os marcos?</summary>
              <div className="mo-accordion__content">Cada marco tem um prazo dentro dos 90 dias.</div>
            </details>
            <details className="mo-accordion__item">
              <summary className="mo-accordion__header">Posso refazer uma etapa?</summary>
              <div className="mo-accordion__content">Sim, a qualquer momento.</div>
            </details>
          </div>
        ),
      },
      {
        title: 'Um aberto por vez',
        description: 'Dê o mesmo atributo name a todos os <details>.',
        layout: 'block',
        preview: (
          <div className="mo-accordion">
            <details className="mo-accordion__item" name="faq" open>
              <summary className="mo-accordion__header">Primeira pergunta</summary>
              <div className="mo-accordion__content">Abrir outra pergunta fecha esta.</div>
            </details>
            <details className="mo-accordion__item" name="faq">
              <summary className="mo-accordion__header">Segunda pergunta</summary>
              <div className="mo-accordion__content">Texto de exemplo para a resposta.</div>
            </details>
          </div>
        ),
      },
    ],
    usage: [
      ['Perguntas frequentes e detalhes opcionais', 'Accordion.'],
      ['Conteúdo que todos precisam ler', 'Deixe visível, sem acordeão.'],
      ['Visões alternativas do mesmo conteúdo', 'Tabs.'],
    ],
    a11y: [
      ['Elemento', '<details> e <summary> nativos: o estado aberto ou fechado já é anunciado.'],
      ['Teclado', 'Tab foca o título; Enter e Espaço abrem e fecham.'],
      ['Busca', 'O navegador encontra texto dentro de um item fechado e o abre.'],
    ],
    related: [['navegacao/tabs', 'Tabs', 'Visões alternativas.']],
  }),

  componentPage({
    slug: 'badge',
    title: 'Badge',
    description: 'Rótulo curto de status ou categoria.',
    icon: 'bell',
    blocks: ['mo-badge'],
    components: ['Badge'],
    parts: { dot: 'Ponto colorido antes do texto.' },
    examples: [
      { title: 'Exemplo', preview: <Badge tone="success">Ativo</Badge> },
      {
        title: 'Tons',
        preview: TONES.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        )),
      },
      {
        title: 'Sólido',
        description: 'Mais ênfase. No amarelo o texto é escuro para manter o contraste.',
        preview: TONES.map((tone) => (
          <Badge key={tone} tone={tone} solid>
            {tone}
          </Badge>
        )),
      },
      {
        title: 'Tamanho e ponto',
        preview: (
          <>
            <Badge tone="brand" dot>
              Com ponto
            </Badge>
            <Badge tone="brand" size="sm">
              Pequeno
            </Badge>
            <Badge tone="brand" size="sm" dot>
              Pequeno com ponto
            </Badge>
          </>
        ),
      },
    ],
    usage: [
      ['Status de um item (ativo, atrasado)', 'Badge.'],
      ['Filtro que a pessoa liga e desliga', 'Chip.'],
      ['Mensagem que pede atenção', 'Alert.'],
    ],
    a11y: [
      ['Texto', 'O status está escrito: a cor não é o único sinal.'],
      ['Contraste', 'Todos os tons passam em AA nos dois temas, no modo suave e no sólido.'],
      ['IA', 'O tom ai identifica conteúdo gerado pelo assistente. Não use para outros fins.'],
    ],
    related: [
      ['acoes/chip', 'Chip', 'Filtro interativo.'],
      ['feedback/alert', 'Alert', 'Mensagem em destaque.'],
    ],
  }),

  componentPage({
    slug: 'avatar',
    title: 'Avatar',
    description: 'Representa uma pessoa com foto ou iniciais.',
    icon: 'user',
    blocks: ['mo-avatar'],
    components: ['Avatar'],
    parts: { status: 'Ponto de presença no canto do avatar.' },
    examples: [
      { title: 'Exemplo', preview: <Avatar name="Ana Souza" /> },
      {
        title: 'Tamanhos',
        preview: (['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => <Avatar key={size} name="Ana Souza" size={size} />),
      },
      {
        title: 'Com status',
        description: 'O ponto é um elemento filho. Dê um texto a ele para leitor de tela.',
        preview: (
          <Avatar name="Bruno Lima" size="lg">
            <span className="mo-avatar__status" role="img" aria-label="Disponível" />
          </Avatar>
        ),
      },
    ],
    usage: [
      ['Identificar uma pessoa em listas, tabelas e conversas', 'Avatar.'],
      ['Sem foto', 'As iniciais são geradas do nome.'],
    ],
    a11y: [
      ['Nome', 'name vira o texto alternativo (role="img" e aria-label).'],
      ['Ao lado do nome escrito', 'Passe aria-hidden="true" para o nome não ser lido duas vezes.'],
    ],
    related: [['conteudo/table', 'Table', 'Avatar dentro de uma célula.']],
  }),
];
