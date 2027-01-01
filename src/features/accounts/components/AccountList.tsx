import { FlatList, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRow } from '@/components/ui/ListRow';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { formatMoney } from '@/lib/money';
import { spacing } from '@/theme';

import { useAccounts } from '../hooks/use-accounts';
import { ACCOUNT_TYPE_LABELS } from './account-labels';

type AccountListProps = { onCreate: () => void; onEdit: (id: string) => void };

export function AccountList({ onCreate, onEdit }: AccountListProps) {
  const accounts = useAccounts();

  return (
    <>
      <QueryBoundary query={accounts}>
        {(data) => (
          <FlatList
            data={data}
            keyExtractor={(account) => account.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <EmptyState title="Nenhuma conta" description="Crie sua primeira conta." />
            }
            renderItem={({ item }) => (
              <ListRow
                title={item.name}
                description={`${ACCOUNT_TYPE_LABELS[item.type]} · Saldo inicial ${formatMoney(item.initial_balance_cents)}`}
                accessibilityLabel={`Editar ${item.name}`}
                onPress={() => onEdit(item.id)}
              />
            )}
          />
        )}
      </QueryBoundary>
      <Button label="Nova conta" onPress={onCreate} />
    </>
  );
}

const styles = StyleSheet.create({ list: { flexGrow: 1, gap: spacing.sm } });
