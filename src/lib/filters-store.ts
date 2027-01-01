import { create } from 'zustand';

import { currentMonth } from './dates';

export type TransactionFilters = {
  /** Restricts the list to the selected month. */
  onlyMonth: boolean;
  kind: 'income' | 'expense' | null;
  accountId: string | null;
  categoryId: string | null;
};

const NO_FILTERS: TransactionFilters = {
  onlyMonth: false,
  kind: null,
  accountId: null,
  categoryId: null,
};

type FiltersStore = TransactionFilters & {
  month: string;
  setMonth: (month: string) => void;
  setFilters: (changes: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
  reset: (now?: Date) => void;
};

export const useFilters = create<FiltersStore>()((set) => ({
  ...NO_FILTERS,
  month: currentMonth(),
  setMonth: (month) => set({ month }),
  setFilters: (changes) => set(changes),
  clearFilters: () => set(NO_FILTERS),
  reset: (now) => set({ ...NO_FILTERS, month: currentMonth(now) }),
}));
