// Calendar dates are plain "yyyy-mm-dd" strings, so no time zone can shift them.

const PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const pad = (value: number) => String(value).padStart(2, '0');

/** Reads "dd/mm/aaaa". Returns null when the date does not exist. */
export function parseDate(text: string): string | null {
  const match = PATTERN.exec(text);
  if (!match) return null;

  const [, day = '', month = '', year = ''] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const iso = `${year}-${month}-${day}`;
  // Date rolls 31/04 over to May, so a changed value means the input was not a real date.
  return Number(year) >= 1900 && date.toISOString().startsWith(iso) ? iso : null;
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export const todayIso = (now = new Date()): string =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

/** Inserts the slashes while the user types digits. */
export function maskDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

// A month is a "yyyy-mm" string.

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const currentMonth = (now = new Date()): string => todayIso(now).slice(0, 7);

export function addMonths(month: string, offset: number): string {
  const [year = 0, number = 1] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

export function monthLabel(month: string): string {
  const [year, number = 1] = month.split('-').map(Number);
  return `${MONTH_NAMES[number - 1]} de ${year}`;
}

export const monthRange = (month: string) => ({
  start: `${month}-01`,
  nextStart: `${addMonths(month, 1)}-01`,
});
