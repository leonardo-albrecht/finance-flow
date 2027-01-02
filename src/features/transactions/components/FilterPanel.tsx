import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';
import { monthLabel } from '@/lib/dates';
import { useFilters } from '@/lib/filters-store';
import { spacing } from '@/theme';

// Radio values must be strings; this one stands for "no filter".
const ALL = '';
const orNull = (value: string) => (value === ALL ? null : value);

const KIND_CHOICES = [
  { value: ALL, label: 'Todos os tipos' },
  { value: 'expense', label: 'Despesas' },
  { value: 'income', label: 'Receitas' },
] as const;

function FilterOptions() {
  const filters = useFilters();
  const accounts = useAccounts();
  const categories = useCategories();

  const accountChoices = [
    { value: ALL, label: 'Todas as contas' },
    ...(accounts.data ?? []).map((item) => ({ value: item.id, label: item.name })),
  ];
  const categoryChoices = [
    { value: ALL, label: 'Todas as categorias' },
    ...(categories.data ?? [])
      .filter((item) => !filters.kind || item.kind === filters.kind)
      .map((item) => ({ value: item.id, label: item.name })),
  ];

  return (
    <ScrollView style={styles.panel} contentContainerStyle={styles.content}>
      <MonthPicker month={filters.month} onChange={filters.setMonth} />
      <ChoiceGroup
        label="Período"
        choices={[
          { value: ALL, label: 'Todos os meses' },
          { value: 'month', label: monthLabel(filters.month) },
        ]}
        value={filters.onlyMonth ? 'month' : ALL}
        onChange={(value) => filters.setFilters({ onlyMonth: value === 'month' })}
      />
      <ChoiceGroup
        label="Tipo"
        choices={KIND_CHOICES}
        value={filters.kind ?? ALL}
        // A category belongs to one kind, so changing the kind drops the category.
        onChange={(value) =>
          filters.setFilters({ kind: value === ALL ? null : value, categoryId: null })
        }
      />
      <ChoiceGroup
        label="Conta"
        choices={accountChoices}
        value={filters.accountId ?? ALL}
        onChange={(value) => filters.setFilters({ accountId: orNull(value) })}
      />
      <ChoiceGroup
        label="Categoria"
        choices={categoryChoices}
        value={filters.categoryId ?? ALL}
        onChange={(value) => filters.setFilters({ categoryId: orNull(value) })}
      />
    </ScrollView>
  );
}

const useActiveCount = () =>
  useFilters(
    (state) =>
      [state.onlyMonth, state.kind, state.accountId, state.categoryId].filter(Boolean).length,
  );

export function FilterPanel() {
  const [open, setOpen] = useState(false);
  const active = useActiveCount();
  const clearFilters = useFilters((state) => state.clearFilters);

  return (
    <>
      <Button
        label={active > 0 ? `Filtros (${active})` : 'Filtros'}
        variant="secondary"
        expanded={open}
        onPress={() => setOpen((value) => !value)}
      />
      {active > 0 ? (
        <Button label="Limpar filtros" variant="secondary" onPress={clearFilters} />
      ) : null}
      {open ? <FilterOptions /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  panel: { flexGrow: 0, maxHeight: '60%' },
  content: { gap: spacing.md },
});
