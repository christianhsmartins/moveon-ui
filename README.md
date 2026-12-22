# moveon-ui

Design system da plataforma Moveon. A fonte de verdade do design é o arquivo "Guia de bordo - Design System" no Figma.

A maior parte do sistema vive em CSS:

- **Tokens** como CSS custom properties, gerados das variáveis do Figma.
- **Uma classe por componente** (`.mo-button`, `.mo-card`…), escrita em Sass, que funciona em qualquer HTML.
- **React como camada fina**: componentes que só montam a marcação e as classes.
- **Comportamento em hooks** (o equivalente em React às diretivas): abas, diálogo, menu, tooltip, foco por setas. O CSS lê os atributos ARIA que eles aplicam.

## Ver a documentação

```bash
npm install
npm run docs        # abre em http://localhost:5173
```

A documentação tem um menu lateral por categoria (Guias, Fundamentos, Ações, Formulários, Navegação, Conteúdo, Gráficos, Feedback, Blocos, IA, Modelos de tela e Roadmap), busca (`Ctrl K`) e troca de tema. `?theme=dark` abre direto no escuro.

Cada componente tem a própria página, sempre na mesma ordem: Exemplo, Anatomia, variações, Em uso, Propriedades, Classes, Tokens, Uso, Faça e não faça, Boas práticas, Escrita, Acessibilidade, Teclado, Leitor de tela, Checklist e Relacionados. Todo exemplo traz o código em HTML e em React, com botão de copiar.

- **Blocos** são peças maiores, prontas para uma tarefa: atividade, conversa, quadro, calendário de eventos, agenda, busca da ajuda, card de oferta, editor de código e markdown.
- **Modelos de tela** mostram a estrutura de página e 16 telas montadas com os componentes (listagem, detalhe, formulário, painel, configurações, assistente, primeiro uso, erro, login, listagem com painel, quadro, calendário, agenda, atendimento, central de ajuda e vitrine). Cada modelo traz a tela funcionando, o código, quando usar, as partes e os estados.
- As **regras de uso, de escrita e de acessibilidade** de cada página ficam em `docs/src/data/rules.json`, e as dos modelos em `docs/src/data/models.json`.

O que pode ficar desatualizado é gerado do código, não escrito à mão:

- **Propriedades** vêm dos tipos e dos comentários `/** */` em `src/react`. Para documentar uma prop, comente a prop.
- **Classes, estados e tokens** vêm do CSS compilado de `src/styles/components`.
- **O código dos exemplos** é gerado a partir do próprio exemplo renderizado na página.

Para adicionar uma página de componente, inclua um `componentPage({...})` no arquivo da categoria em `docs/src/pages/components/`. Um modelo de tela é um arquivo em `docs/src/pages/telas/` e um `modelPage({...})` em `docs/src/pages/modelos.tsx`: o código mostrado na página é o próprio arquivo da tela.

## Usar no app

```bash
npm install @moveon/ui
```

```tsx
// Tudo de uma vez (13,7 kB gzip)
import '@moveon/ui/styles.css';

// Ou só o que a tela usa (tokens + base + botão: 4,9 kB gzip)
import '@moveon/ui/tokens.css';
import '@moveon/ui/base.css';
import '@moveon/ui/css/button.css';

import { Button, Field, Input, useTabs } from '@moveon/ui';
```

Sem React, as mesmas classes servem em qualquer marcação:

```html
<button class="mo-button mo-button--primary mo-button--lg">Salvar</button>
<label class="mo-switch"><input type="checkbox" role="switch" /> Receber lembretes</label>
```

Em Sass, o pacote expõe mixins e uma função para ler tokens:

```scss
@use '@moveon/ui/scss' as mo;

.minha-tela {
  padding: mo.token('space/24');
  @include mo.text-style(h2);

  @include mo.down(mobile) {
    padding: mo.token('space/16');
  }
}
```

A fonte Inter não vem no pacote. Instale no app (por exemplo `@fontsource-variable/inter`) e sirva do próprio domínio, sem depender de CDN de terceiros.

## Tokens

O Figma tem três coleções de variáveis, e o código espelha as três:

