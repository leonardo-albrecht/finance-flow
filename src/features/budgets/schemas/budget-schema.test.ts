import { budgetSchema, budgetStatus } from './budget-schema';

describe('budgetSchema', () => {
  it('turns the limit into cents', () => {
    expect(budgetSchema.parse({ categoryId: 'c1', limit: '500' })).toEqual({
      categoryId: 'c1',
      limit: 50000,
    });
  });

  it.each([
    [{ categoryId: '', limit: '1' }, 'categoryId'],
    [{ categoryId: 'c1', limit: '0' }, 'limit'],
    [{ categoryId: 'c1', limit: '-1' }, 'limit'],
    [{ categoryId: 'c1', limit: 'abc' }, 'limit'],
  ])('rejects %p', (values, field) => {
    expect(budgetSchema.safeParse(values).error?.issues[0]?.path).toEqual([field]);
  });
});

describe('budgetStatus', () => {
  it.each([
    [0, 10000, 0, 'Restam R$ 100,00'],
    [9999, 10000, 99, 'Restam R$ 0,01'],
    [10000, 10000, 100, 'Limite atingido'],
    [10001, 10000, 100, 'Excedido em R$ 0,01'],
    [25000, 10000, 250, 'Excedido em R$ 150,00'],
  ])('with %i spent of %i', (spent, limit, percent, message) => {
    expect(budgetStatus(spent, limit)).toMatchObject({ percent, message });
  });
});
