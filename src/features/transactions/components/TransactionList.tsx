import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ListRow } from '@/components/ui/ListRow';
import { messageOf } from '@/lib/data-error';
import { formatDate } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { colors, spacing, typography } from '@/theme';

import type { Transaction } from '../api/transactions-api';
import { useTransactionList } from '../hooks/use-transactions';

// The sign carries the meaning, so it does not depend on color.
const signed = ({ kind, amount_cents }: Transaction) =>
  `${kind === 'income' ? '+' : '-'} ${formatMoney(amount_cents)}`;

type TransactionListProps = { onCreate: () => void; onEdit: (id: string) => void };

export function TransactionList({ onCreate, onEdit }: TransactionListProps) {
  const list = useTransactionList();

  const content = () => {
    if (list.data === undefined) {
      return list.isError ? (
        <ErrorState message={messageOf(list.error)} onRetry={() => void list.refetch()} />
      ) : (
        <ActivityIndicator accessibilityLabel="Carregando" color={colors.primary} />
      );
    }
    return (
      <FlatList
        data={list.data.pages.flat()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState title="Nenhuma transação" description="Registre a primeira." />
        }
        renderItem={({ item }) => {
          const title = item.description || item.categories.name;
          const date = formatDate(item.occurred_on);
          return (
            <ListRow
              title={title}
              swatch={item.categories.color}
              description={`${signed(item)} · ${date} · ${item.accounts.name}`}
              accessibilityLabel={`Editar ${title}, ${signed(item)}, ${date}`}
              onPress={() => onEdit(item.id)}
            />
          );
        }}
        ListFooterComponent={
          list.hasNextPage ? (
            <View style={styles.footer}>
              {list.isFetchNextPageError ? (
                <Text accessible accessibilityRole="alert" style={styles.error}>
                  {messageOf(list.error)}
                </Text>
              ) : null}
              <Button
                label="Carregar mais"
                variant="secondary"
                disabled={list.isFetchingNextPage}
                onPress={() => void list.fetchNextPage()}
              />
            </View>
          ) : undefined
        }
      />
    );
  };

  return (
    <>
      <View style={styles.fill}>{content()}</View>
      <Button label="Nova transação" onPress={onCreate} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { flexGrow: 1, gap: spacing.sm },
  footer: { gap: spacing.sm },
  error: { ...typography.body, color: colors.danger },
});
