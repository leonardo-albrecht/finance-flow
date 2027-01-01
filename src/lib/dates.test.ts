import {
  addMonths,
  formatDate,
  maskDate,
  monthLabel,
  monthRange,
  parseDate,
  todayIso,
} from './dates';

describe('parseDate', () => {
  it.each([
    ['01/01/2027', '2027-01-01'],
    ['29/02/2028', '2028-02-29'],
  ])('reads %p', (text, iso) => {
    expect(parseDate(text)).toBe(iso);
  });

  it.each(['', '1/1/2027', '29/02/2027', '31/04/2027', '00/01/2027', '01/13/2027', '01/01/0099'])(
    'rejects %p',
    (text) => {
      expect(parseDate(text)).toBeNull();
    },
  );
});

it('formats a database date without shifting time zones', () => {
  expect(formatDate('2027-01-01')).toBe('01/01/2027');
});

it('uses the local day as today', () => {
  expect(todayIso(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
});

it.each([
  ['0', '0'],
  ['010', '01/0'],
  ['01012027', '01/01/2027'],
  ['01/01/20279', '01/01/2027'],
])('masks %p as %p', (typed, masked) => {
  expect(maskDate(typed)).toBe(masked);
});

it.each([
  ['2027-01', -1, '2026-12'],
  ['2026-12', 1, '2027-01'],
])('moves %s by %i months', (month, offset, expected) => {
  expect(addMonths(month, offset)).toBe(expected);
});

it('names a month in Portuguese', () => {
  expect(monthLabel('2027-03')).toBe('Março de 2027');
});

it('gives the first day of the month and of the next one', () => {
  expect(monthRange('2026-12')).toEqual({ start: '2026-12-01', nextStart: '2027-01-01' });
});
