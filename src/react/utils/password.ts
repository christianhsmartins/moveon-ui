// Regras, força e geração de senha. Mede as regras cumpridas; não adivinha se a senha é comum.

export interface PasswordRules {
  /** Tamanho da senha gerada (padrão 14) ou tamanho mínimo exigido (padrão 8). */
  length?: number;
  /** Exige ou inclui letra maiúscula. Padrão: true. */
  uppercase?: boolean;
  /** Exige ou inclui letra minúscula. Padrão: true. */
  lowercase?: boolean;
  /** Exige ou inclui número. Padrão: true. */
  digits?: boolean;
  /** Exige ou inclui símbolo. Padrão: true. */
  special?: boolean;
}

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordStrengthResult {
  /** Nível de 0 (vazia) até a quantidade de níveis. */
  level: number;
  /** Ids das regras cumpridas. */
  met: string[];
  /** Ids das regras que faltam. */
  missing: string[];
  /** Todas as regras cumpridas. */
  valid: boolean;
}

// Sem caracteres que se confundem (0 e O, 1 e l).
const SETS = {
  uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  lowercase: 'abcdefghijkmnopqrstuvwxyz',
  digits: '23456789',
  special: '!@#$%&*?-_=+',
} as const;

const GROUPS = {
  uppercase: /\p{Lu}/u,
  lowercase: /\p{Ll}/u,
  digits: /\p{Nd}/u,
  special: /[^\p{L}\p{N}\s]/u,
} as const;

const LABELS: Record<keyof typeof GROUPS, string> = {
  uppercase: 'Uma letra maiúscula',
  lowercase: 'Uma letra minúscula',
  digits: 'Um número',
  special: 'Um símbolo, como ! @ # $',
};

function randomIndex(size: number): number {
  const limit = Math.floor(0x1_0000_0000 / size) * size;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while ((buffer[0] as number) >= limit);
  return (buffer[0] as number) % size;
}

/** Gera uma senha forte com sorteio criptográfico, com pelo menos um caractere de cada grupo pedido. */
export function generatePassword(rules: PasswordRules = {}): string {
  const groups = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((key) => rules[key] !== false).map((key) => SETS[key]);
  const pool = groups.length ? groups : [SETS.lowercase];
  const length = Math.max(rules.length ?? 14, pool.length);
  const chars = pool.map((group) => group[randomIndex(group.length)] as string);
  const all = pool.join('');
  while (chars.length < length) chars.push(all[randomIndex(all.length)] as string);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j] as string, chars[i] as string];
  }
  return chars.join('');
}

/** Lista de regras a partir do mesmo objeto que gera a senha. `length` é o tamanho mínimo (padrão 8). */
export function passwordRules(config: PasswordRules = {}): PasswordRule[] {
  const length = Math.max(1, config.length ?? 8);
  const rules: PasswordRule[] = [{ id: 'length', label: `Pelo menos ${length} caracteres`, test: (value) => [...value].length >= length }];
  for (const group of Object.keys(GROUPS) as (keyof typeof GROUPS)[]) {
    if (config[group] !== false) rules.push({ id: group, label: LABELS[group], test: (value) => GROUPS[group].test(value) });
  }
  return rules;
}

/** Mede a senha contra as regras. O nível só chega ao máximo com todas cumpridas. */
export function passwordStrength(value: string | null | undefined, rules: PasswordRules | readonly PasswordRule[] = {}, levels = 4): PasswordStrengthResult {
  const text = value ?? '';
  const list = Array.isArray(rules) ? (rules as readonly PasswordRule[]) : passwordRules(rules as PasswordRules);
  const met = list.filter((rule) => rule.test(text)).map((rule) => rule.id);
  const missing = list.filter((rule) => !met.includes(rule.id)).map((rule) => rule.id);
  const valid = list.length > 0 && missing.length === 0;
  const level = !text || !list.length || levels < 1 ? 0 : valid ? levels : Math.min(Math.max(levels - 1, 1), Math.max(1, Math.floor((met.length / list.length) * levels)));
  return { level, met, missing, valid };
}
