import { signInSchema, signUpSchema } from './auth-schemas';

describe('auth schemas', () => {
  it('trims the e-mail', () => {
    const result = signInSchema.parse({ email: '  ana@example.com ', password: 'x' });

    expect(result.email).toBe('ana@example.com');
  });

  it('rejects an invalid e-mail and an empty password', () => {
    expect(signInSchema.safeParse({ email: 'ana', password: '' }).success).toBe(false);
  });

  it('requires 8 characters to sign up', () => {
    const values = { email: 'ana@example.com', password: '1234567', confirmation: '1234567' };

    expect(signUpSchema.safeParse(values).success).toBe(false);
  });

  it('requires matching passwords', () => {
    const values = { email: 'ana@example.com', password: '12345678', confirmation: '12345679' };

    expect(signUpSchema.safeParse(values).error?.issues[0]?.path).toEqual(['confirmation']);
  });
});
