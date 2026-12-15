// Confere se toda custom property --mo-* usada no CSS final está definida em algum lugar dele.
// Uma variável usada e não definida invalida a declaração inteira sem avisar (o valor volta ao inicial).
// Falha (exit 1) se houver alguma sem valor de reserva. Rode com `npm run check:vars`.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const styles = join(dirname(fileURLToPath(import.meta.url)), '../src/styles');
const { css } = sass.compile(join(styles, 'index.scss'), { loadPaths: [styles] });

const defined = new Set([...css.matchAll(/(--mo-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const used = new Map();
for (const [, name, next] of css.matchAll(/var\(\s*(--mo-[a-z0-9-]+)\s*([,)])/g)) {
  // Com valor de reserva (`var(--x, reserva)`) a declaração continua válida.
  used.set(name, (used.get(name) ?? true) && next === ')');
}

const missing = [...used].filter(([name, noFallback]) => noFallback && !defined.has(name)).map(([name]) => name);
if (missing.length) {
  console.error(`variáveis usadas e não definidas (${missing.length}):\n  ${missing.join('\n  ')}`);
  console.error('Falta um @use do arquivo gerado em src/styles/generated/components, ou o token não existe em tokens/.');
  process.exit(1);
}
console.log(`variáveis: ${used.size} usadas, todas definidas`);
