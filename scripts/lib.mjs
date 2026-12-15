import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Lê um arquivo tokens/*.tokens e devolve pares [nome, valor]. */
export function readTokens(file) {
  const entries = [];
  for (const raw of readFileSync(join(root, 'tokens', file), 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf(' = ');
    if (i < 0) throw new Error(`${file}: linha inválida: ${line}`);
    entries.push([line.slice(0, i).trim(), line.slice(i + 3).trim()]);
  }
  return entries;
}