| Camada | Arquivo | Vira | Exemplo |
| --- | --- | --- | --- |
| Primitivos | `tokens/primitives.tokens` | `--mo-color-primary-500`, `--mo-space-16` | valores crus |
| Tema (claro e escuro) | `tokens/themes.tokens` | `--mo-bg-surface`, `--mo-text-primary` | muda com `data-theme` |
| Componente (desktop, tablet, mobile) | `tokens/components.tokens` | `--mo-button-md-h` | muda por largura de tela |
| Tipografia | `tokens/typography.tokens` | `--mo-typography-h1-font-size` | estilos de texto |

`npm run tokens` lê esses arquivos e gera `src/styles/generated/` (não versionado). O nome do token no Figma vira o nome da custom property trocando `/` por `-`: `brand/subtle-hover` é `--mo-brand-subtle-hover`.

Regras de uso:

- Em componente e tela, use tokens de **tema** e de **componente**. Primitivos servem para compor os outros.
- Medidas saem em `rem` (respeitam o zoom de texto do navegador); raio e borda em `px`.
- Os modos do Figma viram media queries: tablet até 1023px, mobile até 767px. No mobile, por exemplo, o botão regular passa de 40px para 48px de altura.

### Atualizar a partir do Figma

1. Mudou uma variável no Figma: edite a linha correspondente em `tokens/*.tokens`.
2. Rode `npm run check`. Ele regenera os tokens, confere tipos e contraste e faz o build.
3. Abra `npm run docs` para ver o resultado.

Hoje `components.tokens` cobre os componentes já implementados (310 das 1.217 variáveis da coleção). Ao implementar um componente novo, copie as variáveis dele do Figma para o arquivo.

### Temas

```html
<html data-theme="light">   <!-- light, dark ou auto (segue o sistema) -->
<section data-theme="dark">…</section>   <!-- vale também para um trecho -->
```

## Acessibilidade (WCAG 2.1 AA)

- `npm run check:contrast` confere os pares de cor usados pelos componentes nos dois temas e quebra o build se algum ficar abaixo do mínimo.
- `npm run check:vars` confere se toda custom property usada no CSS final existe. Uma variável sem definição invalida a declaração sem avisar.
- `tokens/overrides.tokens` lista onde o código diverge do Figma para passar em AA (por exemplo `text/muted`, que no Figma dá 2,5:1). Cada linha tem o motivo. Corrigindo no Figma, apague a linha.
- Aviso conhecido: branco sobre o início índigo do gradiente de IA dá 4,47:1 (mínimo 4,5). Precisa de ajuste no Figma.
- Controles usam elementos nativos sempre que possível (`<dialog>`, `<details>`, `<progress>`, inputs), então foco, teclado e leitor de tela vêm do navegador.
- Foco sempre visível (`:focus-visible`), animações respeitam `prefers-reduced-motion`, e a página reflui até 320px sem rolagem horizontal.

## Convenções de CSS

- Prefixo `mo-`, BEM: `.mo-card`, `.mo-card--subtle`, `.mo-card__title`.
- Estado vem de pseudo-classes e atributos, não de classes: `:hover`, `:disabled`, `aria-selected`, `aria-current`, `aria-pressed`, `aria-expanded`, `aria-invalid`, `aria-busy`.
- Cada arquivo em `src/styles/components/` importa só os tokens do próprio componente, por isso dá para carregar um CSS por vez.
- O gradiente rosa e roxo (`--mo-gradient-ai`) é reservado para conteúdo e ações da IA.

## Estrutura

```
tokens/            variáveis do Figma em texto (fonte dos tokens)
scripts/           gerador de tokens, checagens (contraste, variáveis), build do CSS e dados da documentação
src/styles/        Sass: abstracts (mixins), tokens, base e components
src/react/         componentes finos e hooks de comportamento
docs/              documentação (Vite), roda em localhost
  src/pages/       conteúdo: guias, fundamentos, uma página por componente e os modelos de tela (telas/)
  src/data/        regras de uso e de acessibilidade de cada página
  src/generated/   propriedades, classes e tokens lidos do código (gerado, fora do git)
```

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run docs` | Documentação em `http://localhost:5173` |
| `npm run tokens` | Gera as custom properties a partir de `tokens/` |
| `npm run build` | Gera `dist/`: CSS (tudo, tokens, base e um por componente), JS (ESM e CJS) e tipos |
| `npm run docs:data` | Lê propriedades, classes e tokens do código para a documentação (o `docs` já roda) |
| `npm run check:vars` | Falha se o CSS usa uma custom property `--mo-*` que não foi definida |
| `npm run check` | Tokens, tipos, contraste, variáveis e build. Rode antes de abrir PR |
| `npm run release:dry` | `check` e mostra o que entraria no pacote, sem publicar |

