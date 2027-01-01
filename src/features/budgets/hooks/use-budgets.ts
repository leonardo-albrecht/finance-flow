import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createBudget, deleteBudget, listBudgets, updateBudget } from '../api/budgets-api';
import type { BudgetValues } from '../schemas/budget-schema';

const KEY = ['budgets'] as const;

export const useBudgets = (month: string) =>
  useQuery({ queryKey: [...KEY, month], queryFn: () => listBudgets(month) });

function useBudgetMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
}

export const useSaveBudget = (month: string, id?: string) =>
  useBudgetMutation((values: BudgetValues) =>
    id ? updateBudget(id, values.limit) : createBudget(month, values),
  );

export const useDeleteBudget = () => useBudgetMutation(deleteBudget);
