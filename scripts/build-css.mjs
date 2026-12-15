// Compila o Sass para dist/: styles.css (tudo), tokens.css, base.css e um CSS por componente em dist/css/.
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as sass from 'sass';
import { root } from './lib.mjs';

const src = join(root, 'src/styles');
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true }); // build limpo: o tsup roda depois e não apaga nada
mkdirSync(join(dist, 'css'), { recursive: true });

const compile = (from, to) => {
  const { css } = sass.compile(join(src, from), { style: 'compressed', loadPaths: [src] });
  writeFileSync(join(dist, to), css);
  return css.length;
};

const total = compile('index.scss', 'styles.css');
compile('tokens.scss', 'tokens.css');
compile('base.scss', 'base.css');
const components = readdirSync(join(src, 'components')).filter((f) => f.endsWith('.scss'));
for (const file of components) compile(`components/${file}`, `css/${file.slice(1, -5)}.css`);
copyFileSync(join(src, 'generated/tokens.json'), join(dist, 'tokens.json'));
console.log(`css: styles.css ${(total / 1024).toFixed(1)} kB, ${components.length} arquivos por componente`);
