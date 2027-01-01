import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/ui/EmptyState';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { useFilters } from '@/lib/filters-store';
import { formatMoney } from '@/lib/money';
import { colors, radius, spacing, typography } from '@/theme';

import type { Summary } from '../api/summary-api';
import { useSummary } from '../hooks/use-summary';

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${formatMoney(cents)}`} style={styles.card}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.value}>{formatMoney(cents)}</Text>
    </View>
  );
}

function SummaryContent({ totals, balances }: Summary) {
  const sum = (rows: { total_cents: number }[]) =>
    rows.reduce((total, row) => total + row.total_cents, 0);
  const expenses = totals.filter((row) => row.kind === 'expense');
  const spent = sum(expenses);
  const balance = balances.reduce((total, row) => total + row.balance_cents, 0);

  return (
    <>
      <Figure label="Saldo no fim do mês" cents={balance} />
      {totals.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState title="Sem movimentações" description="Nada registrado neste mês." />
        </View>
      ) : (
        <>
          <Figure label="Receitas" cents={sum(totals.filter((row) => row.kind === 'income'))} />
          <Figure label="Despesas" cents={spent} />
        </>
      )}
      {expenses.length > 0 ? (
        <>
          <Text accessibilityRole="header" style={styles.section}>
            Gastos por categoria
          </Text>
          {expenses.map((row) => {
            const percent = Math.round((row.total_cents / spent) * 100);
            return (
              <View
                key={row.category_id}
                accessible
                accessibilityLabel={`${row.name}: ${formatMoney(row.total_cents)}, ${percent}% das despesas`}
                style={styles.bar}
              >
                <Text style={styles.caption}>
                  {row.name} · {formatMoney(row.total_cents)} · {percent}%
                </Text>
                <View style={styles.track}>
                  <View
                    style={[styles.fill, { width: `${percent}%`, backgroundColor: row.color }]}
                  />
                </View>
              </View>
            );
          })}
        </>
      ) : null}
      {balances.length > 0 ? (
        <>
          <Text accessibilityRole="header" style={styles.section}>
            Contas
          </Text>
          {balances.map((row) => (
            <Figure key={row.account_id} label={row.name} cents={row.balance_cents} />
          ))}
        </>
      ) : null}
    </>
  );
}

export function Dashboard() {
  const month = useFilters((state) => state.month);
  const setMonth = useFilters((state) => state.setMonth);
  const summary = useSummary(month);

  return (
    <>
      <MonthPicker month={month} onChange={setMonth} />
      <ScrollView contentContainerStyle={styles.content}>
        <QueryBoundary query={summary}>{(data) => <SummaryContent {...data} />}</QueryBoundary>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.sm },
  empty: { minHeight: 160 },
  card: {
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  caption: { ...typography.label, color: colors.textMuted },
  value: { ...typography.title, color: colors.text },
  section: { ...typography.label, color: colors.text, marginTop: spacing.md },
  bar: { gap: spacing.xs },
  track: { height: spacing.sm, borderRadius: radius.md, backgroundColor: colors.track },
  fill: { height: spacing.sm, borderRadius: radius.md },
});
