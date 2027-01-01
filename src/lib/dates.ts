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
