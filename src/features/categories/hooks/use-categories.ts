import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  archiveCategory,
  createCategory,
  listCategories,
  updateCategory,
} from '../api/categories-api';
import type { CategoryValues } from '../schemas/category-schema';

const KEY = ['categories'] as const;

export const useCategories = () => useQuery({ queryKey: KEY, queryFn: listCategories });

function useCategoryMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
}

export const useSaveCategory = (id?: string) =>
  useCategoryMutation((values: CategoryValues) =>
    id ? updateCategory(id, values) : createCategory(values),
  );

export const useArchiveCategory = () => useCategoryMutation(archiveCategory);
