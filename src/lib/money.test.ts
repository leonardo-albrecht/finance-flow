import { formatMoney, parseMoney } from './money';

describe('parseMoney', () => {
  it.each([
    ['0', 0],
    ['12', 1200],
    ['12,5', 1250],
    ['1.234,56', 123456],
    ['1234,56', 123456],
    ['-10,00', -1000],
    ['-0', 0],
    [' 0,29 ', 29],
  ])('reads %p', (text, cents) => {
    expect(parseMoney(text)).toBe(cents);
  });

  it.each(['', 'abc', '1,234', '12.34', '1.23,00', '--1', '1.000.000.000,00'])(
    'rejects %p',
    (text) => {
      expect(parseMoney(text)).toBeNull();
    },
  );
});

describe('formatMoney', () => {
  it.each([
    [0, 'R$ 0,00'],
    [29, 'R$ 0,29'],
    [123456789, 'R$ 1.234.567,89'],
    [-1000, '-R$ 10,00'],
  ])('formats %p', (cents, text) => {
    expect(formatMoney(cents)).toBe(text);
  });
});
