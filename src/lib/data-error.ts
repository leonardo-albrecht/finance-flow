/** A failed database request, carrying a message that can be shown to the user. */
export class DataError extends Error {}

type Failure = { error: { code: string } | null; status: number };

const NETWORK_MESSAGE = 'Sem conexão. Verifique sua internet e tente novamente.';
const FALLBACK_MESSAGE = 'Não foi possível concluir. Tente novamente.';
const UNIQUE_VIOLATION = '23505';

/** Throws when a Supabase response carries an error. */
export function assertOk({ error, status }: Failure, duplicateMessage?: string): void {
  if (!error) return;
  if (status === 0) throw new DataError(NETWORK_MESSAGE);
  if (error.code === UNIQUE_VIOLATION && duplicateMessage) throw new DataError(duplicateMessage);
  throw new DataError(FALLBACK_MESSAGE);
}

export const messageOf = (error: Error): string =>
  error instanceof DataError ? error.message : FALLBACK_MESSAGE;
