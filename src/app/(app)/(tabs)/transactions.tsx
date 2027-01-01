import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { TransactionList } from '@/features/transactions';

export default function TransactionsScreen() {
  return (
    <Screen>
      <TransactionList
        onCreate={() => router.push('/transactions/new')}
        onEdit={(id) => router.push({ pathname: '/transactions/[id]', params: { id } })}
      />
    </Screen>
  );
}
