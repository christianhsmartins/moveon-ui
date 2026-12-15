// Gera docs/src/generated/api.json: o que a documentação mostra nas tabelas de
// propriedades, classes e tokens sai do próprio código, para nunca ficar desatualizado.
//   - classes, modificadores, elementos, estados e tokens: lidos do CSS compilado
//   - propriedades e padrões dos componentes React: lidos dos arquivos .tsx
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as sass from 'sass';
import ts from 'typescript';
import { root } from './lib.mjs';

const stylesDir = join(root, 'src/styles');
const tokens = JSON.parse(readFileSync(join(stylesDir, 'generated/tokens.json'), 'utf8'));
const cssVar = (name) => `--mo-${name.replace(/\//g, '-')}`;
const componentVars = new Set(Object.keys(tokens.components).map(cssVar));

// ---------------------------------------------------------------- CSS

/** Regras "seletor { declarações }" do CSS, entrando em @media e afins. */
function cssRules(css) {
  const rules = [];
  const walk = (start, end) => {
    let i = start;
    while (i < end) {
      const open = css.indexOf('{', i);
      if (open < 0 || open >= end) break;
      const prelude = css.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (depth && j < css.length) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') depth--;
        j++;
      }
      if (/^@(media|supports|container|layer)/.test(prelude)) walk(open + 1, j - 1);
      else if (!prelude.startsWith('@')) rules.push({ selector: prelude, body: css.slice(open + 1, j - 1) });
      i = j;
    }
  };
  walk(0, css.length);
  return rules;
}

const blockOf = (className) => className.split(/--|__/)[0];
const STATE = /\[((?:aria|data)-[a-z-]+)(?:[~|^$*]?=["']?([^"'\]]*)["']?)?\]|:(disabled|checked|indeterminate|read-only|placeholder-shown)\b|\[(open|disabled|readonly)\]/g;

const blocks = {};
const ensure = (name, file) => (blocks[name] ??= { file, modifiers: new Set(), elements: new Set(), states: new Set(), tokens: new Set(), theme: new Set() });

for (const fileName of readdirSync(join(stylesDir, 'components')).filter((f) => f.endsWith('.scss'))) {
  const file = fileName.slice(1, -5);
  const { css } = sass.compile(join(stylesDir, 'components', fileName), { style: 'compressed', loadPaths: [stylesDir] });
  for (const { selector, body } of cssRules(css)) {
    for (const part of selector.split(',')) {
      const classes = part.match(/\.mo-[a-z0-9_-]+/g);
      if (!classes) continue;
      const owner = blockOf(classes[0].slice(1));
      const block = ensure(owner, file);
      for (const cls of classes.map((c) => c.slice(1))) {
        const target = ensure(blockOf(cls), file);
        if (cls.includes('__')) target.elements.add(cls.replace(/--.*$/, ''));
        if (cls.includes('--')) target.modifiers.add(cls);
      }
      for (const match of part.matchAll(STATE)) {
        const [, attr, value, pseudo, bare] = match;
        if (attr) block.states.add(value ? `${attr}="${value}"` : attr);
        else block.states.add(pseudo ?? bare);
      }
      for (const [, name] of body.matchAll(/var\((--mo-[a-z0-9-]+)/g)) {
        (componentVars.has(name) ? block.tokens : block.theme).add(name);
      }
    }
  }
}

// ---------------------------------------------------------------- React

const interfaces = {}; // nome -> nó (interface ou alias de tipo)
const unions = {}; // alias de união de literais -> texto, para mostrar os valores na tabela
const typeDefaults = {}; // padrões declarados em funções auxiliares, como buttonClassName({ size = 'md' })
const components = {};
const hooks = {};

const docOf = (node) =>
  (node.jsDoc ?? [])
    .map((d) => (typeof d.comment === 'string' ? d.comment : (d.comment ?? []).map((c) => c.text).join('')))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

function parse(file) {
  return ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

const sources = [];
for (const dir of ['components', 'hooks']) {
  for (const f of readdirSync(join(root, 'src/react', dir))) sources.push([dir, parse(join(root, 'src/react', dir, f))]);
}

for (const [, source] of sources) {
  source.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node)) interfaces[node.name.text] = node;
    if (ts.isTypeAliasDeclaration(node)) {
      interfaces[node.name.text] = node;
      if (ts.isUnionTypeNode(node.type) || ts.isLiteralTypeNode(node.type)) unions[node.name.text] = node.type.getText();
    }
  });
}

for (const [, source] of sources) {
  source.forEachChild((node) => {
    const param = ts.isFunctionDeclaration(node) ? node.parameters[0] : undefined;
    if (param?.type && ts.isTypeReferenceNode(param.type)) typeDefaults[param.type.typeName.getText()] = defaultsOf(param);
  });
}