## Publicação

O pacote vai para o npm público como `@moveon/ui`. O escopo `@moveon` precisa ser uma organização do npm controlada pela equipe. Se o nome não estiver livre, troque o `name` no `package.json` e os exemplos de import.

Como a publicação funciona, seguindo o plano de segurança:

- **Sem token guardado.** O workflow `release.yml` se identifica no npm por OIDC (trusted publishing) e gera provenance, que liga cada versão ao commit e ao build que a produziu.
- **Aprovação com 2FA.** A CI só deixa a versão em espera (`npm stage publish`). Ela vai ao ar quando uma pessoa roda `npm stage approve`, que pede o segundo fator.
- **Conteúdo conferido.** O pacote leva só `dist/` e `src/styles/` (lista `files`). Confira com `npm run release:dry`.
- **Sem script de instalação.** `.npmrc` tem `ignore-scripts=true`. Por isso `prepack` e `prepublishOnly` também não rodam, e o build é sempre explícito (`npm run check`).

### Preparação, uma única vez

1. Crie a organização `moveon` em npmjs.com (gratuita para pacotes públicos) e ative 2FA na conta.
2. Faça a primeira publicação da sua máquina, a partir da `main`. O npm só aceita configurar o trusted publisher para um pacote que já existe, então esta versão sai sem provenance.

   ```bash
   npm login
   npm ci && npm run check
   npm publish
   ```

3. No npmjs.com, em Settings do pacote, seção Trusted Publisher, escolha GitHub Actions e preencha: usuário `christianhsmartins`, repositório `moveon-ui`, workflow `release.yml`, environment `npm`. Deixe marcado só o `npm stage publish`. O mesmo pela linha de comando:

   ```bash
   npm trust github @moveon/ui --file release.yml --repo christianhsmartins/moveon-ui --env npm --allow-stage-publish
   ```

   Segundo a documentação do npm, uma configuração nova expira se não publicar em até 2 dias. Faça este passo perto do primeiro release.

4. Ainda em Settings, em Publishing access, marque "Require two-factor authentication and disallow tokens".
5. Opcional: em Settings do repositório no GitHub, Environments, `npm`, adicione um revisor obrigatório.

### A cada versão

1. Suba a versão em um PR: `npm version patch --no-git-tag-version` (ou `minor`, `major`).
2. Depois do merge, publique um Release no GitHub com a tag `vX.Y.Z` igual à versão do `package.json`. O workflow confere a tag, roda `npm run check` e envia a versão para aprovação.
3. Aprove da sua máquina:

   ```bash
   npm stage list @moveon/ui
   npm stage approve <stage-id>
   ```

Versões com sufixo, como `0.2.0-beta.1`, saem com a tag `next` e não viram `latest`.

Os comandos `npm stage` e `npm trust` foram conferidos com o npm 11.21.3, que vem com o Node 24. O fluxo completo só será exercitado no primeiro release real.

O pacote está como `"license": "UNLICENSED"`: o código fica visível, mas com todos os direitos reservados. Troque se a intenção for outra.

Para testar no app antes de publicar: `npm run build && npm pack` e instale o `.tgz` gerado.

## O que ainda não está aqui

Ficaram para as próximas entregas: Drawer, Rating, Rich text editor e Hero.

Limites conhecidos do que já existe:

- **Ícones**: o conjunto de `Icon` é provisório, em traço. Troque pelo conjunto oficial quando ele existir no Figma.
- **Gráficos**: a paleta de séries (`--mo-chart-1` a `--mo-chart-7`) foi escolhida no código e conferida para daltonismo e contraste; ainda não existe no Figma. Não há atualização em tempo real, zoom nem escala de tempo.
- **Tabela de dados**: sem redimensionar coluna.
- **Árvore**: sem arrastar para mover; para reordenar, use a lista reordenável.
- **Editor de código**: sem realce de sintaxe.
- **Markdown**: um subconjunto do GFM (títulos, listas, tarefas, tabelas, código, citações e avisos). HTML dentro do texto não é interpretado.
- Os testes de navegador (todas as páginas sem erro, axe nos dois temas, teclado e largura de celular) ainda rodam à mão, fora do repositório.
