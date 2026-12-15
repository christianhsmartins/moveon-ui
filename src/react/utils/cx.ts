export type ClassValue = string | false | null | undefined;

/** Junta nomes de classe, ignorando valores vazios. */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
