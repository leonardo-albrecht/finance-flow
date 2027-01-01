// Money is handled as integer cents; no floating point arithmetic is involved.

export const MAX_CENTS = 99_999_999_999;

const PATTERN = /^(-)?(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{1,2}))?$/;

/** Reads pt-BR text such as "1.234,56". Returns null when it is not a valid amount. */
export function parseMoney(text: string): number | null {
  const match = PATTERN.exec(text.trim());
  if (!match) return null;

  const [, sign, integer = '', fraction = ''] = match;
  const cents = Number(integer.replaceAll('.', '')) * 100 + Number(fraction.padEnd(2, '0'));
  if (cents > MAX_CENTS) return null;

  return sign && cents > 0 ? -cents : cents;
}

/** Text accepted by parseMoney, used to fill an input: "1.234,56". */
export function toMoneyInput(cents: number): string {
  const digits = String(Math.abs(cents)).padStart(3, '0');
  const integer = digits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cents < 0 ? '-' : ''}${integer},${digits.slice(-2)}`;
}

export function formatMoney(cents: number): string {
  return `${cents < 0 ? '-' : ''}R$ ${toMoneyInput(Math.abs(cents))}`;
}
