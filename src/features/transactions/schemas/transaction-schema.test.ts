import { transactionSchema } from './transaction-schema';

const valid = {
  kind: 'expense',
  accountId: 'a1',
  categoryId: 'c1',
  amount: '1.234,56',
  date: '31/12/2026',
  description: '  Mercado ',
};

it('turns the text fields into database values', () => {
  expect(transactionSchema.parse(valid)).toEqual({
    ...valid,
    amount: 123456,
    date: '2026-12-31',
    description: 'Mercado',
  });
});

it.each([
  ['amount', '0'],
  ['amount', '-5'],
  ['amount', 'x'],
  ['date', '31/02/2026'],
  ['categoryId', ''],
  ['accountId', ''],
  ['description', 'x'.repeat(141)],
])('rejects %s = %p', (field, value) => {
  const result = transactionSchema.safeParse({ ...valid, [field]: value });

  expect(result.error?.issues[0]?.path).toEqual([field]);
});
