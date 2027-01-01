import { z } from 'zod';

import { assertOk } from '@/lib/data-error';
import { monthRange } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

import type { BudgetValues } from '../schemas/budget-schema';

const DUPLICATE_MESSAGE = 'Já existe um orçamento para esta categoria neste mês.';

const budgetRow = z.object({
  id: z.string(),
  category_id: z.string(),
  limit_cents: z.number().int(),
  // Embedded, so a budget of an archived category still shows its name.
  categories: z.object({ name: z.string(), color: z.string() }),
});

export type Budget = z.infer<typeof budgetRow>;

export async function listBudgets(month: string): Promise<Budget[]> {
  const response = await supabase
    .from('budgets')
    .select('id, category_id, limit_cents, categories(name, color)')
    .eq('month', monthRange(month).start);
  assertOk(response);
  const rows = z.array(budgetRow).parse(response.data);
  return rows.sort((a, b) => a.categories.name.localeCompare(b.categories.name, 'pt-BR'));
}

export async function createBudget(month: string, values: BudgetValues): Promise<void> {
  const row = {
    category_id: values.categoryId,
    month: monthRange(month).start,
    limit_cents: values.limit,
  };
  assertOk(await supabase.from('budgets').insert(row), DUPLICATE_MESSAGE);
}

export async function updateBudget(id: string, limitCents: number): Promise<void> {
  const response = await supabase
    .from('budgets')
    .update({ limit_cents: limitCents })
    .eq('id', id)
    .select('id')
    .single();
  assertOk(response);
}

export async function deleteBudget(id: string): Promise<void> {
  assertOk(await supabase.from('budgets').delete().eq('id', id).select('id').single());
}
