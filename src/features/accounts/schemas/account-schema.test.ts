import { accountSchema } from './account-schema';

describe('accountSchema', () => {
  it('trims the name and turns the balance into cents', () => {
    const result = accountSchema.parse({ name: ' Banco ', type: 'checking', balance: '1.000,50' });

    expect(result).toEqual({ name: 'Banco', type: 'checking', balance: 100050 });
  });

  it.each([
    [{ name: ' ', type: 'cash', balance: '0' }, 'name'],
    [{ name: 'x'.repeat(61), type: 'cash', balance: '0' }, 'name'],
    [{ name: 'Banco', type: 'cash', balance: 'dez' }, 'balance'],
  ])('rejects %p', (values, field) => {
    const result = accountSchema.safeParse(values);

    expect(result.error?.issues[0]?.path).toEqual([field]);
  });
});
