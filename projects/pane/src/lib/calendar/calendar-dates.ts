// Days are ISO strings (YYYY-MM-DD), months YYYY-MM; both compare as text. All arithmetic is in UTC,
// so that no time zone can shift a day.

const pad = (n: number, length = 2) => String(n).padStart(length, '0');

export function isDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}$/.test(value);
}
/** The day, or the first day of a month. */
export function toDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1));
}
function toIso(date: Date): string {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}
export function monthOf(day: string): string {
  return day.slice(0, 7);
}
export function dayIn(month: string, day: number): string {
  return `${month}-${pad(day)}`;
}
export function addDays(day: string, n: number): string {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + n);
  return toIso(date);
}
export function addMonths(month: string, n: number): string {
  const date = toDate(month);
  date.setUTCMonth(date.getUTCMonth() + n);
  return monthOf(toIso(date));
}
export function daysIn(month: string): number {
  const date = toDate(addMonths(month, 1));
  date.setUTCDate(0);
  return date.getUTCDate();
}
/** 0 = Monday. */
export function weekday(day: string): number {
  return (toDate(day).getUTCDay() + 6) % 7;
}
/** Today on the clock of the person, not in UTC. */
export function localToday(): string {
  const now = new Date();
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
