import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function BudgetsScreen() {
  return (
    <Screen>
      <EmptyState
        title="Nenhum orçamento"
        description="Os limites por categoria vão aparecer aqui."
      />
    </Screen>
  );
}
