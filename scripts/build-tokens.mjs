// Lê tokens/*.tokens (espelho das variáveis do Figma) e gera as CSS custom properties
// em src/styles/generated/. Rode com `npm run tokens`. Não edite os arquivos gerados.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readTokens, root } from './lib.mjs';

const outDir = join(root, 'src/styles/generated');
const PREFIX = 'mo';

// Modos da coleção "components" do Figma, do maior para o menor.
const BREAKPOINTS = { tablet: 1023.98, mobile: 767.98 };

const FONT_STACKS = {
  'ff/inter': `'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`,
  'ff/mono': `'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace`,
};

const cssName = (name) => `--${PREFIX}-${name.replace(/\//g, '-')}`;
const ref = (name) => `var(${cssName(name)})`;
const rem = (n) => (Number(n) === 0 ? '0' : `${Number(n) / 16}rem`);
const px = (n) => (Number(n) === 0 ? '0' : `${Number(n)}px`);

function primitiveValue(name, value) {
  const group = name.split('/')[0];
  switch (group) {
    case 'color':
    case 'ease':
    case 'fw':
    case 'z':
      return value;
    case 'space':
    case 'size':
    case 'fs':
    case 'lh':
      return rem(value);
    case 'grid':
      return name.includes('columns') ? value : rem(value);
    case 'ff':
      return FONT_STACKS[name];
    case 'opacity':
      return String(Number(value) / 100);
    case 'duration':
      return `${value}ms`;
    default: // radius, border-w, bp, ls, blur, shadow
      return px(value);
  }
}

const primitives = readTokens('primitives.tokens');
const primitiveNames = new Set(primitives.map(([n]) => n));

function alias(name, source) {
  if (!primitiveNames.has(name)) throw new Error(`${source}: apelido desconhecido "${name}"`);
  return ref(name);
}

function componentValue(name, value) {
  if (/^-?[\d.]+$/.test(value)) {
    const last = name.split('/').pop();
    const inPx = /^(radius|border)/.test(last) || name.startsWith('effect/');
    return inPx ? px(value) : rem(value);
  }
  return alias(value, name);
}

const block = (selector, decls, indent = '') =>
  decls.length ? `${indent}${selector} {\n${decls.map((d) => `${indent}  ${d}`).join('\n')}\n${indent}}\n` : '';

const HEADER = '// GERADO por scripts/build-tokens.mjs a partir de tokens/*.tokens. Não edite.\n';

function write(file, content) {
  const path = join(outDir, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, HEADER + content);
}

/** Emite declarações com variação por modo (desktop, tablet, mobile). */
function responsive(decls) {
  const base = [];
  const tablet = [];
  const mobile = [];
  for (const [prop, values] of decls) {
    const [d, t = d, m = t] = values;
    base.push(`${prop}: ${d};`);
    if (t !== d) tablet.push(`${prop}: ${t};`);
    if (m !== t) mobile.push(`${prop}: ${m};`);
  }
  let out = block(':root', base);
  if (tablet.length) out += `\n@media (max-width: ${BREAKPOINTS.tablet}px) {\n${block(':root', tablet, '  ')}}\n`;
  if (mobile.length) out += `\n@media (max-width: ${BREAKPOINTS.mobile}px) {\n${block(':root', mobile, '  ')}}\n`;
  return out;
}

rmSync(outDir, { recursive: true, force: true });
const json = { primitives: {}, themes: {}, typography: {}, components: {}, overrides: {} };

// 1. Primitivos
write(
  '_primitives.scss',
  block(
    ':root',
    primitives.map(([name, value]) => {
      json.primitives[name] = value;
      return `${cssName(name)}: ${primitiveValue(name, value)};`;
    }),
  ),
);

// 2. Temas (com os ajustes de acessibilidade por cima)
const themes = new Map(readTokens('themes.tokens'));
for (const [name, value] of readTokens('overrides.tokens')) {
  if (!themes.has(name)) throw new Error(`overrides.tokens: token de tema desconhecido "${name}"`);
  json.overrides[name] = { figma: themes.get(name), code: value };
  themes.set(name, value);
}
const light = [];
const dark = [];
for (const [name, value] of themes) {
  const [l, d] = value.split('|').map((s) => s.trim());
  json.themes[name] = { light: l, dark: d };
  light.push(`${cssName(name)}: ${alias(l, name)};`);
  dark.push(`${cssName(name)}: ${alias(d, name)};`);
}
write(
  '_themes.scss',
  [
    block(`:root,\n[data-theme='light']`, [...light, 'color-scheme: light;']),
    block(`[data-theme='dark']`, [...dark, 'color-scheme: dark;']),
    `@media (prefers-color-scheme: dark) {\n${block(`[data-theme='auto']`, [...dark, 'color-scheme: dark;'], '  ')}}\n`,
  ].join('\n'),
);

// 3. Tipografia
const TYPE_PROPS = ['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing'];
const typeDecls = [];
for (const [name, value] of readTokens('typography.tokens')) {
  const parts = value.split('|').map((s) => s.trim());
  json.typography[name] = Object.fromEntries(TYPE_PROPS.map((p, i) => [p, parts[i]]));
  parts.forEach((part, i) => {
    typeDecls.push([
      `--${PREFIX}-typography-${name}-${TYPE_PROPS[i]}`,
      part.split(',').map((v) => alias(v.trim(), `typography/${name}`)),
    ]);
  });
}
write('_typography.scss', responsive(typeDecls));

// 4. Componentes: um arquivo por componente, para o CSS de cada um carregar só os seus tokens
const groups = new Map();
for (const [name, value] of readTokens('components.tokens')) {
  const group = name.split('/')[0];
  json.components[name] = value;
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group).push([cssName(name), value.split(',').map((v) => componentValue(name, v.trim()))]);
}
for (const [group, decls] of groups) write(`components/_${group}.scss`, responsive(decls));

writeFileSync(join(outDir, 'tokens.json'), JSON.stringify(json, null, 2));
console.log(
  `tokens: ${primitives.length} primitivos, ${themes.size} de tema, ${typeDecls.length} de tipografia, ` +
    `${Object.keys(json.components).length} de componente em ${groups.size} arquivos`,
);
