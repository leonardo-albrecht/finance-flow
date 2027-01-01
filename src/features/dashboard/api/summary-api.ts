import { z } from 'zod';

import { assertOk } from '@/lib/data-error';
import { monthRange } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

const categoryTotal = z.object({
  category_id: z.string(),
  name: z.string(),
  color: z.string(),
  kind: z.enum(['income', 'expense']),
  total_cents: z.number().int(),
});

const accountBalance = z.object({
  account_id: z.string(),
  name: z.string(),
  balance_cents: z.number().int(),
});

export type CategoryTotal = z.infer<typeof categoryTotal>;
export type AccountBalance = z.infer<typeof accountBalance>;

export type Summary = { totals: CategoryTotal[]; balances: AccountBalance[] };

export async function getSummary(month: string): Promise<Summary> {
  const args = { p_month: monthRange(month).start };
  const [totals, balances] = await Promise.all([
    supabase.rpc('monthly_category_totals', args),
    supabase.rpc('account_balances', args),
  ]);
  assertOk(totals);
  assertOk(balances);

  return {
    totals: z.array(categoryTotal).parse(totals.data),
    balances: z.array(accountBalance).parse(balances.data),
  };
}