/** Membros declarados por nós mesmos e os atributos nativos que o tipo herda. */
function resolve(typeNode, seen = new Set()) {
  const out = { members: [], natives: [] };
  if (!typeNode) return out;
  const merge = (other) => {
    out.members.push(...other.members);
    out.natives.push(...other.natives);
  };
  const fromMembers = (members, owner) => {
    for (const m of members) {
      if (!ts.isPropertySignature(m) || !m.type) continue;
      const text = m.type.getText().replace(/\s+/g, ' ');
      const name = m.name.getText();
      out.members.push({ name, type: unions[text] ?? text, optional: Boolean(m.questionToken), doc: docOf(m), default: typeDefaults[owner]?.[name] ?? '' });
    }
  };
  if (ts.isTypeLiteralNode(typeNode)) fromMembers(typeNode.members);
  else if (ts.isIntersectionTypeNode(typeNode)) typeNode.types.forEach((t) => merge(resolve(t, seen)));
  else if (ts.isTypeReferenceNode(typeNode) || ts.isExpressionWithTypeArguments(typeNode)) {
    const name = (typeNode.typeName ?? typeNode.expression).getText();
    if (name === 'Omit' && typeNode.typeArguments) {
      const inner = resolve(typeNode.typeArguments[0], seen);
      const omitted = [...typeNode.typeArguments[1].getText().matchAll(/'([^']+)'/g)].map((m) => m[1]);
      inner.members = inner.members.filter((m) => !omitted.includes(m.name));
      merge(inner);
    } else if (/HTMLAttributes$/.test(name)) {
      const element = typeNode.typeArguments?.[0]?.getText().match(/^HTML(.*)Element$/)?.[1] ?? '';
      const tags = { '': 'elemento', Div: 'div', Span: 'span', Button: 'button', Anchor: 'a', Input: 'input', TextArea: 'textarea', Select: 'select', Progress: 'progress', Dialog: 'dialog', LI: 'li' };
      out.natives.push(tags[element] ?? element.toLowerCase());
    } else if (interfaces[name] && !seen.has(name)) {
      seen.add(name);
      const decl = interfaces[name];
      if (ts.isInterfaceDeclaration(decl)) {
        fromMembers(decl.members, name);
        for (const clause of decl.heritageClauses ?? []) clause.types.forEach((t) => merge(resolve(t, seen)));
      } else merge(resolve(decl.type, seen));
    }
  }
  return out;
}

/** Valores padrão vêm da desestruturação dos parâmetros: ({ size = 'md' }). */
function defaultsOf(param) {
  const defaults = {};
  if (param && ts.isObjectBindingPattern(param.name)) {
    for (const el of param.name.elements) {
      if (el.initializer && ts.isIdentifier(el.name)) defaults[(el.propertyName ?? el.name).getText()] = el.initializer.getText();
    }
  }
  return defaults;
}

function register(name, doc, typeNode, param, target) {
  const { members, natives } = resolve(typeNode);
  const defaults = defaultsOf(param);
  const seen = new Set();
  target[name] = {
    doc,
    natives: [...new Set(natives)],
    props: members
      .filter((m) => !seen.has(m.name) && seen.add(m.name) && m.name !== 'className')
      .map((m) => ({ ...m, default: defaults[m.name] ?? m.default })),
  };
}

for (const [dir, source] of sources) {
  source.forEachChild((node) => {
    const exported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!exported) return;
    if (ts.isFunctionDeclaration(node) && node.name) {
      const name = node.name.text;
      const param = node.parameters[0];
      if (dir === 'hooks') register(name, docOf(node), param?.type, param, hooks);
      else if (/^[A-Z]/.test(name)) register(name, docOf(node), param?.type, param, components);
    }
    if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        const call = decl.initializer;
        if (!call || !ts.isCallExpression(call) || call.expression.getText() !== 'forwardRef') continue;
        const fn = call.arguments[0];
        register(decl.name.getText(), docOf(node), call.typeArguments?.[1], fn?.parameters?.[0], components);
      }
    }
  });
}

// ---------------------------------------------------------------- saída

const sorted = (set) => [...set].sort();
const out = {
  blocks: Object.fromEntries(
    Object.entries(blocks).map(([name, b]) => [
      name,
      { file: b.file, modifiers: sorted(b.modifiers), elements: sorted(b.elements), states: sorted(b.states), tokens: sorted(b.tokens), theme: sorted(b.theme) },
    ]),
  ),
  components,
  hooks,
};

const outDir = join(root, 'docs/src/generated');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'api.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`docs: ${Object.keys(out.blocks).length} blocos de CSS, ${Object.keys(components).length} componentes e ${Object.keys(hooks).length} hooks`);
