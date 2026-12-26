import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function TransactionsScreen() {
  return (
    <Screen>
      <EmptyState
        title="Nenhuma transação"
        description="Suas receitas e despesas vão aparecer aqui."
      />
      <Button label="Nova transação" onPress={() => router.push('/transactions/new')} />
    </Screen>
  );
}
