import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function NewTransactionScreen() {
  return (
    <Screen>
      <EmptyState
        title="Formulário em construção"
        description="O lançamento de transações chega na etapa 6."
      />
    </Screen>
  );
}
