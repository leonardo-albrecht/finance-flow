import { FlatList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRow } from '@/components/ui/ListRow';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { useSummary } from '@/features/dashboard';
import { useFilters } from '@/lib/filters-store';
import { formatMoney } from '@/lib/money';
import { colors, radius, spacing } from '@/theme';

import { useBudgets } from '../hooks/use-budgets';
import { budgetStatus } from '../schemas/budget-schema';

type BudgetListProps = { onCreate: () => void; onEdit: (id: string) => void };

export function BudgetList({ onCreate, onEdit }: BudgetListProps) {
  const month = useFilters((state) => state.month);
  const setMonth = useFilters((state) => state.setMonth);
  const budgets = useBudgets(month);
  const summary = useSummary(month);

  return (
    <>
      <MonthPicker month={month} onChange={setMonth} />
      <View style={styles.fill}>
        <QueryBoundary query={budgets}>
          {(rows) => (
            // Without the totals every budget would look unspent, so both must load.
            <QueryBoundary query={summary}>
              {({ totals }) => (
                <FlatList
                  data={rows}
                  keyExtractor={(budget) => budget.id}
                  contentContainerStyle={styles.list}
                  ListEmptyComponent={
                    <EmptyState title="Nenhum orçamento" description="Defina um limite do mês." />
                  }
                  renderItem={({ item }) => {
                    const spent =
                      totals.find((total) => total.category_id === item.category_id)?.total_cents ??
                      0;
                    const { percent, message, exceeded } = budgetStatus(spent, item.limit_cents);
                    const text = `${formatMoney(spent)} de ${formatMoney(item.limit_cents)} (${percent}%) · ${message}`;

                    return (
                      <View style={styles.item}>
                        <ListRow
                          title={item.categories.name}
                          description={text}
                          swatch={item.categories.color}
                          accessibilityLabel={`Editar orçamento de ${item.categories.name}: ${text}`}
                          onPress={() => onEdit(item.id)}
                        />
                        <View style={styles.track}>
                          <View
                            style={[
                              styles.bar,
                              {
                                width: `${Math.min(percent, 100)}%`,
                                backgroundColor: exceeded ? colors.danger : colors.primary,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  }}
                />
              )}
            </QueryBoundary>
          )}
        </QueryBoundary>
      </View>
      <Button label="Novo orçamento" onPress={onCreate} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { flexGrow: 1, gap: spacing.md },
  item: { gap: spacing.xs },
  track: { height: spacing.sm, borderRadius: radius.md, backgroundColor: colors.track },
  bar: { height: spacing.sm, borderRadius: radius.md },
});
