import { isAuthRetryableFetchError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

import type { SignInValues } from '../schemas/auth-schemas';

export type AuthResult = { ok: true } | { ok: false; message: string };

const NETWORK_MESSAGE = 'Sem conexão. Verifique sua internet e tente novamente.';
const FALLBACK_MESSAGE = 'Não foi possível concluir. Tente novamente.';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  email_exists: 'Já existe uma conta com este e-mail.',
  weak_password: 'Escolha uma senha mais forte.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde um momento.',
  email_not_confirmed: 'Confirme seu e-mail para entrar.',
};

const failure = (message: string): AuthResult => ({ ok: false, message });

function toFailure(error: unknown): AuthResult {
  if (isAuthRetryableFetchError(error) || error instanceof TypeError) {
    return failure(NETWORK_MESSAGE);
  }
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  return failure(MESSAGES[code] ?? FALLBACK_MESSAGE);
}

export async function signIn({ email, password }: SignInValues): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? toFailure(error) : { ok: true };
  } catch (error) {
    return toFailure(error);
  }
}

export async function signUp({ email, password }: SignInValues): Promise<AuthResult> {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return toFailure(error);
    return data.session ? { ok: true } : failure(MESSAGES.email_not_confirmed ?? FALLBACK_MESSAGE);
  } catch (error) {
    return toFailure(error);
  }
}

export async function signOut(): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    return error ? toFailure(error) : { ok: true };
  } catch (error) {
    return toFailure(error);
  }
}
