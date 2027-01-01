import { auth, fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

import { signIn, signOut, signUp } from './auth-api';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const credentials = { email: 'ana@example.com', password: '12345678' };
const failure = (code: string) => ({
  data: { session: null },
  error: { code, name: 'AuthApiError', message: code },
});

describe('auth api', () => {
  beforeEach(() => resetFakeSupabase());

  it('signs in', async () => {
    expect(await signIn(credentials)).toEqual({ ok: true });
  });

  it.each([
    ['invalid_credentials', 'E-mail ou senha incorretos.'],
    ['user_already_exists', 'Já existe uma conta com este e-mail.'],
    ['weak_password', 'Escolha uma senha mais forte.'],
    ['over_request_rate_limit', 'Muitas tentativas. Aguarde um momento.'],
    ['something_else', 'Não foi possível concluir. Tente novamente.'],
  ])('explains %s', async (code, message) => {
    auth.signInWithPassword.mockResolvedValueOnce(failure(code));

    expect(await signIn(credentials)).toEqual({ ok: false, message });
  });

  it('explains a network failure', async () => {
    auth.signInWithPassword.mockRejectedValueOnce(new TypeError('Network request failed'));

    expect(await signIn(credentials)).toEqual({
      ok: false,
      message: 'Sem conexão. Verifique sua internet e tente novamente.',
    });
  });

  it('reports a sign up that did not open a session', async () => {
    auth.signUp.mockResolvedValueOnce({ data: { session: null }, error: null });

    expect(await signUp(credentials)).toEqual({
      ok: false,
      message: 'Confirme seu e-mail para entrar.',
    });
  });

  it('signs out only on this device', async () => {
    resetFakeSupabase(fakeSession);

    expect(await signOut()).toEqual({ ok: true });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});
