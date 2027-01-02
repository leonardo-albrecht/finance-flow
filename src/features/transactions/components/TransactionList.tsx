import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ErrorText } from '@/components/ui/ErrorText';
import { ListRow } from '@/components/ui/ListRow';
import { messageOf } from '@/lib/data-error';
import { formatDate } from '@/lib/dates';
import { useFilters } from '@/lib/filters-store';
import { formatMoney } from '@/lib/money';
import { colors, spacing } from '@/theme';

import type { Transaction } from '../api/transactions-api';
import { useTransactionList } from '../hooks/use-transactions';
import { FilterPanel } from './FilterPanel';

// The sign carries the meaning, so it does not depend on color.
const signed = ({ kind, amount_cents }: Transaction) =>
  `${kind === 'income' ? '+' : '-'} ${formatMoney(amount_cents)}`;

// Screen readers may skip a lone sign, so they get the kind in words.
const spoken = ({ kind, amount_cents }: Transaction) =>
  `${kind === 'income' ? 'receita' : 'despesa'} de ${formatMoney(amount_cents)}`;

type TransactionListProps = { onCreate: () => void; onEdit: (id: string) => void };

export function TransactionList({ onCreate, onEdit }: TransactionListProps) {
  const { month, onlyMonth, kind, accountId, categoryId } = useFilters();
  const filtered = onlyMonth || Boolean(kind ?? accountId ?? categoryId);
  const list = useTransactionList({
    month: onlyMonth ? month : null,
    kind,
    accountId,
    categoryId,
  });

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
          filtered ? (
            <EmptyState title="Nada com esses filtros" description="Ajuste ou limpe os filtros." />
          ) : (
            <EmptyState title="Nenhuma transação" description="Registre a primeira." />
          )
        }
        renderItem={({ item }) => {
          const title = item.description || item.categories.name;
          const date = formatDate(item.occurred_on);
          return (
            <ListRow
              title={title}
              swatch={item.categories.color}
              description={`${signed(item)} · ${date} · ${item.accounts.name}`}
              accessibilityLabel={`Editar ${title}, ${spoken(item)}, ${date}, ${item.accounts.name}`}
              onPress={() => onEdit(item.id)}
            />
          );
        }}
        ListFooterComponent={
          list.hasNextPage ? (
            <View style={styles.footer}>
              {list.isFetchNextPageError ? <ErrorText>{messageOf(list.error)}</ErrorText> : null}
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
      <FilterPanel />
      <View style={styles.fill}>{content()}</View>
      <Button label="Nova transação" onPress={onCreate} />
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { flexGrow: 1, gap: spacing.sm },
  footer: { gap: spacing.sm },
});
