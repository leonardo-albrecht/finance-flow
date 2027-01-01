import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { archiveAccount, createAccount, listAccounts, updateAccount } from '../api/accounts-api';
import type { AccountValues } from '../schemas/account-schema';

const KEY = ['accounts'] as const;

export const useAccounts = () => useQuery({ queryKey: KEY, queryFn: listAccounts });

function useAccountMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
}

export const useSaveAccount = (id?: string) =>
  useAccountMutation((values: AccountValues) =>
    id ? updateAccount(id, values) : createAccount(values),
  );

export const useArchiveAccount = () => useAccountMutation(archiveAccount);
