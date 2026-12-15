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

A documentação mostra todos os tokens e componentes ao vivo, com troca de tema. `?theme=dark` abre direto no escuro.

## Usar no app

```bash
npm install moveon-ui
```

```tsx
// Tudo de uma vez (13,7 kB gzip)
import 'moveon-ui/styles.css';

// Ou só o que a tela usa (tokens + base + botão: 4,9 kB gzip)
import 'moveon-ui/tokens.css';
import 'moveon-ui/base.css';
import 'moveon-ui/css/button.css';

import { Button, Field, Input, useTabs } from 'moveon-ui';
```

Sem React, as mesmas classes servem em qualquer marcação:

```html
<button class="mo-button mo-button--primary mo-button--lg">Salvar</button>
<label class="mo-switch"><input type="checkbox" role="switch" /> Receber lembretes</label>
```

Em Sass, o pacote expõe mixins e uma função para ler tokens:

```scss
@use 'moveon-ui/scss' as mo;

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
scripts/           gerador de tokens, checagem de contraste e build do CSS
src/styles/        Sass: abstracts (mixins), tokens, base e components
src/react/         componentes finos e hooks de comportamento
docs/              documentação (Vite), roda em localhost
```

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run docs` | Documentação em `http://localhost:5173` |
| `npm run tokens` | Gera as custom properties a partir de `tokens/` |
| `npm run build` | Gera `dist/`: CSS (tudo, tokens, base e um por componente), JS (ESM e CJS) e tipos |
| `npm run check` | Tokens, tipos, contraste e build. Rode antes de abrir PR |
| `npm run release:dry` | `check` e mostra o que entraria no pacote, sem publicar |

## Publicação

O pacote está com `"private": true` para não ser publicado por engano: um pacote sem escopo vai para o npm como **público**. Antes da primeira versão é preciso decidir o registro e o nome (com escopo).

Quando for publicar, seguindo o plano de segurança:

- Publique pela CI com identidade OIDC (trusted publishing e `--provenance`), sem token de longa duração.
- Conta do npm ou do GitHub com 2FA.
- O pacote leva só `dist/` e `src/styles/` (lista `files`). Confira com `npm run release:dry`.
- `.npmrc` tem `ignore-scripts=true`: dependências não rodam script na instalação. Por isso `prepack` e `prepublishOnly` também não rodam; o build é sempre explícito (`npm run check`).

Para testar no app antes de publicar: `npm run build && npm pack` e instale o `.tgz` gerado.

## O que ainda não está aqui

Do Figma, ficaram para as próximas entregas: Calendar, date e time picker, Stepper, Agenda, Notification (painel), Popover, Drawer, Combobox, Command palette, Slider, Rating, File upload, Rich text editor, Tree, Timeline, Carousel, Header e footer, Hero e o conjunto de ícones.
