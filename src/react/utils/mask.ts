// Máscara de campo sem dependência: formata, tira a máscara e diz se está completa.
// Padrões: `0` número, `A` letra ou número, `S` letra; qualquer outro caractere é literal
// (use `\` antes de 0, A ou S para tratá-los como literal). Vários padrões: lista ou `a||b`.

export type MaskPreset = 'cpf' | 'cnpj' | 'cpf-cnpj' | 'cep' | 'phone';
export type MaskValue = MaskPreset | string | readonly string[];

interface Slot {
  literal?: string;
  test?: RegExp;
}

interface Pattern {
  source: string;
  slots: Slot[];
  tokens: RegExp[];
}

export interface Mask {
  patterns: Pattern[];
  uppercase: boolean;
}

export interface Masked {
  /** Texto com a máscara, como aparece no campo. */
  text: string;
  /** Só o que foi digitado. */
  raw: string;
  /** Posição de cada caractere digitado dentro de `text`. */
  positions: number[];
  /** Preenchida até o fim. */
  complete: boolean;
  pattern?: Pattern;
}

const DIGIT = /\d/;
const TOKENS: Record<string, RegExp> = { '0': DIGIT, A: /[A-Za-z0-9]/, S: /[A-Za-z]/ };

const PRESETS: Record<MaskPreset, { patterns: string[]; uppercase?: boolean }> = {
  cpf: { patterns: ['000.000.000-00'] },
  cnpj: { patterns: ['AA.AAA.AAA/AAAA-00'], uppercase: true },
  'cpf-cnpj': { patterns: ['000.000.000-00', 'AA.AAA.AAA/AAAA-00'], uppercase: true },
  cep: { patterns: ['00000-000'] },
  phone: { patterns: ['(00) 0000-0000', '(00) 00000-0000'] },
};

export const EMPTY_MASKED: Masked = { text: '', raw: '', positions: [], complete: false };
const cache = new Map<string, Mask>();

function compile(source: string): Pattern {
  const slots: Slot[] = [];
  for (let i = 0; i < source.length; i++) {
    const char = source[i] as string;
    if (char === '\\' && i + 1 < source.length) slots.push({ literal: source[++i] });
    else if (TOKENS[char]) slots.push({ test: TOKENS[char] });
    else slots.push({ literal: char });
  }
  return { source, slots, tokens: slots.flatMap((slot) => (slot.test ? [slot.test] : [])) };
}

export function resolveMask(value: MaskValue | null | undefined, uppercase = false): Mask {
  const preset = typeof value === 'string' && Object.hasOwn(PRESETS, value) ? PRESETS[value as MaskPreset] : undefined;
  const sources = preset ? preset.patterns : typeof value === 'string' ? value.split('||').map((part) => part.trim()) : [...(value ?? [])];
  const upper = uppercase || Boolean(preset?.uppercase);
  const key = (upper ? '^' : '') + sources.join('||');
  let mask = cache.get(key);
  if (!mask) {
    const patterns = sources
      .filter(Boolean)
      .map(compile)
      .filter((pattern) => pattern.tokens.length)
      .sort((a, b) => a.tokens.length - b.tokens.length);
    cache.set(key, (mask = { patterns, uppercase: upper }));
  }
  return mask;
}

const accepts = (mask: Mask, char: string) => mask.patterns.some((pattern) => pattern.tokens.some((token) => token.test(char)));

function fit(mask: Mask, chars: string): { pattern: Pattern; raw: string } {
  const text = mask.uppercase ? chars.toUpperCase() : chars;
  for (const pattern of mask.patterns) {
    if (text.length <= pattern.tokens.length && [...text].every((char, index) => pattern.tokens[index]?.test(char))) return { pattern, raw: text };
  }
  const pattern = mask.patterns[mask.patterns.length - 1] as Pattern;
  let raw = '';
  for (const char of text) {
    if (raw.length >= pattern.tokens.length) break;
    if (pattern.tokens[raw.length]?.test(char)) raw += char;
  }
  return { pattern, raw };
}

function render(pattern: Pattern, raw: string): Masked {
  let text = '';
  let pending = '';
  const positions: number[] = [];
  for (const slot of pattern.slots) {
    if (slot.literal !== undefined) {
      pending += slot.literal;
      continue;
    }
    if (positions.length >= raw.length) break;
    text += pending + (raw[positions.length] ?? '');
    pending = '';
    positions.push(text.length - 1);
  }
  const complete = raw.length === pattern.tokens.length;
  return { text: complete ? text + pending : text, raw, positions, complete, pattern };
}

