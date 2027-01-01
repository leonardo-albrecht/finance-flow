import { z } from 'zod';

import { assertOk } from '@/lib/data-error';
import { supabase } from '@/lib/supabase';

import { ACCOUNT_TYPES, type AccountValues } from '../schemas/account-schema';

const COLUMNS = 'id, name, type, initial_balance_cents';

const accountRow = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(ACCOUNT_TYPES),
  initial_balance_cents: z.number().int(),
});

export type Account = z.infer<typeof accountRow>;

const toRow = ({ name, type, balance }: AccountValues) => ({
  name,
  type,
  initial_balance_cents: balance,
});

export async function listAccounts(): Promise<Account[]> {
  const response = await supabase
    .from('accounts')
    .select(COLUMNS)
    .is('archived_at', null)
    .order('name');
  assertOk(response);
  return z.array(accountRow).parse(response.data);
}

export async function createAccount(values: AccountValues): Promise<void> {
  assertOk(await supabase.from('accounts').insert(toRow(values)));
}

// `.select().single()` makes an update that matched no row fail instead of passing silently.
export async function updateAccount(id: string, values: AccountValues): Promise<void> {
  assertOk(
    await supabase.from('accounts').update(toRow(values)).eq('id', id).select('id').single(),
  );
}

export async function archiveAccount(id: string): Promise<void> {
  const archived = { archived_at: new Date().toISOString() };
  assertOk(await supabase.from('accounts').update(archived).eq('id', id).select('id').single());
}
