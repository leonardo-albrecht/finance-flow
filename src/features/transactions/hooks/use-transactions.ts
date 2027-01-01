import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createTransaction,
  type Cursor,
  deleteTransaction,
  getTransaction,
  type ListFilters,
  listTransactions,
  PAGE_SIZE,
  updateTransaction,
} from '../api/transactions-api';
import type { TransactionValues } from '../schemas/transaction-schema';

const KEY = ['transactions'] as const;
const firstPage = (): Cursor | null => null;

export const useTransactionList = (filters: ListFilters) =>
  useInfiniteQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: ({ pageParam }) => listTransactions(pageParam, filters),
    initialPageParam: firstPage(),
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });

export const useTransaction = (id: string) =>
  useQuery({ queryKey: [...KEY, 'detail', id], queryFn: () => getTransaction(id) });

function useTransactionMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
}

export const useSaveTransaction = (id?: string) =>
  useTransactionMutation((values: TransactionValues) =>
    id ? updateTransaction(id, values) : createTransaction(values),
  );

export const useDeleteTransaction = () => useTransactionMutation(deleteTransaction);
