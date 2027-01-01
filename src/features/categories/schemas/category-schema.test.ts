import { categorySchema } from './category-schema';

describe('categorySchema', () => {
  it('trims the name', () => {
    const result = categorySchema.parse({ name: ' Pets ', kind: 'expense', color: '#b45309' });

    expect(result.name).toBe('Pets');
  });

  it('rejects an empty name', () => {
    const result = categorySchema.safeParse({ name: '', kind: 'expense', color: '#b45309' });

    expect(result.error?.issues[0]?.path).toEqual(['name']);
  });

  it('rejects a color outside the palette', () => {
    const result = categorySchema.safeParse({ name: 'Pets', kind: 'expense', color: '#000000' });

    expect(result.success).toBe(false);
  });
});
