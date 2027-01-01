import { z } from 'zod';

import { assertOk } from '@/lib/data-error';
import { supabase } from '@/lib/supabase';

import { CATEGORY_KINDS, type CategoryValues } from '../schemas/category-schema';

const COLUMNS = 'id, name, kind, color';
const DUPLICATE_MESSAGE = 'Já existe uma categoria com este nome.';

const categoryRow = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(CATEGORY_KINDS),
  // Any hex color is valid in the database, so reading is less strict than the form.
  color: z.string(),
});

export type Category = z.infer<typeof categoryRow>;

export async function listCategories(): Promise<Category[]> {
  const response = await supabase
    .from('categories')
    .select(COLUMNS)
    .is('archived_at', null)
    .order('name');
  assertOk(response);
  return z.array(categoryRow).parse(response.data);
}

export async function createCategory(values: CategoryValues): Promise<void> {
  assertOk(await supabase.from('categories').insert(values), DUPLICATE_MESSAGE);
}

export async function updateCategory(id: string, values: CategoryValues): Promise<void> {
  // The kind is fixed: transactions and budgets reference it.
  const changes = { name: values.name, color: values.color };
  const response = await supabase
    .from('categories')
    .update(changes)
    .eq('id', id)
    .select('id')
    .single();
  assertOk(response, DUPLICATE_MESSAGE);
}

export async function archiveCategory(id: string): Promise<void> {
  const archived = { archived_at: new Date().toISOString() };
  assertOk(await supabase.from('categories').update(archived).eq('id', id).select('id').single());
}
