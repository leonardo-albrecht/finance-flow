import { z } from 'zod';

import { assertOk } from '@/lib/data-error';
import { monthRange } from '@/lib/dates';
import type { TransactionFilters } from '@/lib/filters-store';
import { supabase } from '@/lib/supabase';

import { TRANSACTION_KINDS, type TransactionValues } from '../schemas/transaction-schema';

export const PAGE_SIZE = 20;

// Account and category come embedded, so archived ones still show their names.
const COLUMNS =
  'id, kind, amount_cents, occurred_on, created_at, description, account_id, category_id, accounts(name), categories(name, color)';

const transactionRow = z.object({
  id: z.string(),
  kind: z.enum(TRANSACTION_KINDS),
  amount_cents: z.number().int(),
  occurred_on: z.string(),
  created_at: z.string(),
  description: z.string(),
  account_id: z.string(),
  category_id: z.string(),
  accounts: z.object({ name: z.string() }),
  categories: z.object({ name: z.string(), color: z.string() }),
});

export type Transaction = z.infer<typeof transactionRow>;
export type Cursor = Pick<Transaction, 'occurred_on' | 'created_at' | 'id'>;

const toRow = (values: TransactionValues) => ({
  kind: values.kind,
  account_id: values.accountId,
  category_id: values.categoryId,
  amount_cents: values.amount,
  occurred_on: values.date,
  description: values.description,
});

// Rows that come after the cursor in (occurred_on, created_at, id) descending order.
const after = ({ occurred_on, created_at, id }: Cursor) =>
  [
    `occurred_on.lt.${occurred_on}`,
    `and(occurred_on.eq.${occurred_on},created_at.lt."${created_at}")`,
    `and(occurred_on.eq.${occurred_on},created_at.eq."${created_at}",id.lt.${id})`,
  ].join(',');

export type ListFilters = Omit<TransactionFilters, 'onlyMonth'> & { month: string | null };

export async function listTransactions(
  cursor: Cursor | null,
  filters: ListFilters,
): Promise<Transaction[]> {
  let query = supabase.from('transactions').select(COLUMNS);
  if (filters.month) {
    const { start, nextStart } = monthRange(filters.month);
    query = query.gte('occurred_on', start).lt('occurred_on', nextStart);
  }
  if (filters.kind) query = query.eq('kind', filters.kind);
  if (filters.accountId) query = query.eq('account_id', filters.accountId);
  if (filters.categoryId) query = query.eq('category_id', filters.categoryId);
  if (cursor) query = query.or(after(cursor));
  const response = await query
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(PAGE_SIZE);
  assertOk(response);
  return z.array(transactionRow).parse(response.data);
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const response = await supabase.from('transactions').select(COLUMNS).eq('id', id);
  assertOk(response);
  return z.array(transactionRow).parse(response.data)[0] ?? null;
}

export async function createTransaction(values: TransactionValues): Promise<void> {
  assertOk(await supabase.from('transactions').insert(toRow(values)));
}

export async function updateTransaction(id: string, values: TransactionValues): Promise<void> {
  const response = await supabase
    .from('transactions')
    .update(toRow(values))
    .eq('id', id)
    .select('id')
    .single();
  assertOk(response);
}

export async function deleteTransaction(id: string): Promise<void> {
  assertOk(await supabase.from('transactions').delete().eq('id', id).select('id').single());
}