/** Aplica a máscara a uma sequência já sem máscara. */
export function applyMask(mask: Mask, chars: string): Masked {
  if (!mask.patterns.length) return { ...EMPTY_MASKED, text: chars, raw: chars };
  const { pattern, raw } = fit(mask, chars);
  return render(pattern, raw);
}

function extract(pattern: Pattern, text: string): string {
  let raw = '';
  let at = 0;
  for (const slot of pattern.slots) {
    if (at >= text.length) break;
    if (slot.literal !== undefined) {
      if (text[at] === slot.literal) at++;
      continue;
    }
    while (at < text.length && !slot.test?.test(text[at] as string)) at++;
    if (at < text.length) raw += text[at++];
  }
  return raw;
}

/** Lê um texto com ou sem máscara (valor inicial, valor colado). */
export function parseMask(mask: Mask, text: string): Masked {
  let best = '';
  for (const pattern of mask.patterns) {
    const raw = extract(pattern, text);
    if (raw.length > best.length) best = raw;
  }
  return applyMask(mask, mask.patterns.length ? best : text);
}

/** Mostra um valor com a máscara: formatMask('12345678909', 'cpf') devolve "123.456.789-09". */
export function formatMask(value: string | number | null | undefined, mask: MaskValue, uppercase = false): string {
  return value == null ? '' : parseMask(resolveMask(mask, uppercase), String(value)).text;
}

/** Tira a máscara: unmask('123.456.789-09', 'cpf') devolve "12345678909". */
export function unmask(value: string | number | null | undefined, mask: MaskValue, uppercase = false): string {
  return value == null ? '' : parseMask(resolveMask(mask, uppercase), String(value)).raw;
}

/** Diz se o valor preenche a máscara até o fim. */
export function isMaskComplete(value: string | number | null | undefined, mask: MaskValue): boolean {
  return value != null && parseMask(resolveMask(mask), String(value)).complete;
}

/** Máscara só de números: o campo pode pedir o teclado numérico. */
export const isNumericMask = (mask: Mask) => mask.patterns.length > 0 && mask.patterns.every((pattern) => pattern.tokens.every((token) => token === DIGIT));

/**
 * Calcula o novo valor depois de uma edição no campo, sabendo o que havia antes e onde está o cursor.
 * Devolve o resultado e quantos caracteres digitados ficam antes do cursor.
 */
export function editMask(mask: Mask, previous: Masked, next: string, caret: number, inputType?: string): { result: Masked; caretCount: number } {
  if (!mask.patterns.length) {
    const result = applyMask(mask, next);
    return { result, caretCount: result.raw.length };
  }
  const { text: before, raw, positions } = previous;
  const tail = next.length - caret;
  // O fim do texto mudou (colar, preenchimento automático): lê tudo de novo.
  if (tail > before.length || before.slice(before.length - tail) !== next.slice(caret)) {
    const result = parseMask(mask, next);
    return { result, caretCount: result.raw.length };
  }
  let head = 0;
  const limit = Math.min(before.length - tail, caret);
  while (head < limit && before[head] === next[head]) head++;
  const typed = [...next.slice(head, caret)].filter((char) => accepts(mask, char)).join('');
  const kept = positions.filter((position) => position < head).length;
  const after = positions.filter((position) => position < before.length - tail).length;
  let chars = raw.slice(0, kept) + typed + raw.slice(after);
  let caretCount = kept + typed.length;
  // Apagou só um separador: apaga o caractere vizinho.
  if (!typed && kept === after && before.length - tail > head) {
    if (inputType === 'deleteContentForward') chars = raw.slice(0, kept) + raw.slice(kept + 1);
    else if (kept > 0) {
      chars = raw.slice(0, kept - 1) + raw.slice(kept);
      caretCount = kept - 1;
    }
  }
  return { result: applyMask(mask, chars), caretCount };
}

/** Posição do cursor no texto com máscara, depois de `count` caracteres digitados. */
export const caretAfter = (result: Masked, count: number) =>
  count >= result.raw.length ? result.text.length : count <= 0 ? (result.positions[0] ?? 0) : (result.positions[count - 1] ?? 0) + 1;
