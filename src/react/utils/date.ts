// Datas em ISO local (aaaa-mm-dd), sem fuso: o dia escolhido é o dia que a pessoa vê.

export interface DateRange {
  start: string | null;
  end: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

export const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function fromIso(iso: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toIso(date) === iso ? date : null;
}

export const todayIso = () => toIso(new Date());

export function addDays(iso: string, days: number): string {
  const date = fromIso(iso) ?? new Date();
  date.setDate(date.getDate() + days);
  return toIso(date);
}

export function addMonths(iso: string, months: number): string {
  const date = fromIso(iso) ?? new Date();
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
  return toIso(date);
}

/** ISO para dd/mm/aaaa. */
export function formatDate(iso: string | null | undefined): string {
  const date = fromIso(iso);
  return date ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}` : '';
}

/** dd/mm/aaaa para ISO. Devolve null para data que não existe. */
export function parseDate(text: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return fromIso(iso) ? iso : null;
}

/** hh:mm válido (24 h) ou null. */
export function parseTime(text: string): string | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? `${pad(hour)}:${pad(minute)}` : null;
}
